require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

// PostgreSQL Connection Setup
const pool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
});

// Test Database Connection
pool.connect()
    .then(() => console.log('Connected to PostgreSQL'))
    .catch(err => console.error('Database connection error:', err.message));

// Example route
app.get('/', (req, res) => {
    res.send('Hello from the backend!');
});

// API Test Route
app.get('/api', (req, res) => {
    res.json({ message: 'This is a test API route!' });
});

module.exports = { app, pool }; 
