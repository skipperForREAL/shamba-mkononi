import pool from "../config/database.js";

// @desc    Get user's cart
// @route   GET /api/cart
// @access  Private (Buyer)
export const getCart = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT 
        ci.id,
        ci.quantity,
        ci.created_at,
        p.id as product_id,
        p.name,
        p.price,
        p.unit,
        p.image_urls,
        p.quantity as available_quantity,
        u.full_name as seller_name
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      JOIN users u ON p.seller_id = u.id
      WHERE ci.buyer_id = $1 AND p.is_active = true
      ORDER BY ci.created_at DESC`,
      [req.user.id]
    );

    // Calculate totals
    const cartItems = result.rows.map((item) => ({
      ...item,
      subtotal: parseFloat(item.price) * item.quantity,
    }));

    const total = cartItems.reduce((sum, item) => sum + item.subtotal, 0);

    res.json({
      success: true,
      cart: cartItems,
      total: total.toFixed(2),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private (Buyer)
export const addToCart = async (req, res, next) => {
  try {
    const { product_id, quantity } = req.body;

    if (!product_id || !quantity || quantity <= 0) {
      return res
        .status(400)
        .json({ message: "Please provide product_id and valid quantity" });
    }

    // Check if product exists and is available
    const productResult = await pool.query(
      "SELECT id, quantity, price, is_active FROM products WHERE id = $1",
      [product_id]
    );

    if (productResult.rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    const product = productResult.rows[0];

    if (!product.is_active) {
      return res.status(400).json({ message: "Product is not available" });
    }

    if (product.quantity < quantity) {
      return res.status(400).json({ message: "Insufficient stock available" });
    }

    // Check if item already in cart
    const existingItem = await pool.query(
      "SELECT id, quantity FROM cart_items WHERE buyer_id = $1 AND product_id = $2",
      [req.user.id, product_id]
    );

    if (existingItem.rows.length > 0) {
      // Update quantity
      const newQuantity = existingItem.rows[0].quantity + quantity;
      if (newQuantity > product.quantity) {
        return res
          .status(400)
          .json({ message: "Insufficient stock available" });
      }

      await pool.query("UPDATE cart_items SET quantity = $1 WHERE id = $2", [
        newQuantity,
        existingItem.rows[0].id,
      ]);

      return res.json({
        success: true,
        message: "Cart updated successfully",
      });
    }

    // Add new item
    await pool.query(
      "INSERT INTO cart_items (buyer_id, product_id, quantity) VALUES ($1, $2, $3)",
      [req.user.id, product_id, quantity]
    );

    res.status(201).json({
      success: true,
      message: "Item added to cart successfully",
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/:id
// @access  Private (Buyer)
export const updateCartItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity <= 0) {
      return res
        .status(400)
        .json({ message: "Please provide a valid quantity" });
    }

    // Get cart item with product info
    const cartItemResult = await pool.query(
      `SELECT ci.*, p.quantity as available_quantity 
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.id = $1 AND ci.buyer_id = $2`,
      [id, req.user.id]
    );

    if (cartItemResult.rows.length === 0) {
      return res.status(404).json({ message: "Cart item not found" });
    }

    if (quantity > cartItemResult.rows[0].available_quantity) {
      return res.status(400).json({ message: "Insufficient stock available" });
    }

    await pool.query("UPDATE cart_items SET quantity = $1 WHERE id = $2", [
      quantity,
      id,
    ]);

    res.json({
      success: true,
      message: "Cart item updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:id
// @access  Private (Buyer)
export const removeFromCart = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM cart_items WHERE id = $1 AND buyer_id = $2 RETURNING id",
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Cart item not found" });
    }

    res.json({
      success: true,
      message: "Item removed from cart successfully",
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private (Buyer)
export const clearCart = async (req, res, next) => {
  try {
    await pool.query("DELETE FROM cart_items WHERE buyer_id = $1", [
      req.user.id,
    ]);

    res.json({
      success: true,
      message: "Cart cleared successfully",
    });
  } catch (error) {
    next(error);
  }
};



