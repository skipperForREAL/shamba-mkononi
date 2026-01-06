# Quick Setup Guide

## Step-by-Step Setup Instructions

### 1. Database Setup

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE shamba_mkononi;

# Exit psql
\q

# Run schema
psql -U postgres -d shamba_mkononi -f database/schema.sql

# (Optional) Run seed data
psql -U postgres -d shamba_mkononi -f database/seed.sql
```

### 2. Backend Setup

```bash
cd backend
npm install

# Create .env file (copy from .env.example and update values)
# Make sure to set your PostgreSQL password

# Create uploads directory
mkdir uploads

# Start backend (development mode)
npm run dev
```

Backend should now be running on `http://localhost:5000`

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install

# Start frontend (development mode)
npm run dev
```

Frontend should now be running on `http://localhost:3000`

### 4. Access the Application

- Open your browser and go to `http://localhost:3000`
- You should see the landing page
- Click "Sign Up" to create a new account, or use the test accounts from seed data

## Troubleshooting

### Database Connection Issues

- Make sure PostgreSQL is running
- Check that DB_HOST, DB_PORT, DB_NAME, DB_USER, and DB_PASSWORD in `.env` are correct
- Verify database exists: `psql -U postgres -l`

### Port Already in Use

- Backend: Change `PORT` in `.env` file
- Frontend: Update `vite.config.js` server port

### CORS Issues

- Make sure backend is running before frontend
- Check that backend CORS is configured correctly in `server.js`

### Image Upload Issues

- Make sure `backend/uploads` directory exists and has write permissions
- Check `UPLOAD_PATH` in `.env`

## Next Steps

1. Create your admin account (or use seed data)
2. Approve seller accounts from admin dashboard
3. Add products as a seller
4. Browse and purchase as a buyer

## Production Deployment Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Change `JWT_SECRET` to a strong random string
- [ ] Update database credentials
- [ ] Set up SSL/HTTPS
- [ ] Configure proper CORS origins
- [ ] Set up file storage (consider cloud storage for uploads)
- [ ] Use environment variables for all secrets
- [ ] Set up database backups
- [ ] Configure logging and monitoring
- [ ] Use a process manager (PM2) for Node.js
- [ ] Build frontend: `cd frontend && npm run build`
- [ ] Serve frontend build with a web server or integrate with Express
