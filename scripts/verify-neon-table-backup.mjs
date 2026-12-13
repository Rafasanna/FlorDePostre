import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

const path = process.argv[2];
if (!path) throw new Error("Indicá el archivo de respaldo.");
const snapshot = JSON.parse(await readFile(path, "utf8"));
if (snapshot.format !== "flor-de-postre-neon-tables-v1") throw new Error("Formato de respaldo inválido.");

const db = new PGlite();
for (const migration of ["001_admin_catalog.sql", "002_editable_settings.sql"])
  await db.exec(await readFile(new URL(`../migrations/${migration}`, import.meta.url), "utf8"));
await db.query("DELETE FROM schema_migrations");
await db.query("DELETE FROM catalog_state");

const order = [
  "schema_migrations", "admins", "admin_sessions", "login_limits", "audit_log",
  "catalog_state", "categories", "campaigns", "postre_sizes", "images",
  "products", "product_variants", "product_images", "cake_datasets",
  "pricing_rule_versions", "import_runs",
];
if (Object.keys(snapshot.tables).sort().join(",") !== [...order].sort().join(","))
  throw new Error("El respaldo no contiene todas las tablas esperadas.");
const jsonColumns = new Set(["detail", "source_record", "data", "rules", "manifest"]);
for (const table of order) {
  const rows = snapshot.tables[table];
  if (table === "categories") rows.sort((a, b) => Number(Boolean(a.parent_id)) - Number(Boolean(b.parent_id)));
  await db.transaction(async (tx) => {
    for (const row of rows) {
      const keys = Object.keys(row);
      const columns = keys.map((key) => `"${key}"`).join(",");
      const placeholders = keys.map((key, index) => `$${index + 1}${jsonColumns.has(key) ? "::jsonb" : ""}`).join(",");
      const override = table === "audit_log" ? " OVERRIDING SYSTEM VALUE" : "";
      const values = keys.map((key) => jsonColumns.has(key) && row[key] !== null ? JSON.stringify(row[key]) : row[key]);
      await tx.query(`INSERT INTO "${table}" (${columns})${override} VALUES (${placeholders})`, values);
    }
  });
  const count = (await db.query(`SELECT count(*)::integer AS n FROM "${table}"`)).rows[0].n;
  if (count !== rows.length) throw new Error(`Falló la restauración de ${table}.`);
}
const revision = (await db.query("SELECT revision FROM catalog_state WHERE id=1")).rows[0]?.revision;
if (revision !== snapshot.revision) throw new Error("La revisión restaurada no coincide.");
console.log(JSON.stringify({ restored: true, tables: order.length, products: snapshot.tables.products.length, revision }));
await db.close();
