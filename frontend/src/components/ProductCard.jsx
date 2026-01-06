import { Link } from "react-router-dom";
import { FiStar, FiMapPin } from "react-icons/fi";

const ProductCard = ({ product }) => {
  // Get the first image URL, ensuring it's properly formatted
  const getImageUrl = () => {
    if (product.image_urls && product.image_urls.length > 0) {
      const url = product.image_urls[0];
      // If URL doesn't start with http, assume it's a relative path
      if (url.startsWith("http://") || url.startsWith("https://")) {
        return url;
      }
      // Ensure it starts with /uploads
      return url.startsWith("/") ? url : `/${url}`;
    }
    return "/placeholder-product.jpg";
  };

  const imageUrl = getImageUrl();

  return (
    <Link
      to={`/product/${product.id}`}
      className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 flex flex-col h-full"
    >
      <div className="relative h-48 bg-gray-200 flex-shrink-0">
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.src = "https://via.placeholder.com/300x200?text=No+Image";
          }}
        />
        {product.is_featured && (
          <span className="absolute top-2 right-2 bg-primary-500 text-white text-xs px-2 py-1 rounded">
            Featured
          </span>
        )}
      </div>
      <div className="p-4 flex-grow flex flex-col">
        <h3 className="font-semibold text-lg mb-2 text-gray-800 line-clamp-1">
          {product.name}
        </h3>
        {product.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2 flex-grow">
            {product.description}
          </p>
        )}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-baseline gap-1">
            <span className="text-primary-600 font-bold text-xl">
              TZS {parseFloat(product.price).toLocaleString()}
            </span>
            <span className="text-sm text-gray-500">
              /{product.unit || "kg"}
            </span>
          </div>
          {product.category_name && (
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
              {product.category_name}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between text-sm text-gray-600">
          <div className="flex items-center">
            <FiMapPin className="mr-1" />
            <span className="truncate">
              {product.location || product.seller_location || "N/A"}
            </span>
          </div>
          {product.average_rating > 0 && (
            <div className="flex items-center">
              <FiStar className="text-yellow-400 fill-current mr-1" />
              <span>{parseFloat(product.average_rating).toFixed(1)}</span>
            </div>
          )}
        </div>
        {product.quantity <= (product.low_stock_threshold || 10) &&
          product.quantity > 0 && (
            <div className="mt-2 text-xs text-orange-600 font-medium">
              Low Stock: {product.quantity} left
            </div>
          )}
        {product.quantity === 0 && (
          <div className="mt-2 text-xs text-red-600 font-medium">
            Out of Stock
          </div>
        )}
      </div>
    </Link>
  );
};

export default ProductCard;
