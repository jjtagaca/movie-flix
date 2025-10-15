import express from 'express';
import sql from 'mssql';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Database configuration
const config = {
    server: process.env.DB_SERVER,
    database: process.env.DB_DATABASE,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

// Test database connection
sql.connect(config)
    .then(() => {
        console.log('✅ Database connected successfully!');
    })
    .catch(err => {
        console.error('❌ Database connection failed:', err.message);
    });

// Get all movies
app.get('/api/movies', async (req, res) => {
    try {
        const pool = await sql.connect(config);
        const result = await pool.request().query('SELECT * FROM Movies');
        res.json(result.recordset);
    } catch (err) {
        console.error('Database error:', err);
        res.status(500).json({ error: err.message });
    }
});

// Search movies
app.get('/api/movies/search', async (req, res) => {
    try {
        const { q } = req.query;
        const pool = await sql.connect(config);
        const result = await pool.request()
            .input('search', sql.NVarChar, `%${q}%`)
            .query(`
                SELECT * FROM Movies 
                WHERE title LIKE @search 
                OR overview LIKE @search 
                OR genre LIKE @search
            `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Database error:', err);
        res.status(500).json({ error: err.message });
    }
});

// Get movie by ID
app.get('/api/movies/:id', async (req, res) => {
    try {
        const pool = await sql.connect(config);
        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('SELECT * FROM Movies WHERE id = @id');
        res.json(result.recordset[0]);
    } catch (err) {
        console.error('Database error:', err);
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📡 API available at http://localhost:${PORT}/api/movies`);
});