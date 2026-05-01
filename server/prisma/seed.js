import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();
await prisma.user.upsert({ where:{ email:'admin@example.com' }, update:{}, create:{ email:'admin@example.com', role:'ADMIN', passwordHash: await bcrypt.hash('ChangeMeAdmin123!', 12), name:'Store Admin' }});
await prisma.product.createMany({ data:[
 { name:'Premium Hoodie', description:'Heavyweight organic cotton hoodie.', priceCents:5900, stock:25, imageUrl:'https://images.unsplash.com/photo-1556821840-3a63f95609a7' },
 { name:'Minimal Cap', description:'Structured cotton cap with embroidered mark.', priceCents:2400, stock:40, imageUrl:'https://images.unsplash.com/photo-1521369909029-2afed882baee' },
 { name:'Everyday Tote', description:'Durable canvas tote for daily carry.', priceCents:1800, stock:60, imageUrl:'https://images.unsplash.com/photo-1597484661643-2f5fef640dd1' }
], skipDuplicates:true });
await prisma.shippingRule.createMany({ data:[{ name:'Standard shipping', minSubtotalCents:0, feeCents:499 }, { name:'Free shipping over £75', minSubtotalCents:7500, feeCents:0 }], skipDuplicates:true });
await prisma.$disconnect();
