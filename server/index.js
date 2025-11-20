import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

let pool;

async function initDb() {
    pool = mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'ticket_db',
        port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
    });

    // Create tables if not exist
    await pool.query(`
    CREATE TABLE IF NOT EXISTS counters (
      date_str VARCHAR(8) PRIMARY KEY,
      count INT NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

    await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      serial_number VARCHAR(64) NOT NULL UNIQUE,
      items JSON NOT NULL,
      total_price INT NOT NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
}

// POST /api/orders  - create order, returns saved order with serialNumber
app.post('/api/orders', async (req, res) => {
    const { items, totalPrice } = req.body || {};
    if (!items || !Array.isArray(items)) {
        return res.status(400).json({ error: 'items required' });
    }
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const today = new Date();
        const y = today.getFullYear();
        const m = String(today.getMonth() + 1).padStart(2, '0');
        const d = String(today.getDate()).padStart(2, '0');
        const dateStr = `${y}${m}${d}`;

        // lock counter row
        const [rows] = await conn.query('SELECT count FROM counters WHERE date_str = ? FOR UPDATE', [dateStr]);
        let nextCount = 1;
        if (rows.length === 0) {
            await conn.query('INSERT INTO counters (date_str, count) VALUES (?, ?)', [dateStr, nextCount]);
        } else {
            nextCount = rows[0].count + 1;
            await conn.query('UPDATE counters SET count = ? WHERE date_str = ?', [nextCount, dateStr]);
        }

        const formattedCount = String(nextCount).padStart(3, '0');
        const serial = `${dateStr}-${formattedCount}`;

        const [result] = await conn.query(
            'INSERT INTO orders (serial_number, items, total_price, status) VALUES (?, ?, ?, ?)',
            [serial, JSON.stringify(items), totalPrice || 0, 'pending']
        );

        await conn.commit();

        const order = {
            id: result.insertId,
            serialNumber: serial,
            items,
            totalPrice: totalPrice || 0,
            status: 'pending',
            createdAt: new Date().toISOString(),
        };

        return res.status(201).json(order);
    } catch (e) {
        await conn.rollback();
        console.error(e);
        return res.status(500).json({ error: 'server_error' });
    } finally {
        conn.release();
    }
});

// GET /api/orders?status=pending
app.get('/api/orders', async (req, res) => {
    const status = req.query.status || 'pending';
    const dateQ = req.query.date; // optional, YYYY-MM-DD or YYYYMMDD
    try {
        let sql = 'SELECT id, serial_number AS serialNumber, items, total_price AS totalPrice, status, created_at AS createdAt FROM orders WHERE status = ?';
        const params = [status];
        if (dateQ) {
            // normalize YYYYMMDD -> YYYY-MM-DD
            let d = dateQ;
            if (/^\d{8}$/.test(d)) d = `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`;
            const start = `${d} 00:00:00`;
            const end = `${d} 23:59:59`;
            sql += ' AND created_at BETWEEN ? AND ?';
            params.push(start, end);
        }
        sql += ' ORDER BY created_at ASC';

        const [rows] = await pool.query(sql, params);
        const orders = rows.map(r => ({
            id: r.id,
            serialNumber: r.serialNumber,
            items: JSON.parse(r.items),
            totalPrice: r.totalPrice,
            status: r.status,
            createdAt: r.createdAt
        }));
        res.json(orders);
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'server_error' });
    }
});

// PUT /api/orders/:id  - update order (status)
app.put('/api/orders/:id', async (req, res) => {
    const id = req.params.id;
    const { status } = req.body || {};
    if (!status) return res.status(400).json({ error: 'status required' });
    try {
        const [result] = await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'not_found' });
        res.json({ ok: true });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'server_error' });
    }
});

// Simple health
app.get('/api/health', (req, res) => res.json({ ok: true }));

initDb().then(() => {
    app.listen(PORT, () => {
        console.log(`Server listening on ${PORT}`);
    });
}).catch(err => {
    console.error('DB initialization failed', err);
    process.exit(1);
});
