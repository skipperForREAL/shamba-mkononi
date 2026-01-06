import pool from '../config/database.js';

// @desc    Get dashboard statistics
// @route   GET /api/admin/stats
// @access  Private (Admin)
export const getStats = async (req, res, next) => {
  try {
    // Total users by role
    const usersStats = await pool.query(
      `SELECT role, COUNT(*) as count 
       FROM users 
       GROUP BY role`
    );

    // Total products
    const productsCount = await pool.query('SELECT COUNT(*) as count FROM products WHERE is_active = true');

    // Total sales
    const salesStats = await pool.query(
      `SELECT 
        COUNT(*) as total_orders,
        COALESCE(SUM(total_amount), 0) as total_revenue,
        COALESCE(AVG(total_amount), 0) as average_order_value
       FROM orders
       WHERE status != 'cancelled'`
    );

    // Recent orders
    const recentOrders = await pool.query(
      `SELECT 
        o.*,
        buyer.full_name as buyer_name,
        seller.full_name as seller_name
       FROM orders o
       JOIN users buyer ON o.buyer_id = buyer.id
       JOIN users seller ON o.seller_id = seller.id
       ORDER BY o.created_at DESC
       LIMIT 10`
    );

    // Popular products
    const popularProducts = await pool.query(
      `SELECT 
        p.id,
        p.name,
        p.price,
        COUNT(oi.id) as order_count,
        SUM(oi.quantity) as total_quantity_sold
       FROM products p
       JOIN order_items oi ON p.id = oi.product_id
       GROUP BY p.id, p.name, p.price
       ORDER BY total_quantity_sold DESC
       LIMIT 10`
    );

    // Pending seller approvals
    const pendingSellers = await pool.query(
      `SELECT id, email, full_name, phone, location, created_at
       FROM users
       WHERE role = 'seller' AND is_approved = false
       ORDER BY created_at DESC`
    );

    res.json({
      success: true,
      stats: {
        users: usersStats.rows,
        products: parseInt(productsCount.rows[0].count),
        sales: salesStats.rows[0],
        recentOrders: recentOrders.rows,
        popularProducts: popularProducts.rows,
        pendingSellers: pendingSellers.rows,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or suspend seller
// @route   PUT /api/admin/sellers/:id
// @access  Private (Admin)
export const updateSellerStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { is_approved, is_active } = req.body;

    if (is_approved === undefined && is_active === undefined) {
      return res.status(400).json({ message: 'Please provide is_approved or is_active' });
    }

    const updates = [];
    const params = [];
    let paramCount = 1;

    if (is_approved !== undefined) {
      updates.push(`is_approved = $${paramCount++}`);
      params.push(is_approved);
    }

    if (is_active !== undefined) {
      updates.push(`is_active = $${paramCount++}`);
      params.push(is_active);
    }

    params.push(id);

    const result = await pool.query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramCount} AND role = 'seller' RETURNING id, email, full_name, is_approved, is_active`,
      params
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Seller not found' });
    }

    res.json({
      success: true,
      message: 'Seller status updated successfully',
      seller: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin)
export const getUsers = async (req, res, next) => {
  try {
    const { role } = req.query;

    let query = 'SELECT id, email, role, full_name, phone, location, is_approved, is_active, created_at FROM users';
    const params = [];

    if (role) {
      query += ' WHERE role = $1';
      params.push(role);
    }

    query += ' ORDER BY created_at DESC';

    const result = await pool.query(query, params);

    res.json({
      success: true,
      users: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Feature/unfeature product
// @route   PUT /api/admin/products/:id/feature
// @access  Private (Admin)
export const toggleProductFeature = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { is_featured } = req.body;

    const result = await pool.query(
      'UPDATE products SET is_featured = $1 WHERE id = $2 RETURNING id, name, is_featured',
      [is_featured, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({
      success: true,
      message: `Product ${is_featured ? 'featured' : 'unfeatured'} successfully`,
      product: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};




