import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { database } from "../server/db.js";
import { uploadImage } from "../server/cloudinary.js";
import { readCatalog, saveProduct, saveSettings } from "../server/repository.js";
import { validateProduct } from "../shared/catalog.js";
import { validateSettings } from "../shared/settings.js";

const imageDir = process.env.CHRISTMAS_IMAGE_DIR || "/Users/rafaelasanna/Downloads";
const backupPath = resolve(".local/christmas-menu-2026-backup.json");
const assetPath = resolve(".local/christmas-menu-2026-assets.json");
const campaignId = "fiestas";
const startDate = "2026-12-13";
const endDate = "2026-12-31";

const entries = [
  {
    id: "navidad-2026-pan-dulce-simple",
    name: "Pan dulce simple",
    description: "Pan dulce de aproximadamente 600 g. Sabores: fruta glaseada, chips de chocolate o frutos secos. Ideal para el mate. Indicá el sabor en las aclaraciones del pedido.",
    priceCents: 1350000,
    image: "pan-dulce.jpg",
  },
  {
    id: "navidad-2026-pan-dulce-regalo",
    name: "Pan dulce para regalo",
    description: "Pan dulce de aproximadamente 600 g, con decoración y packaging para regalo. Sabores: fruta glaseada, chips de chocolate o frutos secos. Indicá el sabor en las aclaraciones del pedido.",
    priceCents: 1950000,
    image: "pan-dulce.jpg",
  },
  {
    id: "navidad-2026-torta-galesa",
    name: "Torta galesa",
    description: "Torta galesa de 18 cm con fruta glaseada, nueces, almendras, pasas de uva maceradas en ron, higos y especias.",
    priceCents: 2950000,
    image: "torta-galesa.jpg",
  },
  {
    id: "navidad-2026-box-brindis",
    name: "Box Brindis",
    description: "Nuestro clásico desde 2024. Contiene mantecol, turrón artesanal, almendras y pasas bañadas en chocolate, macarons, cuadraditos de torta galesa y garrapiñadas.",
    priceCents: 3650000,
    image: "box-brindis.jpg",
  },
  {
    id: "navidad-2026-pionono-clasico",
    name: "Pionono · sabores clásicos",
    description: "Rinde 18 a 20 porciones. Elegí entre atún, huevo, aceitunas, rúcula y queso; o roquefort, nueces, queso crema y rúcula. Indicá el sabor en las aclaraciones del pedido.",
    priceCents: 3150000,
    image: "pionono.jpg",
  },
  {
    id: "navidad-2026-pionono-especial",
    name: "Pionono · sabores especiales",
    description: "Rinde 18 a 20 porciones. Elegí entre jamón crudo, pistachos, queso crema y bocconcinos; o mix de verduras salteadas y queso. Indicá el sabor en las aclaraciones del pedido.",
    priceCents: 3650000,
    image: "pionono.jpg",
  },
  {
    id: "navidad-2026-box-familia",
    name: "Box Familia",
    description: "Sabores surtidos, sin cambio. Contiene 8 piezas de pionono, 6 tarteletas, 6 sándwiches de miga y 6 sándwiches de scon de queso.",
    priceCents: 4550000,
    image: "box-familia.jpg",
  },
];

const imageFiles = [...new Set([...entries.map((entry) => entry.image), "sandwiches-de-miga.jpg"])];
const readJson = async (path, fallback) => {
  try { return JSON.parse(await readFile(path, "utf8")); }
  catch (error) { if (error.code === "ENOENT") return fallback; throw error; }
};
const writePrivateJson = (path, data) => writeFile(path, JSON.stringify(data), { mode: 0o600, flag: "w" });
const christmasSettings = (catalog) => validateSettings({
  sizes: catalog.sizes,
  cake: Object.fromEntries(["tortaTamanos", "tortaCoberturas", "tortaRellenos", "tortaExtras"].map((key) => [key, catalog.cake.filter((item) => item.dataset === key).map((item) => item.data)])),
  campaigns: catalog.campaigns.map((campaign) => campaign.id === campaignId
    ? { ...campaign, active: true, activa: true, titulo: "Menú navideño", bannerText: "Dulce y salado para compartir", fechaInicio: startDate, fechaFin: endDate }
    : { ...campaign, active: false, activa: false }),
  rules: catalog.rules,
}, catalog);

async function backup(sql, revision) {
  const tables = await sql`SELECT tablename FROM pg_catalog.pg_tables WHERE schemaname='public' ORDER BY tablename`;
  const names = tables.map((row) => row.tablename);
  const rows = await sql.transaction(
    names.map((name) => sql.query(`SELECT to_jsonb(t) AS data FROM "${name}" t`)),
    { readOnly: true },
  );
  const snapshot = {
    format: "flor-de-postre-neon-tables-v1",
    createdAt: new Date().toISOString(),
    project: process.env.NEON_TEST_PROJECT,
    branch: process.env.NEON_TEST_BRANCH,
    revision,
    tables: Object.fromEntries(names.map((name, index) => [name, rows[index].map((row) => row.data)])),
  };
  await writePrivateJson(backupPath, snapshot);
  const restored = await readJson(backupPath, null);
  if (!restored || restored.revision !== revision || names.some((name) => restored.tables[name].length !== snapshot.tables[name].length))
    throw new Error("No se pudo verificar el respaldo.");
  const checksum = createHash("sha256").update(await readFile(backupPath)).digest("hex");
  console.log(JSON.stringify({ backup: backupPath, sha256: checksum, tables: names.length, products: snapshot.tables.products.length }));
}

async function main() {
  const mode = process.argv[2];
  if (!["backup", "publish", "verify"].includes(mode)) throw new Error("Usá backup, publish o verify.");
  if (process.env.NEON_TEST_PROJECT !== "flor-de-postre-pruebas" || process.env.NEON_TEST_BRANCH !== "production")
    throw new Error("El proyecto y la rama configurados no coinciden con los esperados.");
  const host = new URL(process.env.DATABASE_URL).hostname;
  if (host !== process.env.NEON_TEST_HOST || !host.endsWith(".neon.tech"))
    throw new Error("El host de Neon no coincide con el configurado.");
  const sql = await database();
  let catalog = await readCatalog(sql);
  const publicResponse = await fetch("https://flordepostre.com.ar/api/catalog", { cache: "no-store" });
  if (!publicResponse.ok) throw new Error("No se pudo comprobar el catálogo público.");
  const publicCatalog = await publicResponse.json();
  if (publicCatalog.source !== "neon" || publicCatalog.revision !== catalog.revision)
    throw new Error("La base local configurada no coincide con el catálogo público.");
  if (mode === "backup") return backup(sql, catalog.revision);
  if (mode === "verify") {
    const byId = new Map(catalog.products.map((product) => [product.id, product]));
    const checks = entries.map((entry) => ({ id: entry.id, ok: byId.get(entry.id)?.priceCents === entry.priceCents && byId.get(entry.id)?.images.length > 0 }));
    const campaign = catalog.campaigns.find((item) => item.id === campaignId);
    const sandwich = byId.get("sandwich-miga-x12");
    console.log(JSON.stringify({ revision: catalog.revision, checks, campaignActive: campaign?.active, campaignStart: campaign?.fechaInicio, sandwichUpdated: sandwich?.description.includes("pesto") }, null, 2));
    if (checks.some((check) => !check.ok) || !campaign?.active || !sandwich?.description.includes("pesto")) process.exitCode = 1;
    return;
  }
  if (process.env.ALLOW_DATABASE_WRITES !== "I_HAVE_APPROVAL" || !process.argv.includes("--execute"))
    throw new Error("La publicación requiere ALLOW_DATABASE_WRITES=I_HAVE_APPROVAL y --execute.");
  const savedBackup = await readJson(backupPath, null);
  if (!savedBackup || savedBackup.revision !== catalog.revision)
    throw new Error("Falta un respaldo verificado de esta revisión del catálogo.");
  if (!catalog.campaigns.some((campaign) => campaign.id === campaignId)) throw new Error("No existe la campaña Fiestas.");
  for (const entry of entries) if (catalog.products.some((product) => product.id === entry.id)) throw new Error(`El producto ${entry.id} ya existe.`);
  christmasSettings(catalog);

  const assets = await readJson(assetPath, {});
  for (const filename of imageFiles) {
    if (assets[filename]) continue;
    const bytes = await readFile(resolve(imageDir, filename));
    const data = `data:image/jpeg;base64,${bytes.toString("base64")}`;
    assets[filename] = await uploadImage(sql, process.env, data, null);
    await writePrivateJson(assetPath, assets);
    console.log(`Imagen cargada: ${filename}`);
  }
  catalog = await readCatalog(sql);
  for (const [index, entry] of entries.entries()) {
    const product = validateProduct({
      id: entry.id, kind: "special", name: entry.name, description: entry.description,
      categoryId: "especial", campaignId, priceCents: entry.priceCents,
      order: catalog.products.length + index, active: true, featured: false,
      reserved: false, campaignActive: true, archived: false, sinTacc: false,
      limited: true, stock: null, offerPriceCents: null, previousPriceCents: null,
      startDate, endDate, label: "Navidad", offerLabel: "", variants: [],
      images: [{ ...assets[entry.image], alt: entry.name }],
    }, catalog);
    await saveProduct(sql, product, catalog.revision, true, null);
    catalog = await readCatalog(sql);
    console.log(`Producto guardado: ${entry.name}`);
  }
  const sandwich = catalog.products.find((product) => product.id === "sandwich-miga-x12");
  const sandwichUpdate = validateProduct({
    ...sandwich,
    description: "Docena de sándwiches de miga. Sabores: jamón y queso; lomito y queso; pasta de tomates secos, pesto y queso; zanahoria, lechuga y queso; roquefort, nuez y queso. Indicá tus preferencias en las aclaraciones del pedido. Consultar stock del día.",
    images: [...sandwich.images, { ...assets["sandwiches-de-miga.jpg"], alt: "Sándwiches de miga por docena" }],
  }, catalog, { existing: sandwich });
  await saveProduct(sql, sandwichUpdate, catalog.revision, false, null);
  catalog = await readCatalog(sql);
  const settings = christmasSettings(catalog);
  await saveSettings(sql, settings, catalog.revision, null);
  console.log("Campaña Fiestas activada.");
}

main().catch((error) => { console.error(error.message); process.exitCode = 1; });
