// Run: npm run seed   -> fills the DB with demo data so your demo looks alive
const bcrypt = require('bcryptjs');
const db = require('./db');

db.prepare('DELETE FROM items').run();
db.prepare('DELETE FROM users').run();

const u = db
  .prepare('INSERT INTO users (name, email, password) VALUES (?, ?, ?)')
  .run('Demo User', 'demo@demo.com', bcrypt.hashSync('demo1234', 8));

const items = [
  ['First demo item', 'Looks great on the dashboard', 'active'],
  ['Second demo item', 'Another realistic example', 'active'],
  ['Finished item', 'Shows the completed state', 'done'],
  ['Pending item', 'Shows the pending state', 'pending'],
];
const ins = db.prepare('INSERT INTO items (title, description, status, user_id) VALUES (?, ?, ?, ?)');
items.forEach(([t, d, s]) => ins.run(t, d, s, u.lastInsertRowid));

console.log('Seeded. Login with demo@demo.com / demo1234');
