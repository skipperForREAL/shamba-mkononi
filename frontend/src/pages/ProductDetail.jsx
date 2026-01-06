import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { FiStar, FiMapPin, FiShoppingCart, FiArrowLeft } from "react-icons/fi";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    fetchProduct();
    fetchReviews();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await axios.get(`/api/products/${id}`);
      setProduct(response.data.product);
    } catch (error) {
      console.error("Error fetching product:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`/api/reviews/product/${id}`);
      setReviews(response.data.reviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated || user.role !== "buyer") {
      navigate("/login");
      return;
    }

    setAddingToCart(true);
    try {
      await axios.post("/api/cart", {
        product_id: id,
        quantity: quantity,
      });
      alert("Product added to cart successfully!");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to add to cart");
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <p className="text-center text-gray-600">Product not found</p>
      </div>
    );
  }

  const imageUrl =
    product.image_urls && product.image_urls.length > 0
      ? product.image_urls[0]
      : "/placeholder-product.jpg";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 text-gray-600 hover:text-gray-800 flex items-center"
      >
        <FiArrowLeft className="mr-2" />
        Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        {/* Product Images */}
        <div>
          <div className="bg-gray-200 rounded-lg overflow-hidden mb-4">
            <img
              src={imageUrl}
              alt={product.name}
              className="w-full h-96 object-cover"
              onError={(e) => {
                e.target.src =
                  "https://via.placeholder.com/600x400?text=No+Image";
              }}
            />
          </div>
          {product.image_urls && product.image_urls.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.image_urls.slice(0, 4).map((url, index) => (
                <img
                  key={index}
                  src={url}
                  alt={`${product.name} ${index + 1}`}
                  className="w-full h-24 object-cover rounded cursor-pointer hover:opacity-75"
                />
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            {product.name}
          </h1>

          <div className="flex items-center mb-4">
            {product.average_rating > 0 && (
              <div className="flex items-center mr-4">
                <FiStar className="text-yellow-400 fill-current mr-1" />
                <span className="font-semibold">
                  {parseFloat(product.average_rating).toFixed(1)}
                </span>
                <span className="text-gray-600 ml-1">
                  ({product.review_count} reviews)
                </span>
              </div>
            )}
            <span className="text-gray-600 flex items-center">
              <FiMapPin className="mr-1" />
              {product.location || product.seller_location || "N/A"}
            </span>
          </div>

          <div className="mb-6">
            <span className="text-4xl font-bold text-primary-600">
              TZS {parseFloat(product.price).toLocaleString()}
            </span>
            <span className="text-gray-600 ml-2">/{product.unit || "kg"}</span>
          </div>

          <div className="mb-6">
            <p className="text-gray-700 leading-relaxed">
              {product.description}
            </p>
          </div>

          <div className="mb-6">
            <p className="text-sm text-gray-600 mb-2">
              <strong>Seller:</strong> {product.seller_name}
            </p>
            <p className="text-sm text-gray-600 mb-2">
              <strong>Category:</strong>{" "}
              {product.category_name || "Uncategorized"}
            </p>
            <p className="text-sm text-gray-600 mb-2">
              <strong>Available:</strong> {product.quantity}{" "}
              {product.unit || "kg"}
            </p>
            {product.quantity <= (product.low_stock_threshold || 10) &&
              product.quantity > 0 && (
                <p className="text-sm text-orange-600 font-medium">
                  Low Stock!
                </p>
              )}
            {product.quantity === 0 && (
              <p className="text-sm text-red-600 font-medium">Out of Stock</p>
            )}
          </div>

          {product.quantity > 0 && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantity
              </label>
              <div className="flex items-center space-x-4">
                <input
                  type="number"
                  min="1"
                  max={product.quantity}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(
                      Math.max(
                        1,
                        Math.min(
                          product.quantity,
                          parseInt(e.target.value) || 1
                        )
                      )
                    )
                  }
                  className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
                <button
                  onClick={handleAddToCart}
                  disabled={
                    addingToCart || !isAuthenticated || user?.role !== "buyer"
                  }
                  className="flex-1 bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  <FiShoppingCart className="mr-2" />
                  {addingToCart ? "Adding..." : "Add to Cart"}
                </button>
              </div>
              {(!isAuthenticated || user?.role !== "buyer") && (
                <p className="text-sm text-gray-600 mt-2">
                  Please login as a buyer to add items to cart
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Reviews</h2>
        {reviews.length === 0 ? (
          <p className="text-gray-600">
            No reviews yet. Be the first to review!
          </p>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="bg-white p-6 rounded-lg shadow-md"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                      <span className="text-primary-600 font-semibold">
                        {review.reviewer_name?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold">{review.reviewer_name}</p>
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <FiStar
                            key={i}
                            className={`${
                              i < review.product_rating
                                ? "text-yellow-400 fill-current"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <span className="text-sm text-gray-500">
                    {new Date(review.created_at).toLocaleDateString()}
                  </span>
                </div>
                {review.product_review && (
                  <p className="text-gray-700 mt-2">{review.product_review}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;



