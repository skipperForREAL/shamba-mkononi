# Shamba Mkononi - Agricultural Marketplace

A complete full-stack web application connecting farmers/producers directly with buyers. Built with React, Node.js, Express, and PostgreSQL.

## Features

- **User Management**: Registration, login, and role-based access (Admin, Seller, Buyer)
- **Product Catalog**: Browse, search, and filter agricultural products
- **Shopping Cart**: Add products, manage quantities, and checkout
- **Order Management**: Track orders from processing to delivery
- **Reviews & Ratings**: Rate products and sellers after delivery
- **Admin Dashboard**: Manage users, approve sellers, view statistics
- **Seller Dashboard**: Manage products, track orders, update inventory
- **Buyer Dashboard**: Manage cart, view order history

## Tech Stack

### Frontend

- React 18 with Vite
- React Router for navigation
- Tailwind CSS for styling
- Axios for API calls
- React Icons

### Backend

- Node.js with Express
- PostgreSQL database
- JWT authentication
- bcrypt for password hashing
- Multer for file uploads

## Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd Pembejeo
```

### 2. Set up the database

1. Create a PostgreSQL database:

```sql
CREATE DATABASE shamba_mkononi;
```

2. Run the schema:

```bash
psql -U postgres -d shamba_mkononi -f database/schema.sql
```

3. (Optional) Seed initial data:

```bash
psql -U postgres -d shamba_mkononi -f database/seed.sql
```

### 3. Set up the backend

1. Navigate to the backend directory:

```bash
cd backend
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the `backend` directory:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=shamba_mkononi
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d

UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880
```

4. Create the uploads directory:

```bash
mkdir uploads
```

5. Start the backend server:

```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### 4. Set up the frontend

1. Open a new terminal and navigate to the frontend directory:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Default Accounts

After running the seed script, you can use these test accounts:

**Admin:**

- Email: admin@shambamkononi.com
- Password: admin123

**Seller:**

- Email: seller1@example.com
- Password: seller123

**Buyer:**

- Email: buyer1@example.com
- Password: buyer123

**Note:** In production, these passwords should be changed immediately. The seed script uses placeholder password hashes - in a real application, passwords are hashed using bcrypt during registration.

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Products

- `GET /api/products` - Get all products (with filters)
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (Seller/Admin)
- `PUT /api/products/:id` - Update product (Seller/Admin)
- `DELETE /api/products/:id` - Delete product (Seller/Admin)
- `GET /api/products/categories` - Get all categories

### Cart

- `GET /api/cart` - Get user's cart (Buyer)
- `POST /api/cart` - Add item to cart (Buyer)
- `PUT /api/cart/:id` - Update cart item (Buyer)
- `DELETE /api/cart/:id` - Remove item from cart (Buyer)
- `DELETE /api/cart` - Clear cart (Buyer)

### Orders

- `POST /api/orders` - Create order from cart (Buyer)
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:id` - Get single order
- `PUT /api/orders/:id/status` - Update order status (Seller/Admin)

### Reviews

- `POST /api/reviews` - Create review (Buyer)
- `GET /api/reviews/product/:productId` - Get product reviews
- `GET /api/reviews/seller/:sellerId` - Get seller reviews

### Admin

- `GET /api/admin/stats` - Get dashboard statistics (Admin)
- `GET /api/admin/users` - Get all users (Admin)
- `PUT /api/admin/sellers/:id` - Update seller status (Admin)
- `PUT /api/admin/products/:id/feature` - Feature/unfeature product (Admin)

## Project Structure

```
Pembejeo/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── productController.js
│   │   ├── cartController.js
│   │   ├── orderController.js
│   │   ├── reviewController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── upload.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── cartRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── reviewRoutes.js
│   │   └── adminRoutes.js
│   ├── utils/
│   │   └── generateToken.js
│   ├── uploads/
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── ProductCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Marketplace.jsx
│   │   │   ├── ProductDetail.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── BuyerDashboard.jsx
│   │   │   ├── SellerDashboard.jsx
│   │   │   └── AdminDashboard.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── database/
│   ├── schema.sql
│   └── seed.sql
└── README.md
```

## Development

### Backend Development

- The backend uses Express with ES6 modules
- Run `npm run dev` for development with nodemon
- API routes are organized by feature
- Middleware handles authentication and authorization

### Frontend Development

- The frontend uses Vite for fast development
- Tailwind CSS for styling with custom color palette
- React Router for client-side routing
- Context API for state management

## Production Deployment

1. Set `NODE_ENV=production` in backend `.env`
2. Update `JWT_SECRET` to a strong random string
3. Update database credentials
4. Build the frontend: `cd frontend && npm run build`
5. Serve the frontend build folder using a static file server or integrate with the Express server
6. Use a process manager like PM2 for the backend
7. Set up SSL/HTTPS
8. Configure CORS properly for production domain

## Security Considerations

- Passwords are hashed using bcrypt
- JWT tokens for authentication
- Role-based access control
- Input validation on backend
- SQL injection prevention using parameterized queries
- File upload restrictions (type and size)

## License

This project is for educational purposes.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues and questions, please open an issue on the repository.
