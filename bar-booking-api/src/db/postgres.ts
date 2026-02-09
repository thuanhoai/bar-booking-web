import { Pool } from "pg"

export const pool = new Pool({
  host: "localhost",
  user: "postgres",
  password: "123456",
  database: "bar_booking",
  port: 5432,
})

pool.connect()
  .then(() => console.log("✅ PostgreSQL connected"))
  .catch(err => console.error("❌ DB error", err))
