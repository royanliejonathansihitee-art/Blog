const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();

// DEBUG: Cek apakah env terbaca
console.log('ENV CHECK:', {
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  host: process.env.PGHOST,
  port: process.env.PGPORT,
  database: process.env.PGDATABASE
});

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  host: process.env.PGHOST,
  port: process.env.PGPORT,
  database: process.env.PGDATABASE,
  ssl: {
    rejectUnauthorized: false
  }
});

// DEBUG: Test koneksi database saat server start
pool.connect((err, client, release) => {
  if (err) {
    console.error('KONEKSI DATABASE GAGAL:', err.message);
  } else {
    console.log('KONEKSI DATABASE BERHASIL! ✅');
    release();
  }
});

// 1. Endpoint Check
app.get('/', (req, res) => {
  res.send('Server Node.js Roy sudah jalan!');
});

// --- SECTION: EXPENSES (DASHBOARD) ---

app.get('/api/expenses', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM expenses ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error('ERROR /api/expenses:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/expenses', async (req, res) => {
  const { title, amount, category, walletId, goalId } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO expenses (title, amount, category) VALUES ($1, $2, $3) RETURNING *',
      [title, amount, category]
    );

    if (category === 'Savings' && goalId) {
      await pool.query('UPDATE goals SET current_amount = current_amount + $1 WHERE id = $2', [amount, goalId]);
      await pool.query('UPDATE wallets SET balance = balance - $1 WHERE id = $2', [amount, walletId]);
    } else {
      await pool.query('UPDATE wallets SET balance = balance - $1 WHERE id = $2', [amount, walletId]);
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('ERROR POST /api/expenses:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/expenses/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM expenses WHERE id = $1', [id]);
    res.json({ message: "Data berhasil dihapus" });
  } catch (err) {
    console.error('ERROR DELETE /api/expenses:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// --- SECTION: WALLETS ---

app.get('/api/wallets', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM wallets ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    console.error('ERROR /api/wallets:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/wallets', async (req, res) => {
  const { name, balance, color } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO wallets (name, balance, color) VALUES ($1, $2, $3) RETURNING *',
      [name, balance, color]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error('ERROR POST /api/wallets:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/wallets/:id', async (req, res) => {
  const { id } = req.params;
  const { name, balance } = req.body;
  try {
    const result = await pool.query(
      'UPDATE wallets SET name = $1, balance = $2 WHERE id = $3 RETURNING *',
      [name, balance, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error('ERROR PUT /api/wallets:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/wallets/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM wallets WHERE id = $1', [id]);
    res.json({ message: "Wallet berhasil dihapus" });
  } catch (err) {
    console.error('ERROR DELETE /api/wallets:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// --- FITUR BARU: INTERNAL TRANSFER ANTAR WALLET ---
app.post('/api/wallets/transfer', async (req, res) => {
  const { fromId, toId, amount } = req.body;
  const transferAmount = parseFloat(amount);

  if (!fromId || !toId || transferAmount <= 0) {
    return res.status(400).json({ error: "Data transfer tidak valid" });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(
      'UPDATE wallets SET balance = balance - $1 WHERE id = $2 RETURNING balance',
      [transferAmount, fromId]
    );
    await client.query(
      'UPDATE wallets SET balance = balance + $1 WHERE id = $2',
      [transferAmount, toId]
    );
    await client.query('COMMIT');
    res.json({ message: "Transfer berhasil!" });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('ERROR /api/wallets/transfer:', err.message);
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// --- SECTION: SAVINGS GOALS ---

app.get('/api/goals', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM goals ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    console.error('ERROR /api/goals:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/goals', async (req, res) => {
  const { name, target_amount } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO goals (name, target_amount, current_amount) VALUES ($1, $2, 0) RETURNING *',
      [name, target_amount]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error('ERROR POST /api/goals:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/goals/:id', async (req, res) => {
  const { id } = req.params;
  const { name, target_amount } = req.body;
  try {
    const result = await pool.query(
      'UPDATE goals SET name = $1, target_amount = $2 WHERE id = $3 RETURNING *',
      [name, target_amount, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error('ERROR PUT /api/goals:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/goals/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM goals WHERE id = $1', [id]);
    res.json({ message: "Goal berhasil dihapus" });
  } catch (err) {
    console.error('ERROR DELETE /api/goals:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/goals/:id/add', async (req, res) => {
  const { id } = req.params;
  const { amount, walletId } = req.body;
  try {
    await pool.query(
      'UPDATE goals SET current_amount = current_amount + $1 WHERE id = $2',
      [amount, id]
    );
    await pool.query('UPDATE wallets SET balance = balance - $1 WHERE id = $2', [amount, walletId]);
    res.json({ message: "Tabungan berhasil ditambahkan" });
  } catch (err) {
    console.error('ERROR PATCH /api/goals/add:', err.message);
    res.status(500).json({ error: err.message });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});