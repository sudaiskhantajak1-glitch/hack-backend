const router = require('express').Router();
const db = require('../db');
const { auth } = require('../middleware');

// Generic CRUD. Rename "items" to whatever the problem needs (tasks, reports, products...)

// GET /api/items?status=active&search=foo     (public, so frontend can show data without login)
router.get('/', (req, res) => {
  const { status, search } = req.query;
  let sql = 'SELECT * FROM items WHERE 1=1';
  const params = [];
  if (status) { sql += ' AND status = ?'; params.push(status); }
  if (search) { sql += ' AND (title LIKE ? OR description LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
  sql += ' ORDER BY id DESC';
  res.json(db.prepare(sql).all(...params));
});

// GET /api/items/:id
router.get('/:id', (req, res) => {
  const item = db.prepare('SELECT * FROM items WHERE id = ?').get(req.params.id);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  res.json(item);
});

// POST /api/items   { title, description?, status? }   (needs token)
router.post('/', auth, (req, res) => {
  const { title, description = '', status = 'active' } = req.body;
  if (!title) return res.status(400).json({ error: 'title is required' });
  const info = db
    .prepare('INSERT INTO items (title, description, status, user_id) VALUES (?, ?, ?, ?)')
    .run(title, description, status, req.user.id);
  res.status(201).json(db.prepare('SELECT * FROM items WHERE id = ?').get(info.lastInsertRowid));
});

// PUT /api/items/:id   (needs token)
router.put('/:id', auth, (req, res) => {
  const item = db.prepare('SELECT * FROM items WHERE id = ?').get(req.params.id);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  const { title = item.title, description = item.description, status = item.status } = req.body;
  db.prepare('UPDATE items SET title = ?, description = ?, status = ? WHERE id = ?')
    .run(title, description, status, req.params.id);
  res.json(db.prepare('SELECT * FROM items WHERE id = ?').get(req.params.id));
});

// DELETE /api/items/:id   (needs token)
router.delete('/:id', auth, (req, res) => {
  const info = db.prepare('DELETE FROM items WHERE id = ?').run(req.params.id);
  if (!info.changes) return res.status(404).json({ error: 'Item not found' });
  res.json({ message: 'Deleted' });
});

module.exports = router;
