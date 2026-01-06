import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FiShoppingCart, FiUser, FiLogOut, FiMenu, FiX } from "react-icons/fi";
import { useState } from "react";

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const getDashboardLink = () => {
    if (!user) return null;
    if (user.role === "admin") return "/dashboard/admin";
    if (user.role === "seller") return "/dashboard/seller";
    if (user.role === "buyer") return "/dashboard/buyer";
    return null;
  };

  const renderAvatar = () => {
    if (user?.profile_image_url) {
      return (
        <img
          src={user.profile_image_url}
          alt={user.full_name}
          className="w-8 h-8 rounded-full object-cover border border-gray-200"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "https://via.placeholder.com/32?text=U";
          }}
        />
      );
    }

    const initials =
      user?.full_name
        ?.split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase() || "";

    return (
      <div className="w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center text-xs font-semibold">
        {initials || <FiUser />}
      </div>
    );
  };

  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <span className="text-2xl">🌾</span>
            <span className="text-xl font-bold text-primary-700">
              Shamba Mkononi
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            <Link
              to="/marketplace"
              className="text-gray-700 hover:text-primary-600 transition"
            >
              Marketplace
            </Link>
            {isAuthenticated ? (
              <>
                {user.role === "buyer" && (
                  <Link
                    to="/dashboard/buyer"
                    className="text-gray-700 hover:text-primary-600 transition"
                  >
                    <FiShoppingCart className="inline mr-1" />
                    Cart
                  </Link>
                )}
                <Link
                  to={getDashboardLink()}
                  className="text-gray-700 hover:text-primary-600 transition"
                >
                  <div className="flex items-center space-x-2">
                    {renderAvatar()}
                    <span>Dashboard</span>
                  </div>
                </Link>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">
                    {user.full_name}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="text-gray-700 hover:text-red-600 transition flex items-center"
                  >
                    <FiLogOut className="mr-1" />
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-primary-600 transition"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-gray-700"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 space-y-3">
            <Link
              to="/marketplace"
              className="block text-gray-700 hover:text-primary-600 transition"
              onClick={() => setMobileMenuOpen(false)}
            >
              Marketplace
            </Link>
            {isAuthenticated ? (
              <>
                {user.role === "buyer" && (
                  <Link
                    to="/dashboard/buyer"
                    className="block text-gray-700 hover:text-primary-600 transition"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Cart
                  </Link>
                )}
                <Link
                  to={getDashboardLink()}
                  className="block text-gray-700 hover:text-primary-600 transition"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <div className="pt-2 border-t">
                  <p className="text-sm text-gray-600 mb-2">{user.full_name}</p>
                  <button
                    onClick={() => {
                      handleLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="text-gray-700 hover:text-red-600 transition"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="block text-gray-700 hover:text-primary-600 transition"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="block bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition text-center"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;


