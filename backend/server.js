const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// MySQL Connection Pool Setup
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// --- FORM VALIDATION HELPER ---
const validateForm = (name, email, password, address) => {
  if (name && (name.length < 20 || name.length > 60)) {
    return "Validation Error: Name strictly 20 se 60 characters ke beech hona chahiye.";
  }
  if (address && address.length > 400) {
    return "Validation Error: Address maximum 400 characters ka ho sakta hai.";
  }
  if (password) {
    const passRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/;
    if (!passRegex.test(password)) {
      return "Validation Error: Password 8-16 characters ka hona chahiye, aur usme kam se kam ek Uppercase letter aur ek special character hona zaroori hai.";
    }
  }
  if (email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return "Validation Error: Invalid email format.";
    }
  }
  return null;
};

// --- AUTH MIDDLEWARE ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: "Access Denied. Token Missing." });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: "Invalid or Expired Token." });
    req.user = user;
    next();
  });
};

// ==========================================
// 1. AUTHENTICATION ROUTES
// ==========================================

// User Signup
app.post('/api/auth/signup', async (req, res) => {
  const { name, email, password, address } = req.body;
  const validationError = validateForm(name, email, password, address);
  if (validationError) return res.status(400).json({ error: validationError });

  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) return res.status(400).json({ error: "Email already registered." });

    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, address, 'Normal User']
    );
    res.status(201).json({ message: "User registered successfully." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Single Login System for All Roles
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) return res.status(400).json({ error: "User not found." });

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials." });

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, role: user.role, name: user.name });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Password Functionality
app.put('/api/auth/update-password', authenticateToken, async (req, res) => {
  const { newPassword } = req.body;
  const validationError = validateForm(null, null, newPassword, null);
  if (validationError) return res.status(400).json({ error: validationError });

  try {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, req.user.id]);
    res.json({ message: "Password updated successfully." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// 2. SYSTEM ADMINISTRATOR ROUTES
// ==========================================

// Add New Users
app.post('/api/admin/add-user', authenticateToken, async (req, res) => {
  if (req.user.role !== 'System Administrator') return res.status(403).json({ error: "Unauthorized." });
  const { name, email, password, address, role } = req.body;
  
  const validationError = validateForm(name, email, password, address);
  if (validationError) return res.status(400).json({ error: validationError });

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query('INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)', 
      [name, email, hashedPassword, address, role]);
    res.status(201).json({ message: `${role} added successfully by Admin.` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add New Store
app.post('/api/admin/add-store', authenticateToken, async (req, res) => {
  if (req.user.role !== 'System Administrator') return res.status(403).json({ error: "Unauthorized." });
  const { name, email, address, owner_id } = req.body;

  if (name.length < 20 || name.length > 60) return res.status(400).json({ error: "Store name strictly 20-60 chars hona chahiye." });

  try {
    await pool.query('INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)', 
      [name, email, address, owner_id || null]);
    res.status(201).json({ message: "Store added successfully." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin Dashboard Stats
app.get('/api/admin/dashboard', authenticateToken, async (req, res) => {
  if (req.user.role !== 'System Administrator') return res.status(403).json({ error: "Unauthorized." });
  try {
    const [[{ totalUsers }]] = await pool.query('SELECT COUNT(*) as totalUsers FROM users');
    const [[{ totalStores }]] = await pool.query('SELECT COUNT(*) as totalStores FROM stores');
    const [[{ totalRatings }]] = await pool.query('SELECT COUNT(*) as totalRatings FROM ratings');
    res.json({ totalUsers, totalStores, totalRatings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin Store Listings
app.get('/api/admin/stores', authenticateToken, async (req, res) => {
  if (req.user.role !== 'System Administrator') return res.status(403).json({ error: "Unauthorized." });
  const { search, sortBy, order } = req.query;

  let query = `
    SELECT s.name, s.email, s.address, COALESCE(AVG(r.rating_value), 0) as rating 
    FROM stores s 
    LEFT JOIN ratings r ON s.id = r.store_id 
    WHERE s.name LIKE ? OR s.email LIKE ? OR s.address LIKE ?
    GROUP BY s.id
  `;
  
  const validSortFields = ['name', 'email', 'address', 'rating'];
  if (sortBy && validSortFields.includes(sortBy)) {
    query += ` ORDER BY ${sortBy} ${order === 'desc' ? 'DESC' : 'ASC'}`;
  }

  try {
    const searchTerm = `%${search || ''}%`;
    const [stores] = await pool.query(query, [searchTerm, searchTerm, searchTerm]);
    res.json(stores);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin Users Listings
app.get('/api/admin/users', authenticateToken, async (req, res) => {
  if (req.user.role !== 'System Administrator') return res.status(403).json({ error: "Unauthorized." });
  const { search, role, sortBy, order } = req.query;

  let query = `
    SELECT u.id, u.name, u.email, u.address, u.role, COALESCE(AVG(r.rating_value), 0) as owner_store_rating
    FROM users u
    LEFT JOIN stores s ON u.id = s.owner_id
    LEFT JOIN ratings r ON s.id = r.store_id
    WHERE (u.name LIKE ? OR u.email LIKE ? OR u.address LIKE ?)
  `;
  
  let params = [`%${search || ''}%`, `%${search || ''}%`, `%${search || ''}%`];

  if (role) {
    query += ` AND u.role = ?`;
    params.push(role);
  }

  query += ` GROUP BY u.id`;

  const validSortFields = ['name', 'email', 'address', 'role'];
  if (sortBy && validSortFields.includes(sortBy)) {
    query += ` ORDER BY ${sortBy} ${order === 'desc' ? 'DESC' : 'ASC'}`;
  }

  try {
    const [users] = await pool.query(query, params);
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// 3. NORMAL USER ROUTES
// ==========================================

// Get All Stores
app.get('/api/user/stores', authenticateToken, async (req, res) => {
  const { search } = req.query;
  const query = `
    SELECT s.id, s.name, s.address, 
    COALESCE((SELECT AVG(rating_value) FROM ratings WHERE store_id = s.id), 0) as overall_rating,
    COALESCE((SELECT rating_value FROM ratings WHERE store_id = s.id AND user_id = ?), 0) as user_submitted_rating
    FROM stores s
    WHERE s.name LIKE ? OR s.address LIKE ?
  `;
  try {
    const searchTerm = `%${search || ''}%`;
    const [stores] = await pool.query(query, [req.user.id, searchTerm, searchTerm]);
    res.json(stores);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Submit / Modify Rating
app.post('/api/user/rate', authenticateToken, async (req, res) => {
  const { store_id, rating_value } = req.body;
  if (rating_value < 1 || rating_value > 5) return res.status(400).json({ error: "Rating 1 se 5 ke beech hona chahiye." });

  try {
    const query = `
      INSERT INTO ratings (user_id, store_id, rating_value) 
      VALUES (?, ?, ?) 
      ON DUPLICATE KEY UPDATE rating_value = ?
    `;
    await pool.query(query, [req.user.id, store_id, rating_value, rating_value]);
    res.json({ message: "Rating submitted successfully." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// 4. STORE OWNER ROUTES
// ==========================================

// Store Owner Dashboard
app.get('/api/owner/dashboard', authenticateToken, async (req, res) => {
  if (req.user.role !== 'Store Owner') return res.status(403).json({ error: "Unauthorized." });

  try {
    const [stores] = await pool.query('SELECT id FROM stores WHERE owner_id = ?', [req.user.id]);
    if (stores.length === 0) return res.status(404).json({ error: "Is owner ke naam par koi store nahi mila." });
    const storeId = stores[0].id;

    const [[{ averageRating }]] = await pool.query('SELECT COALESCE(AVG(rating_value), 0) as averageRating FROM ratings WHERE store_id = ?', [storeId]);

    const [users] = await pool.query(`
      SELECT u.name, u.email, r.rating_value 
      FROM ratings r 
      JOIN users u ON r.user_id = u.id 
      WHERE r.store_id = ?
    `, [storeId]);

    res.json({ averageRating: parseFloat(averageRating).toFixed(1), users });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend Server successfully running on port ${PORT}`));