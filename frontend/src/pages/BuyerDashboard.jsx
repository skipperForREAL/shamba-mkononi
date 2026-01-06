import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import ProfileImageUploader from "../components/ProfileImageUploader";
import {
  FiShoppingCart,
  FiPackage,
  FiStar,
  FiTrash2,
  FiPlus,
  FiMinus,
} from "react-icons/fi";

const BuyerDashboard = () => {
  const [activeTab, setActiveTab] = useState("cart");
  const [cart, setCart] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkoutData, setCheckoutData] = useState({
    delivery_address: "",
    delivery_notes: "",
  });
  const [checkingOut, setCheckingOut] = useState(false);

  useEffect(() => {
    if (activeTab === "cart") {
      fetchCart();
    } else if (activeTab === "orders") {
      fetchOrders();
    }
  }, [activeTab]);

  const fetchCart = async () => {
    try {
      const response = await axios.get("/api/cart");
      setCart(response.data.cart);
      setCartTotal(parseFloat(response.data.total));
    } catch (error) {
      console.error("Error fetching cart:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await axios.get("/api/orders");
      setOrders(response.data.orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateCartItem = async (id, quantity) => {
    try {
      await axios.put(`/api/cart/${id}`, { quantity });
      fetchCart();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update cart");
    }
  };

  const removeFromCart = async (id) => {
    if (window.confirm("Remove this item from cart?")) {
      try {
        await axios.delete(`/api/cart/${id}`);
        fetchCart();
      } catch (error) {
        alert(error.response?.data?.message || "Failed to remove item");
      }
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!checkoutData.delivery_address) {
      alert("Please enter delivery address");
      return;
    }

    setCheckingOut(true);
    try {
      await axios.post("/api/orders", checkoutData);
      alert("Order placed successfully!");
      setCheckoutData({ delivery_address: "", delivery_notes: "" });
      fetchCart();
      setActiveTab("orders");
      fetchOrders();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to place order");
    } finally {
      setCheckingOut(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "processing":
        return "bg-yellow-100 text-yellow-800";
      case "shipped":
        return "bg-blue-100 text-blue-800";
      case "delivered":
        return "bg-green-100 text-green-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Buyer Dashboard</h1>
        <ProfileImageUploader />
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab("cart")}
            className={`${
              activeTab === "cart"
                ? "border-primary-500 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
          >
            <FiShoppingCart className="mr-2" />
            Shopping Cart ({cart.length})
          </button>
          <button
            onClick={() => setActiveTab("orders")}
            className={`${
              activeTab === "orders"
                ? "border-primary-500 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
          >
            <FiPackage className="mr-2" />
            My Orders
          </button>
        </nav>
      </div>

      {/* Cart Tab */}
      {activeTab === "cart" && (
        <div>
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : cart.length === 0 ? (
            <div className="text-center py-20">
              <FiShoppingCart className="mx-auto text-6xl text-gray-400 mb-4" />
              <p className="text-gray-600 text-lg mb-4">Your cart is empty</p>
              <Link
                to="/marketplace"
                className="text-primary-600 hover:text-primary-700 font-semibold"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <div className="space-y-4">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white p-6 rounded-lg shadow-md flex items-center"
                    >
                      <img
                        src={item.image_urls?.[0] || "/placeholder-product.jpg"}
                        alt={item.name}
                        className="w-24 h-24 object-cover rounded mr-4"
                        onError={(e) => {
                          e.target.src =
                            "https://via.placeholder.com/100?text=No+Image";
                        }}
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{item.name}</h3>
                        <p className="text-gray-600 text-sm">
                          Seller: {item.seller_name}
                        </p>
                        <p className="text-primary-600 font-bold">
                          TZS {parseFloat(item.price).toLocaleString()}/
                          {item.unit}
                        </p>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center border rounded">
                          <button
                            onClick={() =>
                              updateCartItem(item.id, item.quantity - 1)
                            }
                            className="p-2 hover:bg-gray-100"
                            disabled={item.quantity <= 1}
                          >
                            <FiMinus />
                          </button>
                          <span className="px-4 py-2">{item.quantity}</span>
                          <button
                            onClick={() =>
                              updateCartItem(item.id, item.quantity + 1)
                            }
                            className="p-2 hover:bg-gray-100"
                            disabled={item.quantity >= item.available_quantity}
                          >
                            <FiPlus />
                          </button>
                        </div>
                        <p className="font-semibold w-24 text-right">
                          TZS{" "}
                          {(
                            item.subtotal ||
                            parseFloat(item.price) * item.quantity
                          ).toLocaleString()}
                        </p>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-red-600 hover:text-red-700 p-2"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-1">
                <div className="bg-white p-6 rounded-lg shadow-md sticky top-24">
                  <h2 className="text-xl font-bold mb-4">Checkout</h2>
                  <form onSubmit={handleCheckout} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Delivery Address *
                      </label>
                      <textarea
                        required
                        value={checkoutData.delivery_address}
                        onChange={(e) =>
                          setCheckoutData({
                            ...checkoutData,
                            delivery_address: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                        rows="3"
                        placeholder="Enter your delivery address"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Delivery Notes (Optional)
                      </label>
                      <textarea
                        value={checkoutData.delivery_notes}
                        onChange={(e) =>
                          setCheckoutData({
                            ...checkoutData,
                            delivery_notes: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                        rows="2"
                        placeholder="Any special instructions?"
                      />
                    </div>
                    <div className="border-t pt-4">
                      <div className="flex justify-between mb-4">
                        <span className="font-semibold">Total:</span>
                        <span className="text-2xl font-bold text-primary-600">
                          TZS {cartTotal.toLocaleString()}
                        </span>
                      </div>
                      <button
                        type="submit"
                        disabled={checkingOut}
                        className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition disabled:bg-gray-400"
                      >
                        {checkingOut ? "Processing..." : "Place Order"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === "orders" && (
        <div>
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-20">
              <FiPackage className="mx-auto text-6xl text-gray-400 mb-4" />
              <p className="text-gray-600 text-lg">No orders yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white p-6 rounded-lg shadow-md"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="font-semibold text-lg">
                        Order #{order.id.slice(0, 8)}
                      </p>
                      <p className="text-sm text-gray-600">
                        Seller: {order.seller_name}
                      </p>
                      <p className="text-sm text-gray-600">
                        Date: {new Date(order.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {order.status.charAt(0).toUpperCase() +
                          order.status.slice(1)}
                      </span>
                      <p className="text-lg font-bold text-primary-600 mt-2">
                        TZS {parseFloat(order.total_amount).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="border-t pt-4">
                    <p className="text-sm text-gray-600 mb-2">
                      <strong>Delivery Address:</strong>{" "}
                      {order.delivery_address}
                    </p>
                    {order.items && order.items.length > 0 && (
                      <div className="mt-4">
                        <p className="font-semibold mb-2">Items:</p>
                        <ul className="space-y-2">
                          {order.items.map((item) => (
                            <li
                              key={item.id}
                              className="flex justify-between text-sm"
                            >
                              <span>
                                {item.product_name} x {item.quantity}
                              </span>
                              <span>
                                TZS {parseFloat(item.subtotal).toLocaleString()}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {order.status === "delivered" && (
                      <Link
                        to={`/product/${order.items?.[0]?.product_id}`}
                        className="mt-4 inline-flex items-center text-primary-600 hover:text-primary-700"
                      >
                        <FiStar className="mr-1" />
                        Leave a Review
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default BuyerDashboard;



