import bcrypt from 'bcryptjs';
import pool from '../config/database.js';
import { generateToken } from '../utils/generateToken.js';

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res, next) => {
  try {
    const { email, password, role, full_name, phone, location } = req.body;

    // Validation
    if (!email || !password || !role || !full_name) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    if (!['admin', 'seller', 'buyer'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    // Check if user already exists
    const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // Insert user
    // Sellers need admin approval by default
    const is_approved = role === 'seller' ? false : true;

    const result = await pool.query(
      `INSERT INTO users (email, password_hash, role, full_name, phone, location, is_approved, profile_image_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, email, role, full_name, phone, location, is_approved, profile_image_url, created_at`,
      [email, password_hash, role, full_name, phone || null, location || null, is_approved, null]
    );

    const user = result.rows[0];

    // Generate token
    const token = generateToken(user.id);

    res.status(201).json({
      success: true,
      message: role === 'seller' 
        ? 'Registration successful. Your account is pending admin approval.'
        : 'Registration successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        full_name: user.full_name,
        phone: user.phone,
        location: user.location,
        is_approved: user.is_approved,
        profile_image_url: user.profile_image_url,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    // Find user
    const result = await pool.query(
      'SELECT id, email, password_hash, role, full_name, phone, location, profile_image_url, is_active, is_approved FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = result.rows[0];

    // Check if account is active
    if (!user.is_active) {
      return res.status(401).json({ message: 'Account is inactive. Please contact support.' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken(user.id);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        full_name: user.full_name,
        phone: user.phone,
        location: user.location,
        is_approved: user.is_approved,
        profile_image_url: user.profile_image_url,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT id, email, role, full_name, phone, location, profile_image_url, is_approved, created_at FROM users WHERE id = $1',
      [req.user.id]
    );

    res.json({
      success: true,
      user: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update profile image
// @route   PUT /api/auth/profile-image
// @access  Private
export const updateProfileImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file uploaded' });
    }

    // Image is stored in /uploads and served statically by the server
    const imageUrl = `/uploads/${req.file.filename}`;

    const result = await pool.query(
      `UPDATE users
       SET profile_image_url = $1
       WHERE id = $2
       RETURNING id, email, role, full_name, phone, location, profile_image_url, is_approved, created_at`,
      [imageUrl, req.user.id]
    );

    const user = result.rows[0];

    res.json({
      success: true,
      message: 'Profile image updated successfully',
      user,
    });
  } catch (error) {
    next(error);
  }
};
