import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

// Validate required environment variables
if (!process.env.DB_PASSWORD) {
  console.error("ERROR: DB_PASSWORD is not set in .env file");
  console.error(
    "Please create a .env file in the backend directory with your database password."
  );
  process.exit(1);
}

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || "shamba_mkononi",
  user: process.env.DB_USER || "postgres",
  password: String(process.env.DB_PASSWORD), // Ensure it's a string
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Test connection
pool.on("connect", () => {
  console.log("Connected to PostgreSQL database");
});

pool.on("error", (err) => {
  console.error("Unexpected error on idle client", err);
  process.exit(-1);
});

export default pool;
