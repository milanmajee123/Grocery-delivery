require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const DEFAULT_WA_NUMBER = process.env.DEFAULT_WA_NUMBER || '919999999999';

const DEFAULT_PRODUCTS = [
  { name: 'Tomato', emoji: '🍅', price: 40, unit: '1 kg', category: 'Vegetables' },
  { name: 'Onion', emoji: '🧅', price: 35, unit: '1 kg', category: 'Vegetables' },
  { name: 'Potato', emoji: '🥔', price: 30, unit: '1 kg', category: 'Vegetables' },
  { name: 'Banana', emoji: '🍌', price: 50, unit: '1 dozen', category: 'Fruits' },
  { name: 'Apple', emoji: '🍎', price: 180, unit: '1 kg', category: 'Fruits' },
  { name: 'Milk', emoji: '🥛', price: 60, unit: '1 litre', category: 'Dairy' },
  { name: 'Bread', emoji: '🍞', price: 45, unit: '1 loaf', category: 'Bakery' },
  { name: 'Eggs', emoji: '🥚', price: 75, unit: '12 pcs', category: 'Dairy' },
  { name: 'Rice', emoji: '🍚', price: 120, unit: '5 kg', category: 'Staples' },
  { name: 'Cooking Oil', emoji: '🫗', price: 150, unit: '1 litre', category: 'Staples' },
];

if (!process.env.MONGODB_URI) {
  console.error('Missing MONGODB_URI in your .env file. See .env.example.');
  process.exit(1);
}

const client = new MongoClient(process.env.MONGODB_URI);
let db;

function toClientProduct(doc) {
  return { ...doc, id: doc._id.toString(), _id: undefined };
}

async function start() {
  await client.connect();
  db = client.db('freshcart');

  const productCount = await db.collection('products').countDocuments();
  if (productCount === 0) {
    await db.collection('products').insertMany(DEFAULT_PRODUCTS);
    console.log('Seeded default products.');
  }

  const settings = await db.collection('settings').findOne({ _id: 'config' });
  if (!settings) {
    await db.collection('settings').insertOne({ _id: 'config', waNumber: DEFAULT_WA_NUMBER });
    console.log('Seeded default settings.');
  }

  // ---------- Products ----------
  app.get('/api/products', async (req, res) => {
    const docs = await db.collection('products').find().toArray();
    res.json(docs.map(toClientProduct));
  });

  app.post('/api/products', async (req, res) => {
    const { name, emoji, image, price, unit, category } = req.body;
    if (!name || typeof price !== 'number') {
      return res.status(400).json({ error: 'name and numeric price are required' });
    }
    const doc = { name, emoji: emoji || '', image: image || '', price, unit: unit || '', category: category || 'Other' };
    const result = await db.collection('products').insertOne(doc);
    res.json(toClientProduct({ ...doc, _id: result.insertedId }));
  });

  app.put('/api/products/:id', async (req, res) => {
    try {
      const { name, emoji, image, price, unit, category } = req.body;
      await db.collection('products').updateOne(
        { _id: new ObjectId(req.params.id) },
        { $set: { name, emoji, image, price, unit, category } }
      );
      res.json({ success: true });
    } catch (e) {
      res.status(400).json({ error: 'Invalid product id' });
    }
  });

  app.delete('/api/products/:id', async (req, res) => {
    try {
      await db.collection('products').deleteOne({ _id: new ObjectId(req.params.id) });
      res.json({ success: true });
    } catch (e) {
      res.status(400).json({ error: 'Invalid product id' });
    }
  });

  // ---------- Settings ----------
  app.get('/api/settings', async (req, res) => {
    const settings = await db.collection('settings').findOne({ _id: 'config' });
    res.json(settings || { waNumber: DEFAULT_WA_NUMBER });
  });

  app.put('/api/settings', async (req, res) => {
    const { waNumber } = req.body;
    if (!/^\d{10,15}$/.test(waNumber || '')) {
      return res.status(400).json({ error: 'waNumber must be 10-15 digits' });
    }
    await db.collection('settings').updateOne(
      { _id: 'config' },
      { $set: { waNumber } },
      { upsert: true }
    );
    res.json({ success: true });
  });

  // ---------- Admin login ----------
  // Password lives only on the server (in .env), never shipped to the browser.
  app.post('/api/admin-login', (req, res) => {
    const { password } = req.body;
    if (password === ADMIN_PASSWORD) {
      res.json({ success: true });
    } else {
      res.status(401).json({ success: false });
    }
  });

  // ---------- Serve the frontend ----------
  app.use(express.static(path.join(__dirname, 'public')));

  app.listen(PORT, () => {
    console.log(`FreshCart server running at http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
