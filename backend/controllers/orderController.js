import pool from "../config/database.js";

// Helper function to calculate delivery cost
const calculateDeliveryCost = (buyerLocation, sellerLocation) => {
  // Simple calculation - in production, integrate with delivery API
  // For now, return a fixed cost or calculate based on distance
  if (buyerLocation === sellerLocation) {
    return 0; // Same location
  }
  return 5000; // Default delivery cost in TZS (Tanzanian Shillings)
};

// @desc    Create order from cart
// @route   POST /api/orders
// @access  Private (Buyer)
export const createOrder = async (req, res, next) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const { delivery_address, delivery_notes } = req.body;

    if (!delivery_address) {
      await client.query("ROLLBACK");
      return res.status(400).json({ message: "Delivery address is required" });
    }

    // Get cart items
    const cartResult = await client.query(
      `SELECT 
        ci.product_id,
        ci.quantity,
        p.seller_id,
        p.price,
        p.name,
        u.location as seller_location
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      JOIN users u ON p.seller_id = u.id
      WHERE ci.buyer_id = $1`,
      [req.user.id]
    );

    if (cartResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({ message: "Cart is empty" });
    }

    // Group by seller
    const ordersBySeller = {};
    for (const item of cartResult.rows) {
      const sellerId = item.seller_id;
      if (!ordersBySeller[sellerId]) {
        ordersBySeller[sellerId] = {
          seller_id: sellerId,
          seller_location: item.seller_location,
          items: [],
        };
      }
      ordersBySeller[sellerId].items.push(item);
    }

    // Create orders for each seller
    const createdOrders = [];

    for (const sellerId in ordersBySeller) {
      const orderData = ordersBySeller[sellerId];
      let totalAmount = 0;
      const orderItems = [];

      // Validate stock and calculate totals
      for (const item of orderData.items) {
        const productCheck = await client.query(
          "SELECT quantity, price FROM products WHERE id = $1 AND is_active = true",
          [item.product_id]
        );

        if (productCheck.rows.length === 0) {
          await client.query("ROLLBACK");
          return res
            .status(400)
            .json({ message: `Product ${item.name} is no longer available` });
        }

        if (productCheck.rows[0].quantity < item.quantity) {
          await client.query("ROLLBACK");
          return res
            .status(400)
            .json({ message: `Insufficient stock for ${item.name}` });
        }

        const subtotal = parseFloat(productCheck.rows[0].price) * item.quantity;
        totalAmount += subtotal;

        orderItems.push({
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: parseFloat(productCheck.rows[0].price),
          subtotal,
        });
      }

      // Calculate delivery cost
      const deliveryCost = calculateDeliveryCost(
        req.user.location,
        orderData.seller_location
      );
      totalAmount += deliveryCost;

      // Create order
      const orderResult = await client.query(
        `INSERT INTO orders (buyer_id, seller_id, total_amount, delivery_address, delivery_cost, delivery_notes, status)
         VALUES ($1, $2, $3, $4, $5, $6, 'processing')
         RETURNING *`,
        [
          req.user.id,
          sellerId,
          totalAmount,
          delivery_address,
          deliveryCost,
          delivery_notes || null,
        ]
      );

      const order = orderResult.rows[0];

      // Create order items and update product quantities
      for (const item of orderItems) {
        await client.query(
          `INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal)
           VALUES ($1, $2, $3, $4, $5)`,
          [
            order.id,
            item.product_id,
            item.quantity,
            item.unit_price,
            item.subtotal,
          ]
        );

        // Update product quantity
        await client.query(
          "UPDATE products SET quantity = quantity - $1 WHERE id = $2",
          [item.quantity, item.product_id]
        );
      }

      // Create delivery record
      await client.query(
        `INSERT INTO deliveries (order_id, delivery_status)
         VALUES ($1, 'pending')`,
        [order.id]
      );

      createdOrders.push(order);
    }

    // Clear cart
    await client.query("DELETE FROM cart_items WHERE buyer_id = $1", [
      req.user.id,
    ]);

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      orders: createdOrders,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    next(error);
  } finally {
    client.release();
  }
};

// @desc    Get user's orders
// @route   GET /api/orders
// @access  Private
export const getOrders = async (req, res, next) => {
  try {
    let query = "";
    let params = [req.user.id];

    if (req.user.role === "buyer") {
      query = `
        SELECT 
          o.*,
          u.full_name as seller_name,
          u.phone as seller_phone,
          d.delivery_status,
          d.tracking_number
        FROM orders o
        JOIN users u ON o.seller_id = u.id
        LEFT JOIN deliveries d ON o.id = d.order_id
        WHERE o.buyer_id = $1
        ORDER BY o.created_at DESC
      `;
    } else if (req.user.role === "seller") {
      query = `
        SELECT 
          o.*,
          u.full_name as buyer_name,
          u.phone as buyer_phone,
          d.delivery_status,
          d.tracking_number
        FROM orders o
        JOIN users u ON o.buyer_id = u.id
        LEFT JOIN deliveries d ON o.id = d.order_id
        WHERE o.seller_id = $1
        ORDER BY o.created_at DESC
      `;
    } else {
      // Admin - all orders
      query = `
        SELECT 
          o.*,
          buyer.full_name as buyer_name,
          seller.full_name as seller_name,
          d.delivery_status,
          d.tracking_number
        FROM orders o
        JOIN users buyer ON o.buyer_id = buyer.id
        JOIN users seller ON o.seller_id = seller.id
        LEFT JOIN deliveries d ON o.id = d.order_id
        ORDER BY o.created_at DESC
      `;
      params = [];
    }

    const result = await pool.query(query, params);

    // Get order items for each order
    const orders = await Promise.all(
      result.rows.map(async (order) => {
        const itemsResult = await pool.query(
          `SELECT 
            oi.*,
            p.name as product_name,
            p.image_urls
          FROM order_items oi
          JOIN products p ON oi.product_id = p.id
          WHERE oi.order_id = $1`,
          [order.id]
        );

        return {
          ...order,
          items: itemsResult.rows,
        };
      })
    );

    res.json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
export const getOrder = async (req, res, next) => {
  try {
    const { id } = req.params;

    let query = "";
    let params = [id];

    if (req.user.role === "buyer") {
      query = `
        SELECT 
          o.*,
          u.full_name as seller_name,
          u.phone as seller_phone,
          d.*
        FROM orders o
        JOIN users u ON o.seller_id = u.id
        LEFT JOIN deliveries d ON o.id = d.order_id
        WHERE o.id = $1 AND o.buyer_id = $2
      `;
      params.push(req.user.id);
    } else if (req.user.role === "seller") {
      query = `
        SELECT 
          o.*,
          u.full_name as buyer_name,
          u.phone as buyer_phone,
          d.*
        FROM orders o
        JOIN users u ON o.buyer_id = u.id
        LEFT JOIN deliveries d ON o.id = d.order_id
        WHERE o.id = $1 AND o.seller_id = $2
      `;
      params.push(req.user.id);
    } else {
      // Admin
      query = `
        SELECT 
          o.*,
          buyer.full_name as buyer_name,
          seller.full_name as seller_name,
          d.*
        FROM orders o
        JOIN users buyer ON o.buyer_id = buyer.id
        JOIN users seller ON o.seller_id = seller.id
        LEFT JOIN deliveries d ON o.id = d.order_id
        WHERE o.id = $1
      `;
    }

    const result = await pool.query(query, params);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    const order = result.rows[0];

    // Get order items
    const itemsResult = await pool.query(
      `SELECT 
        oi.*,
        p.name as product_name,
        p.image_urls
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = $1`,
      [id]
    );

    res.json({
      success: true,
      order: {
        ...order,
        items: itemsResult.rows,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private (Seller or Admin)
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["processing", "shipped", "delivered", "cancelled"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    // Check if order exists and user has permission
    const orderCheck = await pool.query(
      "SELECT seller_id FROM orders WHERE id = $1",
      [id]
    );

    if (orderCheck.rows.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (
      req.user.role !== "admin" &&
      orderCheck.rows[0].seller_id !== req.user.id
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this order" });
    }

    await pool.query("UPDATE orders SET status = $1 WHERE id = $2", [
      status,
      id,
    ]);

    // Update delivery status
    if (status === "shipped") {
      await pool.query(
        "UPDATE deliveries SET delivery_status = $1 WHERE order_id = $2",
        ["in_transit", id]
      );
    } else if (status === "delivered") {
      await pool.query(
        "UPDATE deliveries SET delivery_status = $1, actual_delivery_date = CURRENT_TIMESTAMP WHERE order_id = $2",
        ["delivered", id]
      );
    }

    res.json({
      success: true,
      message: "Order status updated successfully",
    });
  } catch (error) {
    next(error);
  }
};



