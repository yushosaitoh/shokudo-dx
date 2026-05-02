import { config } from 'dotenv';
config();

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  console.error('DATABASE_URL is not set');
  process.exit(1);
}

import mysql from 'mysql2/promise';

const connection = await mysql.createConnection(dbUrl);

// オーナーのサブスクリプション情報を取得
const [rows] = await connection.execute(`
  SELECT 
    u.id,
    u.name,
    u.email,
    s.id as subscription_id,
    s.planId,
    s.status,
    s.currentPeriodStart,
    s.currentPeriodEnd,
    s.monthlyInvoiceLimit,
    s.createdAt
  FROM users u
  LEFT JOIN subscriptions s ON u.id = s.userId
  WHERE u.role = 'admin'
  LIMIT 1
`);

console.log('Owner Subscription Info:');
console.log(JSON.stringify(rows[0], null, 2));

await connection.end();
