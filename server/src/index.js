
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import path from 'path';
import ejs from 'ejs';
import multer from 'multer';

dotenv.config();
const prisma = new PrismaClient();
const app = express();
app.use(cors());
app.use(morgan('dev'));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve admin views
app.set('view engine', 'ejs');
app.set('views', path.join(process.cwd(), 'src', 'views'));
app.use('/static', express.static(path.join(process.cwd(), 'src', 'public')));

// Helpers
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const signToken = (user) => jwt.sign({ id: user.id, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

const auth = async (req, res, next) => {
  const authz = req.headers.authorization;
  if (!authz) return res.status(401).json({ error: 'No token' });
  const token = authz.replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  next();
};

// --------------------
// AUTH (mock OTP)
// --------------------
app.post('/auth/request-otp', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });
  // In real life: send OTP via email/SMS. Here we just return "123456"
  res.json({ message: 'OTP sent', otp: '123456' });
});

app.post('/auth/verify-otp', async (req, res) => {
  const { email, otp, name } = req.body;
  if (otp !== '123456') return res.status(400).json({ error: 'Invalid OTP' });
  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    user = await prisma.user.create({ data: { email, name: name || email.split('@')[0] } });
  }
  const token = signToken(user);
  res.json({ token, user });
});

// --------------------
// Catalog
// --------------------
app.get('/categories', async (req, res) => {
  const cats = await prisma.category.findMany();
  res.json(cats);
});

app.get('/products', async (req, res) => {
  const { q, categoryId } = req.query;
  const where = {};
  if (q) where.OR = [
    { title: { contains: q, mode: 'insensitive' } },
    { description: { contains: q, mode: 'insensitive' } }
  ];
  if (categoryId) where.categoryId = Number(categoryId);
  const products = await prisma.product.findMany({ where, take: 100, orderBy: { id: 'desc' } });
  res.json(products);
});

app.get('/products/:id', async (req, res) => {
  const id = Number(req.params.id);
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) return res.status(404).json({ error: 'Not found' });
  res.json(product);
});

// --------------------
// Wishlist
// --------------------
app.post('/wishlist/toggle', auth, async (req, res) => {
  const { productId } = req.body;
  const userId = req.user.id;
  let wl = await prisma.wishlist.findUnique({ where: { userId } });
  if (!wl) wl = await prisma.wishlist.create({ data: { userId } });
  const product = await prisma.product.findUnique({ where: { id: Number(productId) } });
  if (!product) return res.status(404).json({ error: 'Product not found' });

  // naive toggle using disconnect/connect
  const has = await prisma.wishlist.findFirst({
    where: { userId, products: { some: { id: Number(productId) } } }
  });
  if (has) {
    await prisma.wishlist.update({
      where: { id: wl.id },
      data: { products: { disconnect: { id: Number(productId) } } }
    });
  } else {
    await prisma.wishlist.update({
      where: { id: wl.id },
      data: { products: { connect: { id: Number(productId) } } }
    });
  }
  const updated = await prisma.wishlist.findUnique({ where: { id: wl.id }, include: { products: true } });
  res.json(updated);
});

app.get('/wishlist', auth, async (req, res) => {
  const wl = await prisma.wishlist.findUnique({ where: { userId: req.user.id }, include: { products: true } });
  res.json(wl || { products: [] });
});

// --------------------
// Addresses
// --------------------
app.get('/addresses', auth, async (req, res) => {
  const addresses = await prisma.address.findMany({ where: { userId: req.user.id } });
  res.json(addresses);
});

app.post('/addresses', auth, async (req, res) => {
  const data = { ...req.body, userId: req.user.id };
  const a = await prisma.address.create({ data });
  res.json(a);
});

app.put('/addresses/:id', auth, async (req, res) => {
  const id = Number(req.params.id);
  const a = await prisma.address.update({ where: { id }, data: req.body });
  res.json(a);
});

app.delete('/addresses/:id', auth, async (req, res) => {
  const id = Number(req.params.id);
  await prisma.address.delete({ where: { id } });
  res.json({ ok: true });
});

// --------------------
// Coupons
// --------------------
app.post('/coupons/validate', async (req, res) => {
  const { code, amount } = req.body;
  const coupon = await prisma.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.active) return res.status(400).json({ error: 'Invalid coupon' });
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) return res.status(400).json({ error: 'Expired' });
  if (coupon.minAmount && amount < coupon.minAmount) return res.status(400).json({ error: 'Minimum not met' });
  res.json(coupon);
});

// --------------------
// Orders & Checkout
// --------------------
app.post('/orders', auth, async (req, res) => {
  const { items, addressId, paymentMode, couponCode } = req.body;
  if (!items?.length) return res.status(400).json({ error: 'No items' });
  const addr = await prisma.address.findUnique({ where: { id: Number(addressId) } });
  if (!addr) return res.status(400).json({ error: 'Address required' });

  // Compute amount from products
  let amount = 0;
  for (const it of items) {
    const p = await prisma.product.findUnique({ where: { id: Number(it.productId) } });
    if (!p || p.stock < it.qty) return res.status(400).json({ error: 'Stock issue', productId: it.productId });
    amount += p.price * it.qty;
  }

  // Apply coupon if any
  if (couponCode) {
    const coupon = await prisma.coupon.findUnique({ where: { code: couponCode } });
    if (!coupon || !coupon.active) return res.status(400).json({ error: 'Invalid coupon' });
    if (coupon.minAmount && amount < coupon.minAmount) return res.status(400).json({ error: 'Minimum not met' });
    if (coupon.type === 'flat') amount = Math.max(0, amount - coupon.value);
    if (coupon.type === 'percent') amount = Math.floor(amount * (100 - coupon.value) / 100);
  }

  // Mock payment (UPI/CARD) success reference
  let paymentRef = null;
  if (paymentMode !== 'COD') {
    paymentRef = 'PAY-' + Math.random().toString(36).slice(2, 10).toUpperCase();
  }

  // Reduce stock
  for (const it of items) {
    await prisma.product.update({ where: { id: Number(it.productId) }, data: { stock: { decrement: it.qty } } });
  }

  const order = await prisma.order.create({
    data: {
      userId: req.user.id,
      items,
      amount,
      address: addr,
      paymentMode,
      paymentRef,
      status: 'PLACED',
      tracking: 'Order created'
    }
  });
  res.json(order);
});

app.get('/orders', auth, async (req, res) => {
  const orders = await prisma.order.findMany({ where: { userId: req.user.id }, orderBy: { id: 'desc' } });
  res.json(orders);
});

app.post('/orders/:id/return', auth, async (req, res) => {
  const id = Number(req.params.id);
  const { reason } = req.body;
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order || order.userId !== req.user.id) return res.status(404).json({ error: 'Not found' });
  const rr = await prisma.returnRequest.create({ data: { orderId: id, reason } });
  await prisma.order.update({ where: { id }, data: { status: 'RETURN_REQUESTED' } });
  res.json(rr);
});

// --------------------
// Analytics (basic)
// --------------------
app.get('/admin/api/analytics', auth, adminOnly, async (req, res) => {
  const totalUsers = await prisma.user.count();
  const totalOrders = await prisma.order.count();
  const totalRevenue = await prisma.order.aggregate({ _sum: { amount: true } });
  const lowStock = await prisma.product.findMany({ where: { stock: { lt: 5 } }, take: 20 });
  res.json({ totalUsers, totalOrders, totalRevenue: totalRevenue._sum.amount || 0, lowStock });
});

// --------------------
// Admin minimal UI
// --------------------
app.get('/admin', async (req, res) => {
  res.render('admin', {});
});

// Admin API (simple auth via query header or use JWT with admin role)
app.post('/admin/login', async (req, res) => {
  const { email, password } = req.body;
  if (password !== process.env.ADMIN_PASS) return res.status(401).json({ error: 'Bad creds' });
  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) user = await prisma.user.create({ data: { email, role: 'admin', name: 'Admin' } });
  const token = signToken(user);
  res.json({ token });
});

// Product CRUD
app.post('/admin/products', auth, adminOnly, async (req, res) => {
  const data = req.body;
  data.price = Number(data.price);
  data.categoryId = Number(data.categoryId);
  const created = await prisma.product.create({ data });
  res.json(created);
});

app.put('/admin/products/:id', auth, adminOnly, async (req, res) => {
  const id = Number(req.params.id);
  const data = req.body;
  if (data.price) data.price = Number(data.price);
  if (data.categoryId) data.categoryId = Number(data.categoryId);
  const updated = await prisma.product.update({ where: { id }, data });
  res.json(updated);
});

app.delete('/admin/products/:id', auth, adminOnly, async (req, res) => {
  const id = Number(req.params.id);
  await prisma.product.delete({ where: { id } });
  res.json({ ok: true });
});

// Order status updates
app.put('/admin/orders/:id/status', auth, adminOnly, async (req, res) => {
  const id = Number(req.params.id);
  const { status, tracking } = req.body;
  const updated = await prisma.order.update({ where: { id }, data: { status, tracking } });
  res.json(updated);
});

// Coupons
app.post('/admin/coupons', auth, adminOnly, async (req, res) => {
  const data = req.body;
  if (data.expiresAt) data.expiresAt = new Date(data.expiresAt);
  const created = await prisma.coupon.create({ data });
  res.json(created);
});

app.put('/admin/coupons/:id', auth, adminOnly, async (req, res) => {
  const id = Number(req.params.id);
  const data = req.body;
  if (data.expiresAt) data.expiresAt = new Date(data.expiresAt);
  const updated = await prisma.coupon.update({ where: { id }, data });
  res.json(updated);
});

app.delete('/admin/coupons/:id', auth, adminOnly, async (req, res) => {
  const id = Number(req.params.id);
  await prisma.coupon.delete({ where: { id } });
  res.json({ ok: true });
});

// Health
app.get('/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log('API running on http://localhost:' + PORT));
