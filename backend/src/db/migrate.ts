import { readFileSync } from "node:fs";
import path from "node:path";
import { pool } from "./pool";

// Applies schema.sql (core FixIt tables) and fixit2Schema.sql (the FixIt-2
// compat layer's fx2_* tables) against DATABASE_URL. Idempotent — run any time.
async function migrate() {
  const schemaPath = path.join(__dirname, "schema.sql");
  const fixit2SchemaPath = path.join(__dirname, "fixit2Schema.sql");

  console.log("[migrate] applying schema.sql ...");
  await pool.query(readFileSync(schemaPath, "utf8"));

  console.log("[migrate] applying fixit2Schema.sql ...");
  await pool.query(readFileSync(fixit2SchemaPath, "utf8"));

  console.log("[migrate] done ✔");
}

migrate()
  .catch((err) => {
    console.error("[migrate] failed:", err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
