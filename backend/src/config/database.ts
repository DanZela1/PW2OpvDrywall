import dotenv from 'dotenv';
import { Sequelize } from 'sequelize';
import mysql from 'mysql2/promise';

dotenv.config();

// En Heroku el complemento JawsDB entrega una sola variable con todo: mysql://usuario:clave@host:puerto/base
// Si existe (JAWSDB_URL o DATABASE_URL), se usa; si no, se leen las variables DB_* de .env.
const URL_BASE = process.env.JAWSDB_URL || process.env.DATABASE_URL;
const desdeUrl = URL_BASE ? new URL(URL_BASE) : null;

// Las credenciales salen de .env; si faltan se usan los valores por defecto de XAMPP
const {
  DB_HOST = desdeUrl?.hostname ?? '127.0.0.1',
  DB_PORT = desdeUrl?.port || '3306',
  DB_NAME = desdeUrl ? decodeURIComponent(desdeUrl.pathname.slice(1)) : 'opv_drywall',
  DB_USER = desdeUrl ? decodeURIComponent(desdeUrl.username) : 'root',
  DB_PASSWORD = desdeUrl ? decodeURIComponent(desdeUrl.password) : '',
} = process.env;

// Conexiones simultáneas. Los planes gratuitos de MySQL en la nube permiten pocas (JawsDB Kitefin: 10),
// por eso se puede bajar con DB_POOL_MAX.
const POOL_MAX = Number(process.env.DB_POOL_MAX) || 10;

export const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
  host: DB_HOST,
  port: Number(DB_PORT),
  dialect: 'mysql',
  logging: false,
  define: { underscored: true, charset: 'utf8mb4' },
  pool: { max: POOL_MAX, min: 0, acquire: 30000, idle: 10000 },
});

// Crea la base de datos si no existe, así nadie tiene que crearla a mano en phpMyAdmin.
// En la nube (JawsDB) la base ya viene creada y el usuario no tiene permiso para crear bases: se omite.
export async function crearBaseSiNoExiste(): Promise<void> {
  if (desdeUrl) return;
  const conn = await mysql.createConnection({
    host: DB_HOST,
    port: Number(DB_PORT),
    user: DB_USER,
    password: DB_PASSWORD,
  });
  await conn.query(
    `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  );
  await conn.end();
}
