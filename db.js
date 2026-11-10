import 'dotenv/config';
import sql from 'mssql';

const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_DATABASE,
    port: process.env.port || 1433,
    options: {
        encrypt: true, // Use encryption for secure connections (e.g., Azure SQL Database)
        trustServerCertificate: false, // Change to false in production
    },
};

// console.log("SQL SERVER:", config.server);
// console.log("SQL DATABASE:", config.database);

let pool;

export async function getConnection() {
    try {
        if (!pool)  {
            pool = await sql.connect(config);
            console.log('Connected to the Azure SQL Server database');
        } 
        
        return pool;
    } catch (err) {
            console.error('Database connection failed:', err);
            throw err;
     }
    }

    export {sql};