// Advanced Flipkart-Style E-Commerce Data Layer & State Store
// Features: Local-first persistence, real-time event simulation, Shiprocket-style courier tracking
// -------------------------------------------------------------
// SEED DATA (DISABLED — real-website mode)
// No demo users / orders / notifications are seeded anymore.
// Every account, order, and notification is created by a real
// signup / purchase and persisted in MongoDB.
// -------------------------------------------------------------
import { DEFAULT_COUPONS } from "../../../shared/default-coupons.js";

export const DEFAULT_USERS = [];
export const DEFAULT_ADDRESSES = [];
export const DEFAULT_ORDERS = [];
export const DEFAULT_NOTIFICATIONS = [];
// Helper to construct a Shiprocket tracking timeline
export function createShipmentTimeline(orderId, currentStatus) {
  const now = Date.now();
  const trackingId = `SR-${orderId.replace(/[^0-9]/g, "").slice(0, 8) || "8849201"}`;
  const awbNumber = `AWB-${Math.floor(100000000 + Math.random() * 900000000)}`;
  const steps = [
    {
      status: "ORDER_PLACED",
      location: "Online / Bhubaneswar Web Server",
      desc: "Order verified and payment authorized successfully.",
      hoursAgo: 28,
    },
    {
      status: "PAYMENT_CONFIRMED",
      location: "Razorpay Payment Gateway",
      desc: "Payment of invoice confirmed. Merchant notified.",
      hoursAgo: 27.5,
    },
    {
      status: "PROCESSING",
      location: "Khandagiri Fulfillment Center, Bhubaneswar",
      desc: "Items assigned to packing line and quality inspection passed.",
      hoursAgo: 24,
    },
    {
      status: "PACKED",
      location: "Khandagiri Fulfillment Center, Bhubaneswar",
      desc: "Eco-friendly thermal insulated box sealed with security tamper tape.",
      hoursAgo: 18,
    },
    {
      status: "SHIPPED",
      location: "Shiprocket Logistics Hub, Bhubaneswar South",
      desc: "Handed over to Shiprocket Express courier partner.",
      hoursAgo: 14,
    },
    {
      status: "IN_TRANSIT",
      location: "Outer Ring Road Transit Terminal",
      desc: "Vehicle in transit to local delivery hub.",
      hoursAgo: 8,
    },
    {
      status: "LOCAL_HUB",
      location: "Khandagiri Sector 2 Delivery Center",
      desc: "Shipment arrived at your local neighborhood dispatch station.",
      hoursAgo: 3,
    },
    {
      status: "OUT_FOR_DELIVERY",
      location: "Khandagiri Delivery Route #4",
      desc: "Delivery executive Suresh K (+91 98450 11223) is en route with your package.",
      hoursAgo: 0.5,
    },
    {
      status: "DELIVERED",
      location: "Customer Doorstep, Bhubaneswar 751019",
      desc: "Package handed over to customer. OTP verified.",
      hoursAgo: 0,
    },
  ];
  // Map order status to highest step index
  const statusLevels = {
    pending: 0,
    confirmed: 1,
    processing: 2,
    packed: 3,
    shipped: 4,
    in_transit: 5,
    out_for_delivery: 7,
    delivered: 8,
    cancelled: 0,
    returned: 0,
  };
  const currentLevel = statusLevels[currentStatus] ?? 4;
  const events = steps.slice(0, currentLevel + 1).map((s, idx) => ({
    id: `evt-${idx}`,
    status: s.status,
    location: s.location,
    description: s.desc,
    timestamp: new Date(now - s.hoursAgo * 3600000).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }),
    completed: true,
  }));
  const estDate = new Date(
    now + 86400000 * (currentStatus === "delivered" ? 0 : 1),
  );
  return {
    trackingId,
    courierName: "Shiprocket Express (BlueDart Partner)",
    courierUrl: `https://shiprocket.co/tracking/${trackingId}`,
    awbNumber,
    currentLocation: steps[currentLevel]?.location || "Bhubaneswar Central Hub",
    estimatedDeliveryDate: estDate.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
    }),
    daysRemaining: currentStatus === "delivered" ? 0 : 1,
    events,
  };
}
// -------------------------------------------------------------
// PERSISTENCE: MongoDB (server API) — client-safe fetch only.
// The mongodb driver never loads in the browser; all DB traffic goes
// through /api/mongo-sync so the client bundle stays clean.
// -------------------------------------------------------------
async function loadCollection(name, fallback, userId) {
  const id = userId || "guest";
  const res = await fetch(`/api/mongo-sync?userId=${encodeURIComponent(id)}`);
  const json = await res.json();
  if (!res.ok) {
    throw new Error(
      json.error || `MongoDB load failed for ${name} (${res.status}).`,
    );
  }
  return json[name] ?? fallback;
}
function snapshotStore(s) {
  return {
    userId: s.currentUser?.id || "guest",
    data: {
      users: s.registeredUsers,
      coupons: s.coupons,
      addresses: s.addresses,
      orders: s.orders,
      notifications: s.notifications,
      wishlist: s.wishlist,
      reviews: s.reviews,
    },
  };
}
async function saveStore(snapshot) {
  const response = await fetch("/api/mongo-sync", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(snapshot),
  });
  const result = await response.json();
  if (!response.ok || !result.ok) {
    throw new Error(
      result.error || `MongoDB save failed (${response.status}).`,
    );
  }
}
/** Persist the whole store to MongoDB (debounced). */
let persistTimer = null;
let persistQueue = Promise.resolve();
function schedulePersist(s) {
  if (typeof window === "undefined") return;
  if (persistTimer) clearTimeout(persistTimer);
  persistTimer = setTimeout(() => {
    persistTimer = null;
    const snapshot = snapshotStore(s);
    persistQueue = persistQueue
      .then(() => saveStore(snapshot))
      .then(() => s.setPersistenceError(null))
      .catch((error) => {
        console.error("[mongo] Store persistence failed:", error);
        const message =
          error instanceof Error ? error.message : "MongoDB save failed.";
        s.setPersistenceError(message);
      });
  }, 400);
}
// Legacy localStorage helpers (used only as a fallback when MongoDB is down).
function getStorage(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(`basketo_${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function setStorage(key, value) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(`basketo_${key}`, JSON.stringify(value));
  } catch (err) {
    console.warn("Storage save failed", err);
  }
}
// Global state container
export class StoreManager {
  constructor() {
    this.currentUser = null;
    this.addresses = [];
    this.orders = [];
    this.coupons = [];
    this.notifications = [];
    this.wishlist = []; // product IDs or slugs
    this.reviews = [];
    /** Every account ever registered. Used to block duplicate emails/phones. */
    this.registeredUsers = [];
    this.persistenceError = null;
    this.listeners = new Set();
    this.hydrationVersion = 0;
    this.snapshotVersion = 0;
    this.getSnapshotVersion = () => this.snapshotVersion;
    this.init();
  }
  static getInstance() {
    if (!StoreManager.instance) {
      StoreManager.instance = new StoreManager();
    }
    return StoreManager.instance;
  }
  /** Hydrate the in-memory store from MongoDB (via the server API). Safe to call repeatedly. */
  async hydrateFromMongo() {
    const userId = this.currentUser?.id;
    const hydrationVersion = ++this.hydrationVersion;
    try {
      // Shared collections (coupons, registered users) load fully.
      const [coupons, mongoUsers] = await Promise.all([
        loadCollection("coupons", DEFAULT_COUPONS, userId || "guest"),
        loadCollection("users", DEFAULT_USERS, userId || "guest"),
      ]);
      if (
        hydrationVersion !== this.hydrationVersion ||
        userId !== this.currentUser?.id
      )
        return;
      this.coupons = coupons;
      // Merge: never let a Mongo hydration wipe accounts registered locally in
      // this browser (e.g. a signup that happened moments ago).
      const local = getStorage("registered_users", []);
      const merged = new Map();
      for (const u of [...mongoUsers, ...local]) {
        if (u?.id && !merged.has(u.id)) merged.set(u.id, u);
      }
      this.registeredUsers = [...merged.values()];
      setStorage("registered_users", this.registeredUsers);
      if (!userId) {
        this.addresses = [];
        this.orders = [];
        this.notifications = [];
        this.wishlist = [];
        this.reviews = [];
        this.persistenceError = null;
        this.notify();
        return;
      }
      // Per-user collections are stored under a namespaced key inside a
      // single document so they survive reloads and stay isolated.
      const [addresses, orders, notifications, wishlist, reviews] =
        await Promise.all([
          loadCollection("addresses", [], userId),
          loadCollection("orders", [], userId),
          loadCollection(
            "notifications",
            [
              {
                id: `ntf-welcome-${Date.now()}`,
                userId,
                title: "Welcome to Basketo!",
                message:
                  "Your account is ready. Start shopping fresh groceries delivered in 15 minutes.",
                type: "auth",
                read: false,
                createdAt: new Date().toISOString(),
              },
            ],
            userId,
          ),
          loadCollection("wishlist", [], userId),
          loadCollection("reviews", [], userId),
        ]);
      if (
        hydrationVersion !== this.hydrationVersion ||
        userId !== this.currentUser?.id
      )
        return;
      this.addresses = addresses;
      this.orders = orders;
      this.notifications = notifications;
      this.wishlist = wishlist;
      this.reviews = reviews;
      this.persistenceError = null;
      this.notify();
    } catch (error) {
      if (
        hydrationVersion !== this.hydrationVersion ||
        userId !== this.currentUser?.id
      )
        return;
      console.error("[mongo] Store hydration failed:", error);
      this.persistenceError =
        error instanceof Error ? error.message : "MongoDB load failed.";
      this.notify();
    }
  }
  init() {
    // REAL WEBSITE MODE — never auto-login. A visitor is always a guest
    // until they sign in / sign up themselves.
    this.currentUser = null;
    this.coupons = getStorage("coupons", DEFAULT_COUPONS);
    this.registeredUsers = getStorage("registered_users", []);
    // Kick off the real MongoDB hydration in the background.
    if (typeof window !== "undefined") {
      this.hydrateFromMongo();
    }
  }
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  notify() {
    this.snapshotVersion += 1;
    this.listeners.forEach((fn) => fn());
  }
  setPersistenceError(message) {
    this.persistenceError = message;
    this.notify();
  }
  /** Persist the current in-memory state to MongoDB (debounced). */
  persist() {
    schedulePersist(this);
  }
  // --- AUTH METHODS ---
  setCurrentUser(user) {
    this.currentUser = user;
    setStorage("user", user);
    if (user) {
      // Track every distinct account so duplicate email/phone can be blocked later.
      if (!this.registeredUsers.some((u) => u.id === user.id)) {
        this.registeredUsers = [user, ...this.registeredUsers];
        setStorage("registered_users", this.registeredUsers);
      }
    }
    // Switch to the new account's MongoDB data (async, non-blocking).
    this.hydrateFromMongo();
    this.notify();
  }
  switchUser(role) {
    // Demo account switching disabled in real-website mode.
    return this.currentUser;
  }
  /** Returns an existing user with the same email (case-insensitive) or phone, else null. */
  findExistingUser(email, phone) {
    const e = (email || "").trim().toLowerCase();
    const p = (phone || "").trim();
    return (
      this.registeredUsers.find(
        (u) => u.email.toLowerCase() === e || (p && u.phone.trim() === p),
      ) || null
    );
  }
  /** Register a brand-new account. Returns the user, or null if credentials collide. */
  registerUser(user) {
    if (this.findExistingUser(user.email, user.phone)) return null;
    const newUser = {
      ...user,
      id: user.id || `user-${Date.now()}`,
      createdAt: user.createdAt || new Date().toISOString(),
    };
    this.registeredUsers = [newUser, ...this.registeredUsers];
    // Persist IMMEDIATELY and synchronously to localStorage so the account
    // survives even if the Mongo round-trip fails or a hydration races it.
    setStorage("registered_users", this.registeredUsers);
    // Then persist the full store to MongoDB (debounced, guest-bucket).
    this.persist();
    return newUser;
  }
  updateProfile(name, phone, avatar) {
    if (!this.currentUser) return;
    this.currentUser = {
      ...this.currentUser,
      name,
      phone,
      avatar: avatar || this.currentUser.avatar,
    };
    setStorage("user", this.currentUser);
    this.persist();
    this.notify();
  }
  // --- ADDRESS METHODS ---
  addAddress(address) {
    const newAddr = {
      ...address,
      id: `addr-${Date.now()}`,
      userId: this.currentUser?.id || "guest",
    };
    if (newAddr.isDefault) {
      this.addresses = this.addresses.map((a) => ({ ...a, isDefault: false }));
    }
    this.addresses = [newAddr, ...this.addresses];
    this.persist();
    this.notify();
    return newAddr;
  }
  updateAddress(id, updates) {
    this.addresses = this.addresses.map((a) => {
      if (a.id === id) {
        return { ...a, ...updates };
      }
      if (updates.isDefault) {
        return { ...a, isDefault: false };
      }
      return a;
    });
    this.persist();
    this.notify();
  }
  deleteAddress(id) {
    this.addresses = this.addresses.filter((a) => a.id !== id);
    if (this.addresses.length > 0 && !this.addresses.some((a) => a.isDefault)) {
      this.addresses[0].isDefault = true;
    }
    this.persist();
    this.notify();
  }
  setDefaultAddress(id) {
    this.addresses = this.addresses.map((a) => ({
      ...a,
      isDefault: a.id === id,
    }));
    this.persist();
    this.notify();
  }
  // --- WISHLIST METHODS ---
  toggleWishlist(productId) {
    const exists = this.wishlist.includes(productId);
    if (exists) {
      this.wishlist = this.wishlist.filter((id) => id !== productId);
    } else {
      this.wishlist = [...this.wishlist, productId];
    }
    this.persist();
    this.notify();
    return !exists;
  }
  isWishlisted(productId) {
    return this.wishlist.includes(productId);
  }
  // --- ORDER METHODS ---
  createOrder(params) {
    const orderId = `OD-${Math.floor(10000000 + Math.random() * 90000000)}`;
    const newOrder = {
      id: orderId,
      userId: this.currentUser?.id || "guest",
      customerName:
        params.shippingAddress.name || this.currentUser?.name || "Customer",
      customerEmail: this.currentUser?.email || "customer@example.com",
      customerPhone:
        params.shippingAddress.phone || this.currentUser?.phone || "",
      items: params.items,
      subtotal: params.subtotal,
      deliveryFee: params.deliveryFee,
      discount: params.discount,
      total: params.total,
      paymentMethod: params.paymentMethod,
      paymentStatus: params.paymentMethod === "cod" ? "pending" : "paid",
      transactionId:
        params.paymentMethod === "razorpay"
          ? `pay_rzp_${Date.now().toString(36)}`
          : `COD_${Date.now().toString(36).toUpperCase()}`,
      shippingAddress: params.shippingAddress,
      status: "confirmed",
      shipment: createShipmentTimeline(orderId, "confirmed"),
      createdAt: new Date().toISOString(),
      canCancel: true,
      canReturn: false,
    };
    this.orders = [newOrder, ...this.orders];
    this.persist();
    // Trigger confirmation notification
    this.addNotification({
      title: "Order Confirmed",
      message: `Your order #${orderId} of \u20b9${Math.round(params.total)} has been placed successfully!`,
      type: "order",
      link: `/account?tab=orders&orderId=${orderId}`,
    });
    this.notify();
    return newOrder;
  }
  cancelOrder(orderId, reason) {
    const order = this.orders.find((o) => o.id === orderId);
    if (!order || !order.canCancel) return false;
    order.status = "cancelled";
    order.canCancel = false;
    order.paymentStatus =
      order.paymentStatus === "paid" ? "refunded" : "failed";
    // Add cancelled tracking event
    order.shipment.events.push({
      id: `evt-${Date.now()}`,
      status: "CANCELLED",
      location: "Customer Portal",
      description: `Order cancelled by customer. Reason: ${reason}`,
      timestamp: new Date().toLocaleString("en-IN"),
      completed: true,
    });
    this.persist();
    this.addNotification({
      title: "Order Cancelled",
      message: `Order #${orderId} was cancelled. Any refund has been initiated to original payment method.`,
      type: "order",
    });
    this.notify();
    return true;
  }
  requestReturn(orderId, reason, comments) {
    const order = this.orders.find((o) => o.id === orderId);
    if (!order) return false;
    order.returnRequest = {
      id: `ret-${Date.now()}`,
      reason,
      comments,
      status: "pending",
      requestedAt: new Date().toISOString(),
    };
    order.canReturn = false;
    this.persist();
    this.addNotification({
      title: "Return Request Submitted",
      message: `Your return request for order #${orderId} is being reviewed by our quality team.`,
      type: "order",
    });
    this.notify();
    return true;
  }
  // --- ADMIN METHODS ---
  updateOrderStatus(orderId, status, location, description) {
    const order = this.orders.find((o) => o.id === orderId);
    if (!order) return;
    order.status = status;
    order.shipment = createShipmentTimeline(orderId, status);
    if (location && description) {
      order.shipment.events.push({
        id: `evt-${Date.now()}`,
        status: status.toUpperCase(),
        location,
        description,
        timestamp: new Date().toLocaleString("en-IN"),
        completed: true,
      });
      order.shipment.currentLocation = location;
    }
    if (status === "delivered") {
      order.deliveredAt = new Date().toISOString();
      order.canReturn = true;
      order.canCancel = false;
    }
    this.persist();
    this.addNotification({
      title: `Order #${orderId} update: ${status.replace("_", " ").toUpperCase()}`,
      message:
        description || `Your shipment is now ${status.replace("_", " ")}.`,
      type: "shipment",
      link: `/account?tab=orders&orderId=${orderId}`,
    });
    this.notify();
  }
  // --- ADMIN: GLOBAL ORDER MANAGEMENT ---
  // Fetch every customer order across all users (admin-only).
  async fetchAllOrders() {
    try {
      const res = await fetch("/api/admin-orders", { method: "GET" });
      const data = await res.json();
      if (data.ok) return data.orders || [];
      return [];
    } catch {
      return [];
    }
  }
  // Admin updates any customer's order status and broadcasts a tracking checkpoint.
  // Persists to that customer's MongoDB document so the customer sees it on their tracking panel.
  async adminUpdateOrderStatus(params) {
    try {
      const res = await fetch("/api/admin-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      const data = await res.json();
      return { ok: data.ok === true, error: data.error };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Update failed",
      };
    }
  }
  approveReturn(orderId) {
    const order = this.orders.find((o) => o.id === orderId);
    if (!order || !order.returnRequest) return;
    order.returnRequest.status = "approved";
    order.status = "returned";
    order.paymentStatus = "refunded";
    this.persist();
    this.addNotification({
      title: "Return Approved!",
      message: `Return for order #${orderId} approved. Rs.${order.total} has been refunded.`,
      type: "order",
    });
    this.notify();
  }
  // --- NOTIFICATION METHODS ---
  addNotification(n) {
    const item = {
      ...n,
      id: `notif-${Date.now()}`,
      userId: this.currentUser?.id || "guest",
      read: false,
      createdAt: new Date().toISOString(),
    };
    this.notifications = [item, ...this.notifications];
    this.persist();
    this.notify();
  }
  markAllNotificationsRead() {
    this.notifications = this.notifications.map((n) => ({ ...n, read: true }));
    this.persist();
    this.notify();
  }
  markNotificationRead(id) {
    this.notifications = this.notifications.map((n) =>
      n.id === id ? { ...n, read: true } : n,
    );
    this.persist();
    this.notify();
  }
  // --- REVIEWS METHODS ---
  addReview(r) {
    const newRev = {
      ...r,
      id: `rev-${Date.now()}`,
      userId: this.currentUser?.id || "guest",
      userName: this.currentUser?.name || "Customer",
      isVerifiedPurchase: true,
      createdAt: new Date().toISOString(),
      helpfulCount: 0,
    };
    this.reviews = [newRev, ...this.reviews];
    this.persist();
    this.notify();
    return newRev;
  }
}
export const store = StoreManager.getInstance();
