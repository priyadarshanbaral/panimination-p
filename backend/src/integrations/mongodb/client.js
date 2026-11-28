import { MongoClient } from "mongodb";
import { config as dotenvConfig } from "dotenv";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { DEFAULT_COUPONS } from "../../../../shared/default-coupons.js";
import { MARKETPLACE_DEPARTMENTS } from "../../../../shared/marketplace-catalog.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenvConfig({ path: resolve(__dirname, "../../../../.env") });

const URI = process.env.MONGODB_URI?.trim();
const DB_NAME = URI
  ? new URL(URI).pathname.replace(/^\/+/, "") || "basketo"
  : "basketo";
let client = null;
let db = null;
let connecting = null;
let mockDb = null;

function matchesFilter(doc, filter = {}) {
  for (const [key, cond] of Object.entries(filter)) {
    const val = doc[key];
    if (cond && typeof cond === "object" && !Array.isArray(cond)) {
      if ("$exists" in cond) {
        const exists = val !== undefined;
        if (exists !== Boolean(cond.$exists)) return false;
      }
      if ("$nin" in cond && Array.isArray(cond.$nin)) {
        if (cond.$nin.includes(val)) return false;
      }
      if ("$in" in cond && Array.isArray(cond.$in)) {
        if (!cond.$in.includes(val)) return false;
      }
    } else if (val !== cond) {
      return false;
    }
  }
  return true;
}

function createMemoryCollection(name, seed = []) {
  const store = new Map();
  for (const item of seed) {
    const id = item._id ?? item.id ?? `${name}-${store.size + 1}`;
    store.set(id, { ...item, _id: id });
  }
  return {
    find(filter = {}) {
      const results = [...store.values()]
        .filter((doc) => matchesFilter(doc, filter))
        .map((doc) => structuredClone(doc));
      return {
        toArray: async () => results,
      };
    },
    async findOne(filter = {}) {
      for (const doc of store.values()) {
        if (matchesFilter(doc, filter)) return structuredClone(doc);
      }
      return null;
    },
    async replaceOne(filter = {}, replacement = {}, options = {}) {
      for (const [key, doc] of store.entries()) {
        if (matchesFilter(doc, filter)) {
          const next = { ...replacement, _id: replacement._id ?? key };
          store.set(key, structuredClone(next));
          return { matchedCount: 1, modifiedCount: 1, upsertedCount: 0 };
        }
      }
      if (options?.upsert) {
        const key =
          replacement._id ??
          filter._id ??
          `${name}-${Date.now()}-${Math.random()}`;
        store.set(key, structuredClone({ ...replacement, _id: key }));
        return { matchedCount: 0, modifiedCount: 0, upsertedCount: 1 };
      }
      return { matchedCount: 0, modifiedCount: 0, upsertedCount: 0 };
    },
    async deleteMany(filter = {}) {
      let deletedCount = 0;
      for (const [key, doc] of store.entries()) {
        if (matchesFilter(doc, filter)) {
          store.delete(key);
          deletedCount += 1;
        }
      }
      return { deletedCount };
    },
    async insertMany(docs = []) {
      for (const doc of docs) {
        const key =
          doc._id ?? doc.id ?? `${name}-${Date.now()}-${Math.random()}`;
        store.set(key, structuredClone({ ...doc, _id: key }));
      }
      return { insertedCount: docs.length };
    },
    async countDocuments(filter = {}) {
      let count = 0;
      for (const doc of store.values()) {
        if (matchesFilter(doc, filter)) count += 1;
      }
      return count;
    },
  };
}

function getMockDb() {
  if (!mockDb) {
    const colMap = new Map();
    colMap.set("coupons", createMemoryCollection("coupons", DEFAULT_COUPONS));
    colMap.set(
      "categories",
      createMemoryCollection(
        "categories",
        MARKETPLACE_DEPARTMENTS.filter((d) => d.id !== "all").map((d) => ({
          id: d.id,
          name: d.name,
          slug: d.id,
          categories: d.categories,
        })),
      ),
    );
    colMap.set(
      "sellers",
      createMemoryCollection("sellers", [
        {
          id: "seller-basketo-main",
          name: "Basketo Flagship Retail",
          email: "sellers@basketo.in",
          verified: true,
          rating: 4.9,
        },
      ]),
    );
    mockDb = {
      collection(name) {
        if (!colMap.has(name)) {
          colMap.set(name, createMemoryCollection(name));
        }
        return colMap.get(name);
      },
    };
  }
  return mockDb;
}

async function connect() {
  if (!URI) {
    return getMockDb();
  }
  if (db) return db;
  if (connecting) return connecting;
  connecting = (async () => {
    const mongoClient = new MongoClient(URI, {
      serverSelectionTimeoutMS: 5000,
    });
    try {
      await mongoClient.connect();
      client = mongoClient;
      db = mongoClient.db(DB_NAME);
      return db;
    } catch (err) {
      await mongoClient.close().catch(() => undefined);
      console.warn(
        "[AI Studio] MongoDB not connected — using in-memory store fallback:",
        err?.message || err,
      );
      db = getMockDb();
      return db;
    }
  })();
  try {
    return await connecting;
  } finally {
    connecting = null;
  }
}
export async function getMongoDb() {
  return connect();
}
export async function getMongoClient() {
  await connect();
  return client;
}
export async function closeMongoDb() {
  if (client) {
    await client.close();
    client = null;
    db = null;
    connecting = null;
  }
}
/** Cached, lazily-created collections. Safe to call from server + client. */
export function collections() {
  return {
    users: () => getMongoDb().then((d) => d.collection("users")),
    products: () => getMongoDb().then((d) => d.collection("products")),
    categories: () => getMongoDb().then((d) => d.collection("categories")),
    brands: () => getMongoDb().then((d) => d.collection("brands")),
    sellers: () => getMongoDb().then((d) => d.collection("sellers")),
    inventory: () => getMongoDb().then((d) => d.collection("inventory")),
    payments: () => getMongoDb().then((d) => d.collection("payments")),
    addresses: () => getMongoDb().then((d) => d.collection("addresses")),
    orders: () => getMongoDb().then((d) => d.collection("orders")),
    coupons: () => getMongoDb().then((d) => d.collection("coupons")),
    notifications: () =>
      getMongoDb().then((d) => d.collection("notifications")),
    wishlist: () => getMongoDb().then((d) => d.collection("wishlist")),
    reviews: () => getMongoDb().then((d) => d.collection("reviews")),
    cart: () => getMongoDb().then((d) => d.collection("cart")),
    userData: () => getMongoDb().then((d) => d.collection("user_data")),
    registeredUsers: () =>
      getMongoDb().then((d) => d.collection("registered_users")),
  };
}
