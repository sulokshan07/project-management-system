const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initDB() {
    try {
        console.log("Connecting to MySQL server to initialize database...");
        
        // Connect without database selected first
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            multipleStatements: true
        });

        const schema = fs.readFileSync(path.join(__dirname, '../schema.sql'), 'utf-8');

        console.log("Executing schema.sql...");
        await connection.query(schema);

        console.log("Database initialized successfully.");
        await connection.end();
        process.exit(0);
    } catch (err) {
        console.error("Failed to initialize database:");
        console.error(err);
        process.exit(1);
    }
}

initDB();
