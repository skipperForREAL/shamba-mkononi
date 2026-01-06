import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-earth-800 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4 flex items-center">
              <span className="mr-2">🌾</span>
              Shamba Mkononi
            </h3>
            <p className="text-earth-200">
              Connecting farmers directly with buyers. Fresh produce, fair
              prices.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-earth-200">
              <li>
                <Link to="/marketplace" className="hover:text-white transition">
                  Marketplace
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition">
                  Become a Seller
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-earth-200">
              <li>
                <a href="#" className="hover:text-white transition">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Contact Us
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Connect</h4>
            <ul className="space-y-2 text-earth-200">
              <li>
                <a href="#" className="hover:text-white transition">
                  About Us
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Terms & Conditions
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-earth-700 mt-8 pt-8 text-center text-earth-200">
          <p>
            &copy; {new Date().getFullYear()} Shamba Mkononi. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;



