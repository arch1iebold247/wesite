import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();
const productSchema = z.object({ name: z.string().min(2), description: z.string().min(2), imageUrl: z.string().url().optional().or(z.literal('')), priceCents: z.number().int().min(50), stock: z.number().int().min(0), active: z.boolean().optional() });

router.get('/', async (_req, res) => {
  const products = await prisma.product.findMany({ where: { active: true }, orderBy: { createdAt: 'desc' } });
  res.json({ products });
});

router.get('/admin/all', requireAuth, requireAdmin, async (_req, res) => {
  const products = await prisma.product.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ products });
});

router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const product = await prisma.product.create({ data: parsed.data });
  res.status(201).json({ product });
});

router.patch('/:id', requireAuth, requireAdmin, async (req, res) => {
  const parsed = productSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const product = await prisma.product.update({ where: { id: req.params.id }, data: parsed.data });
  res.json({ product });
});
export default router;
