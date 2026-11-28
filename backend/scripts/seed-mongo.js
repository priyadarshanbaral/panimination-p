// Seed script: push Basketo's default data into MongoDB.
// Run from the repository root with: node --env-file=.env backend/scripts/seed-mongo.js
import { getMongoDb, collections } from "../src/integrations/mongodb/client.js";
import { DEFAULT_COUPONS } from "../../shared/default-coupons.js";
async function main() {
  await getMongoDb();
  const c = collections();
  // REAL WEBSITE MODE: only coupons are seeded (static catalog data).
  // Users, orders, notifications and addresses are created by real signups
  // and purchases — nothing demo is ever inserted.
  const coupons = await (await c.coupons()).countDocuments();
  if (coupons === 0) await (await c.coupons()).insertMany(DEFAULT_COUPONS);
  console.log("MongoDB seed complete (coupons only — real-website mode).");
}
main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
