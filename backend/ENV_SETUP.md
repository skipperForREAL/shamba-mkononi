# Environment Variables Setup

## Quick Fix for Database Connection Error

If you're getting the error: `SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string`

This means your `.env` file is missing or `DB_PASSWORD` is not set.

## Steps to Fix:

1. **Create a `.env` file** in the `backend/` directory (same folder as `server.js`)

2. **Add the following content** to the `.env` file:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=shamba_mkononi
DB_USER=postgres
DB_PASSWORD=your_postgres_password_here

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_in_production_min_32_chars
JWT_EXPIRE=7d

# File Upload
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880
```

3. **Replace `your_postgres_password_here`** with your actual PostgreSQL password

4. **Replace `your_super_secret_jwt_key_change_in_production_min_32_chars`** with a long random string (at least 32 characters)

## Common Issues:

- **No password set**: If your PostgreSQL doesn't have a password, set `DB_PASSWORD=` (empty string, but this is not recommended)
- **Password with special characters**: Make sure to wrap it in quotes if it contains special characters: `DB_PASSWORD="my@pass#word"`
- **File location**: The `.env` file MUST be in the `backend/` directory, not the root directory

## Verify:

After creating the `.env` file, restart your backend server. You should see:

```
Connected to PostgreSQL database
```

If you still get errors, check:

1. PostgreSQL is running
2. Database `shamba_mkononi` exists
3. User `postgres` has access to the database
4. Password is correct
