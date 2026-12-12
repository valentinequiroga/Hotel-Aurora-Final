import mysql from "mysql2/promise";
import "dotenv/config";               // lee el .env y carga sus datos en process.env

const db = mysql.createPool({         // pool: un grupo de conexiones listas para usar
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  dateStrings: true,                  // devuelve las fechas como texto "2026-12-15", igual que el front
});

export default db;                    // lo exportamos para usarlo en cualquier archivo