import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import adminRoutes from './routes/admin.js';
import checkoutRoutes, { handleStripeWebhook } from './routes/checkout.js';

const app = express();
app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), handleStripeWebhook);
app.use(helmet());
app.use(cors({
  origin: [
    "https://twinrails.pages.dev",
    "https://f2d123dc.twinrails.pages.dev"
  ],
  credentials: true
}));
app.use(rateLimit({ windowMs: 60_000, limit: 120 }));
app.use(express.json());
app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/checkout', checkoutRoutes);
app.listen(process.env.PORT || 4000, () => console.log(`API listening on ${process.env.PORT || 4000}`));
