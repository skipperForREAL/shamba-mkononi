import pool from "../config/database.js";

// @desc    Create review
// @route   POST /api/reviews
// @access  Private (Buyer)
export const createReview = async (req, res, next) => {
  try {
    const {
      order_id,
      product_rating,
      seller_rating,
      product_review,
      seller_review,
    } = req.body;

    if (!order_id || !product_rating) {
      return res
        .status(400)
        .json({ message: "Order ID and product rating are required" });
    }

    if (product_rating < 1 || product_rating > 5) {
      return res
        .status(400)
        .json({ message: "Product rating must be between 1 and 5" });
    }

    if (seller_rating && (seller_rating < 1 || seller_rating > 5)) {
      return res
        .status(400)
        .json({ message: "Seller rating must be between 1 and 5" });
    }

    // Verify order belongs to buyer and is delivered
    const orderResult = await pool.query(
      "SELECT buyer_id, seller_id, status FROM orders WHERE id = $1",
      [order_id]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    const order = orderResult.rows[0];

    if (order.buyer_id !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Not authorized to review this order" });
    }

    if (order.status !== "delivered") {
      return res
        .status(400)
        .json({ message: "Can only review delivered orders" });
    }

    // Check if review already exists
    const existingReview = await pool.query(
      "SELECT id FROM reviews WHERE order_id = $1 AND buyer_id = $2",
      [order_id, req.user.id]
    );

    if (existingReview.rows.length > 0) {
      return res
        .status(400)
        .json({ message: "Review already exists for this order" });
    }

    // Get product_id from order
    const orderItemResult = await pool.query(
      "SELECT product_id FROM order_items WHERE order_id = $1 LIMIT 1",
      [order_id]
    );

    if (orderItemResult.rows.length === 0) {
      return res.status(400).json({ message: "Order has no items" });
    }

    const product_id = orderItemResult.rows[0].product_id;

    // Create review
    const result = await pool.query(
      `INSERT INTO reviews (order_id, buyer_id, product_id, seller_id, product_rating, seller_rating, product_review, seller_review)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        order_id,
        req.user.id,
        product_id,
        order.seller_id,
        product_rating,
        seller_rating || null,
        product_review || null,
        seller_review || null,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Review created successfully",
      review: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for a product
// @route   GET /api/reviews/product/:productId
// @access  Public
export const getProductReviews = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const result = await pool.query(
      `SELECT 
        r.*,
        u.full_name as reviewer_name
      FROM reviews r
      JOIN users u ON r.buyer_id = u.id
      WHERE r.product_id = $1
      ORDER BY r.created_at DESC`,
      [productId]
    );

    res.json({
      success: true,
      reviews: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for a seller
// @route   GET /api/reviews/seller/:sellerId
// @access  Public
export const getSellerReviews = async (req, res, next) => {
  try {
    const { sellerId } = req.params;

    const result = await pool.query(
      `SELECT 
        r.*,
        u.full_name as reviewer_name,
        p.name as product_name
      FROM reviews r
      JOIN users u ON r.buyer_id = u.id
      JOIN products p ON r.product_id = p.id
      WHERE r.seller_id = $1
      ORDER BY r.created_at DESC`,
      [sellerId]
    );

    res.json({
      success: true,
      reviews: result.rows,
    });
  } catch (error) {
    next(error);
  }
};



