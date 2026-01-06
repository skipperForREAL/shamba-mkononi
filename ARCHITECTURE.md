# Architecture Overview

## System Architecture

Shamba Mkononi follows a **client-server architecture** with a clear separation between frontend and backend.

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   React     │ ◄────► │   Express   │ ◄────► │ PostgreSQL  │
│  Frontend   │  HTTP  │   Backend    │  SQL   │  Database   │
└─────────────┘         └─────────────┘         └─────────────┘
```

## Backend Architecture

### MVC Pattern

The backend follows a **Model-View-Controller** pattern:

- **Models**: Database schema and queries (PostgreSQL)
- **Views**: JSON API responses
- **Controllers**: Business logic in `controllers/` directory
- **Routes**: API endpoints in `routes/` directory
- **Middleware**: Authentication, error handling, file uploads

### Key Design Decisions

1. **ES6 Modules**: Using `import/export` instead of CommonJS for modern JavaScript
2. **UUID Primary Keys**: All tables use UUIDs for better security and distributed systems support
3. **JWT Authentication**: Stateless authentication using JSON Web Tokens
4. **Role-Based Access Control**: Three roles (Admin, Seller, Buyer) with middleware protection
5. **Transaction Support**: Order creation uses database transactions for data integrity
6. **File Upload**: Multer middleware for handling product images

### Database Design

**Normalization**:

- Users table stores all user information
- Products reference users (sellers) via foreign key
- Orders link buyers and sellers with order_items for line items
- Reviews reference orders to ensure only delivered orders can be reviewed

**Indexes**:

- Created on frequently queried columns (email, seller_id, product_id, etc.)
- Improves query performance

**Constraints**:

- Foreign key constraints ensure referential integrity
- Check constraints validate data (e.g., price >= 0, rating 1-5)
- Unique constraints prevent duplicates (e.g., email, cart items)

## Frontend Architecture

### Component Structure

```
src/
├── components/     # Reusable UI components
├── pages/          # Page-level components
├── context/        # React Context for global state (Auth)
└── App.jsx         # Main app with routing
```

### State Management

- **React Context API**: For authentication state (user, token)
- **Local State**: Component-level state with `useState` for forms, filters, etc.
- **Axios**: HTTP client with interceptors for authentication

### Routing

- **React Router v6**: Client-side routing
- **Protected Routes**: Custom `ProtectedRoute` component checks authentication and role
- **Public Routes**: Landing, marketplace, product details, login, register

### Styling

- **Tailwind CSS**: Utility-first CSS framework
- **Custom Color Palette**:
  - Primary (green): `#22c55e` - represents agriculture/nature
  - Earth tones: Brown shades for organic feel
- **Responsive Design**: Mobile-first approach with breakpoints

## API Design

### RESTful Principles

- **GET**: Retrieve resources (products, orders, reviews)
- **POST**: Create resources (register, login, create product, add to cart)
- **PUT**: Update resources (update product, update order status)
- **DELETE**: Remove resources (delete product, remove from cart)

### Response Format

```json
{
  "success": true,
  "message": "Optional message",
  "data": { ... }
}
```

### Error Handling

- Consistent error format across all endpoints
- HTTP status codes:
  - `200`: Success
  - `201`: Created
  - `400`: Bad Request (validation errors)
  - `401`: Unauthorized (authentication required)
  - `403`: Forbidden (insufficient permissions)
  - `404`: Not Found
  - `500`: Internal Server Error

## Security Considerations

### Authentication & Authorization

1. **Password Hashing**: bcrypt with salt rounds (10)
2. **JWT Tokens**: Signed tokens with expiration (7 days default)
3. **Protected Routes**: Middleware checks token and user role
4. **Seller Approval**: New sellers require admin approval before selling

### Data Validation

1. **Input Validation**: Express-validator (can be added) or manual checks
2. **SQL Injection Prevention**: Parameterized queries (pg library)
3. **File Upload Security**:
   - File type validation (images only)
   - File size limits (5MB default)
   - Secure filename generation

### CORS

- Configured to allow frontend origin
- Should be restricted to specific domains in production

## Key Features Implementation

### Shopping Cart

- **Database-backed**: Cart items stored in `cart_items` table
- **User-specific**: Each buyer has their own cart
- **Real-time Updates**: Quantity changes update database immediately
- **Stock Validation**: Checks available quantity before adding/updating

### Order Management

- **Multi-seller Orders**: One cart can create multiple orders (one per seller)
- **Transaction Safety**: Uses database transactions to ensure atomicity
- **Status Workflow**: Processing → Shipped → Delivered
- **Inventory Update**: Product quantities automatically decremented on order creation

### Reviews & Ratings

- **Order-based**: Reviews can only be created for delivered orders
- **Dual Ratings**: Separate ratings for products and sellers
- **One Review per Order**: Unique constraint prevents duplicate reviews
- **Average Calculation**: Database aggregates ratings for display

### Admin Dashboard

- **Statistics**: Real-time counts and revenue calculations
- **Seller Management**: Approve/reject seller applications
- **Product Management**: Feature/unfeature products
- **Order Monitoring**: View all orders across the platform

## Scalability Considerations

### Current Limitations

1. **File Storage**: Local file system (should use cloud storage in production)
2. **Single Server**: No load balancing or clustering
3. **Database**: Single PostgreSQL instance (consider read replicas for scale)
4. **Image Processing**: No image optimization/resizing

### Future Improvements

1. **Caching**: Redis for frequently accessed data
2. **CDN**: For static assets and product images
3. **Message Queue**: For async tasks (email notifications, etc.)
4. **Microservices**: Split into smaller services if needed
5. **Search**: Elasticsearch for advanced product search
6. **Real-time**: WebSockets for order status updates

## Development Workflow

### Backend Development

1. Create database schema
2. Set up environment variables
3. Install dependencies: `npm install`
4. Run migrations (schema.sql)
5. Start dev server: `npm run dev` (uses nodemon for auto-reload)

### Frontend Development

1. Install dependencies: `npm install`
2. Start dev server: `npm run dev` (Vite HMR for fast reload)
3. Proxy configured to backend API

### Testing Strategy

- **Unit Tests**: Test individual functions/controllers
- **Integration Tests**: Test API endpoints
- **E2E Tests**: Test user workflows (can use Cypress/Playwright)

## Deployment Architecture

### Recommended Setup

```
┌─────────────┐
│   Nginx     │  (Reverse Proxy, SSL Termination)
└──────┬──────┘
       │
┌──────▼──────┐
│   Express   │  (Node.js Backend)
└──────┬──────┘
       │
┌──────▼──────┐
│ PostgreSQL │  (Database)
└─────────────┘

Frontend: Static files served by Nginx or CDN
```

### Environment Variables

All sensitive configuration should be in environment variables:

- Database credentials
- JWT secret
- API keys
- File storage configuration

## Code Organization Principles

1. **Separation of Concerns**: Clear boundaries between routes, controllers, middleware
2. **DRY (Don't Repeat Yourself)**: Reusable middleware and utilities
3. **Single Responsibility**: Each controller handles one resource type
4. **Error Handling**: Centralized error handling middleware
5. **Consistent Naming**: camelCase for JavaScript, snake_case for database
