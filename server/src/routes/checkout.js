import { Router } from 'express';
import Stripe from 'stripe';
import { z } from 'zod';
import { customAlphabet } from 'nanoid';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const code = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 10);
const itemSchema = z.object({ items: z.array(z.object({ productId: z.string(), quantity: z.number().int().min(1).max(25) })).min(1) });

async function shippingFor(subtotalCents) {
  const rule = await prisma.shippingRule.findFirst({ where: { active: true, minSubtotalCents: { lte: subtotalCents } }, orderBy: { minSubtotalCents: 'desc' } });
  return rule?.feeCents ?? 0;
}

router.post('/create-session', requireAuth, async (req, res) => {
  const parsed = itemSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const ids = parsed.data.items.map(i => i.productId);
  const products = await prisma.product.findMany({ where: { id: { in: ids }, active: true } });
  const byId = new Map(products.map(p => [p.id, p]));
  let subtotalCents = 0;
  const orderItems = [];
  const line_items = [];
  for (const item of parsed.data.items) {
    const product = byId.get(item.productId);
    if (!product) return res.status(400).json({ error: 'Invalid product in cart' });
    if (product.stock < item.quantity) return res.status(409).json({ error: `${product.name} has only ${product.stock} left` });
    subtotalCents += product.priceCents * item.quantity;
    orderItems.push({ productId: product.id, quantity: item.quantity, unitPriceCents: product.priceCents });
    line_items.push({ quantity: item.quantity, price_data: { currency: 'gbp', unit_amount: product.priceCents, product_data: { name: product.name, description: product.description } } });
  }
  const shippingCents = await shippingFor(subtotalCents);
  if (shippingCents > 0) line_items.push({ quantity: 1, price_data: { currency: 'gbp', unit_amount: shippingCents, product_data: { name: 'Shipping' } } });
  const order = await prisma.order.create({ data: { userId: req.user.id, subtotalCents, shippingCents, totalCents: subtotalCents + shippingCents, items: { create: orderItems } }, include: { items: true } });
  const session = await stripe.checkout.sessions.create({ mode: 'payment', customer_email: req.user.email, client_reference_id: req.user.id, metadata: { orderId: order.id }, line_items, success_url: `${process.env.CLIENT_URL}/success?session_id={CHECKOUT_SESSION_ID}`, cancel_url: `${process.env.CLIENT_URL}/cart` });
  await prisma.order.update({ where: { id: order.id }, data: { stripeCheckoutSessionId: session.id } });
  res.json({ url: session.url });
});

export async function handleStripeWebhook(req, res) {
  const sig = req.headers['stripe-signature'];
  let event;
  try { event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET); }
  catch (err) { return res.status(400).send(`Webhook Error: ${err.message}`); }
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const orderId = session.metadata?.orderId;
    const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true, user: true } });
    if (order && order.status !== 'PAID') {
      await prisma.$transaction(async (tx) => {
        for (const item of order.items) await tx.product.update({ where: { id: item.productId }, data: { stock: { decrement: item.quantity } } });
        await tx.order.update({ where: { id: order.id }, data: { status: 'PAID' } });
        const updated = await tx.user.update({ where: { id: order.userId }, data: { purchaseCount: { increment: 1 } } });
        const threshold = Number(process.env.PURCHASE_THRESHOLD || 5);
        if (!updated.uniqueCode && updated.purchaseCount >= threshold) await tx.user.update({ where: { id: updated.id }, data: { uniqueCode: code() } });
      });
    }
  }
  res.json({ received: true });
}
export default router;
