import { Router } from 'express';
import { z } from 'zod';
import { customAlphabet } from 'nanoid';
import { prisma } from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { hashPassword, publicUser } from '../utils/auth.js';

const router = Router();
const code = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 10);
router.use(requireAuth, requireAdmin);

router.get('/customers', async (_req, res) => {
  const users = await prisma.user.findMany({ where: { role: 'CUSTOMER' }, select: { id:true,email:true,name:true,purchaseCount:true,uniqueCode:true,createdAt:true }, orderBy: { createdAt:'desc' } });
  res.json({ users });
});

router.post('/customers/:id/code', async (req, res) => {
  const user = await prisma.user.update({ where: { id: req.params.id }, data: { uniqueCode: code() } });
  res.json({ user: publicUser(user) });
});

router.get('/shipping-rules', async (_req, res) => res.json({ rules: await prisma.shippingRule.findMany({ orderBy: { minSubtotalCents: 'asc' } }) }));
router.post('/shipping-rules', async (req, res) => {
  const parsed = z.object({ name:z.string().min(2), minSubtotalCents:z.number().int().min(0), feeCents:z.number().int().min(0), active:z.boolean().optional() }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  res.status(201).json({ rule: await prisma.shippingRule.create({ data: parsed.data }) });
});
router.patch('/shipping-rules/:id', async (req, res) => {
  const parsed = z.object({ name:z.string().min(2), minSubtotalCents:z.number().int().min(0), feeCents:z.number().int().min(0), active:z.boolean() }).partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  res.json({ rule: await prisma.shippingRule.update({ where:{ id:req.params.id }, data: parsed.data }) });
});

router.post('/admins', async (req, res) => {
  const parsed = z.object({ email: z.string().email(), temporaryPassword: z.string().min(12) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const user = await prisma.user.upsert({ where: { email: parsed.data.email.toLowerCase() }, update: { role: 'ADMIN' }, create: { email: parsed.data.email.toLowerCase(), passwordHash: await hashPassword(parsed.data.temporaryPassword), role: 'ADMIN' } });
  res.status(201).json({ admin: publicUser(user) });
});
export default router;
