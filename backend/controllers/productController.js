import pool from "../config/database.js";

// @desc    Get all products (with filters)
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res, next) => {
  try {
    const {
      category,
      minPrice,
      maxPrice,
      location,
      search,
      featured,
      seller_id,
    } = req.query;

    let query = `
      SELECT 
        p.*,
        c.name as category_name,
        u.full_name as seller_name,
        u.location as seller_location,
        COALESCE(AVG(r.product_rating), 0) as average_rating,
        COUNT(r.id) as review_count
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN users u ON p.seller_id = u.id
      LEFT JOIN reviews r ON p.id = r.product_id
      WHERE p.is_active = true
    `;

    const params = [];
    let paramCount = 1;

    if (category) {
      query += ` AND c.name = $${paramCount}`;
      params.push(category);
      paramCount++;
    }

    if (seller_id) {
      query += ` AND p.seller_id = $${paramCount}`;
      params.push(seller_id);
      paramCount++;
    }

    if (minPrice) {
      query += ` AND p.price >= $${paramCount}`;
      params.push(parseFloat(minPrice));
      paramCount++;
    }

    if (maxPrice) {
      query += ` AND p.price <= $${paramCount}`;
      params.push(parseFloat(maxPrice));
      paramCount++;
    }

    if (location) {
      query += ` AND (p.location ILIKE $${paramCount} OR u.location ILIKE $${paramCount})`;
      params.push(`%${location}%`);
      paramCount++;
    }

    if (search) {
      query += ` AND (p.name ILIKE $${paramCount} OR p.description ILIKE $${paramCount})`;
      params.push(`%${search}%`);
      params.push(`%${search}%`);
      paramCount += 2;
    }

    if (featured === "true") {
      query += ` AND p.is_featured = true`;
    }

    query += ` GROUP BY p.id, c.name, u.full_name, u.location ORDER BY p.created_at DESC`;

    const result = await pool.query(query, params);

    res.json({
      success: true,
      count: result.rows.length,
      products: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
export const getProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT 
        p.*,
        c.name as category_name,
        u.full_name as seller_name,
        u.location as seller_location,
        u.phone as seller_phone,
        COALESCE(AVG(r.product_rating), 0) as average_rating,
        COUNT(r.id) as review_count
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN users u ON p.seller_id = u.id
      LEFT JOIN reviews r ON p.id = r.product_id
      WHERE p.id = $1 AND p.is_active = true
      GROUP BY p.id, c.name, u.full_name, u.location, u.phone`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({
      success: true,
      product: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create product
// @route   POST /api/products
// @access  Private (Seller)
export const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      price,
      quantity,
      unit,
      category_id,
      location,
      low_stock_threshold,
    } = req.body;

    if (!name || !price || quantity === undefined) {
      return res
        .status(400)
        .json({ message: "Please provide name, price, and quantity" });
    }

    // Handle image uploads
    const image_urls = req.files
      ? req.files.map((file) => `/uploads/${file.filename}`)
      : [];

    const result = await pool.query(
      `INSERT INTO products (seller_id, category_id, name, description, price, quantity, unit, location, image_urls, low_stock_threshold)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        req.user.id,
        category_id || null,
        name,
        description || null,
        parseFloat(price),
        parseInt(quantity),
        unit || "kg",
        location || req.user.location || null,
        image_urls,
        low_stock_threshold || 10,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private (Seller - own products only)
export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      price,
      quantity,
      unit,
      category_id,
      location,
      low_stock_threshold,
      is_featured,
      is_active,
    } = req.body;

    // Check if product exists and belongs to seller
    const checkResult = await pool.query(
      "SELECT seller_id FROM products WHERE id = $1",
      [id]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (
      checkResult.rows[0].seller_id !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this product" });
    }

    // Build update query dynamically
    const updates = [];
    const params = [];
    let paramCount = 1;

    if (name) {
      updates.push(`name = $${paramCount++}`);
      params.push(name);
    }
    if (description !== undefined) {
      updates.push(`description = $${paramCount++}`);
      params.push(description);
    }
    if (price !== undefined) {
      updates.push(`price = $${paramCount++}`);
      params.push(parseFloat(price));
    }
    if (quantity !== undefined) {
      updates.push(`quantity = $${paramCount++}`);
      params.push(parseInt(quantity));
    }
    if (unit) {
      updates.push(`unit = $${paramCount++}`);
      params.push(unit);
    }
    if (category_id !== undefined) {
      updates.push(`category_id = $${paramCount++}`);
      params.push(category_id);
    }
    if (location !== undefined) {
      updates.push(`location = $${paramCount++}`);
      params.push(location);
    }
    if (low_stock_threshold !== undefined) {
      updates.push(`low_stock_threshold = $${paramCount++}`);
      params.push(parseInt(low_stock_threshold));
    }
    if (is_featured !== undefined && req.user.role === "admin") {
      updates.push(`is_featured = $${paramCount++}`);
      params.push(is_featured);
    }
    if (is_active !== undefined && req.user.role === "admin") {
      updates.push(`is_active = $${paramCount++}`);
      params.push(is_active);
    }

    // Handle new image uploads
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((file) => `/uploads/${file.filename}`);
      updates.push(
        `image_urls = array_cat(image_urls, $${paramCount++}::text[])`
      );
      params.push(newImages);
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: "No fields to update" });
    }

    params.push(id);
    const result = await pool.query(
      `UPDATE products SET ${updates.join(
        ", "
      )} WHERE id = $${paramCount} RETURNING *`,
      params
    );

    res.json({
      success: true,
      message: "Product updated successfully",
      product: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private (Seller - own products only, or Admin)
export const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const checkResult = await pool.query(
      "SELECT seller_id FROM products WHERE id = $1",
      [id]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (
      checkResult.rows[0].seller_id !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this product" });
    }

    await pool.query("DELETE FROM products WHERE id = $1", [id]);

    res.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get categories
// @route   GET /api/products/categories
// @access  Public
export const getCategories = async (req, res, next) => {
  try {
    const result = await pool.query("SELECT * FROM categories ORDER BY name");

    res.json({
      success: true,
      categories: result.rows,
    });
  } catch (error) {
    next(error);
  }
};



