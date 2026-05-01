import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

export async function hashPassword(password) { return bcrypt.hash(password, 12); }
export async function verifyPassword(password, hash) { return bcrypt.compare(password, hash); }
export function signToken(user) { return jwt.sign({ sub: user.id, role: user.role, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' }); }
export function publicUser(user) { return { id: user.id, email: user.email, name: user.name, role: user.role, purchaseCount: user.purchaseCount, uniqueCode: user.uniqueCode }; }
