# Basketo - Full System Documentation & Flow Architecture

**Basketo** is a next-generation quick-commerce and e-commerce platform built for delivering farm-fresh groceries, organic produce, beauty, fashion, and daily essentials. It features an AI-powered conversational shopping assistant powered by Google Gemini, real-time Shiprocket-style logistics tracking, a Flipkart-style customer account & order management system, and MongoDB cloud persistence.

---

## 1. High-Level System Architecture

```mermaid
graph TD
    Client["Client Browser (React 19 / TanStack Start)"]

    subgraph Frontend ["Frontend Layer"]
        UI["UI Components (Radix UI + Tailwind CSS v4)"]
        Router["TanStack Router (File-Based Routes)"]
        State["State Stores (cart-store.js & flipkart-store.js)"]
        AIWidget["AI Assistant Widget (AiAssistant.jsx)"]
    end

    subgraph NitroServer ["Nitro Fullstack Server (TanStack Start)"]
        ServerFns["Server Functions (products.functions.js, pages.functions.js)"]
        ApiRoutes["API Handlers (/api/chat, /api/mongo-sync, /api/admin-*)"]
        AIGateway["AI Gateway Service (ai-gateway.server.js)"]
    end

    subgraph ExternalServices ["External Services & Databases"]
        MongoDB[("MongoDB Database (basketo)")]
        GeminiAPI["Google Gemini 2.5 Flash API"]
        DummyJSON["DummyJSON Catalog API"]
    end

    Client --> UI
    UI --> Router
    Router --> State
    Router --> ServerFns
    AIWidget --> ApiRoutes
    State -.->|Sync /api/mongo-sync| ApiRoutes
    ServerFns --> DummyJSON
    ApiRoutes --> AIGateway
    AIGateway --> GeminiAPI
    ApiRoutes --> MongoDB
    ServerFns --> MongoDB
```

---

## 2. Core User Journey Flow

```mermaid
flowchart TD
    Start([User visits Basketo Homepage]) --> Browse[Browse Farm Fresh Produce & Categories]
    Browse --> SearchChoice{How to find products?}

    SearchChoice -->|Keyword / Category| ShopPage["Shop Page (/shop)"]
    SearchChoice -->|Interactive Query| AIAssistant["Gemini AI Assistant (/api/chat)"]
    SearchChoice -->|Direct Pick| Featured["Home Featured Deals (/)"]

    ShopPage --> ViewProduct["Product Detail (/product/:slug)"]
    AIAssistant --> ViewProduct
    Featured --> ViewProduct

    ViewProduct --> AddCart["Add to Basket (cart-store.js)"]
    AddCart --> CartPage["View Cart & Apply Coupon (/cart)"]

    CartPage --> AuthCheck{User Logged In?}
    AuthCheck -->|No| AuthModal["Login / Register (/auth)"]
    AuthModal --> CartPage
    AuthCheck -->|Yes| SelectAddress["Select Delivery Address"]

    SelectAddress --> Checkout["Select Payment Method (COD / UPI / Card)"]
    Checkout --> OrderPlaced["Place Order & Sync to MongoDB (/api/mongo-sync)"]

    OrderPlaced --> TrackOrder["Live Shipment Tracking (/orders & /account)"]
    TrackOrder --> Delivered([Delivered to Doorstep in Minutes!])
```

---

## 3. Order Lifecycle & Logistics Tracking Flow (Shiprocket-Style)

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Customer
    participant Frontend as Basketo Web Client
    participant API as /api/mongo-sync & Server
    participant DB as MongoDB (orders collection)
    actor Admin as Admin Manager

    Customer->>Frontend: Place Order with Selected Address & Items
    Frontend->>API: POST order payload
    API->>DB: Insert new order (Status: ORDER_PLACED)
    DB-->>Frontend: Confirmation & Order ID generated
    Frontend-->>Customer: Show Success & Trigger Notification

    Admin->>API: Verify & Accept Order
    API->>DB: Update Status to PAYMENT_CONFIRMED / PROCESSING

    Admin->>API: Pack into Insulated Boxes
    API->>DB: Update Status to PACKED & Assign AWB Tracking ID

    Admin->>API: Handover to Logistics Partner
    API->>DB: Update Status to SHIPPED

    Customer->>Frontend: Check /orders tracking page
    Frontend->>DB: Query current status & timeline
    Frontend-->>Customer: Render Live Status Progress Bar

    Admin->>API: Courier Out for Delivery
    API->>DB: Update Status to OUT_FOR_DELIVERY -> DELIVERED
    Customer-->>Customer: Order Received!
```

---

## 4. AI Shopping Assistant Workflow

```mermaid
flowchart LR
    UserMsg["User: 'Show me fresh mangoes under ₹500'"] --> AIWidget["AI Assistant Client"]
    AIWidget --> APIChat["POST /api/chat"]

    APIChat --> Gemini["Google Gemini 2.5 Flash Engine"]
    Gemini --> ToolCall{"Tool Invocation Needed?"}

    ToolCall -->|Yes: searchProducts| ProductDB["Local Farm Catalog + DummyJSON"]
    ProductDB --> ReturnData["Filter: Price <= 500, Term: 'mangoes'"]
    ReturnData --> Gemini

    ToolCall -->|No| DirectResponse["Direct Advice & Answers"]

    Gemini --> Stream["Streamed Text & Clickable Product Cards"]
    Stream --> AIWidget
    AIWidget --> UserView["User sees interactive recommendation with 1-Click Add-to-Cart"]
```

---

## 5. Technology Stack Summary

| Layer               | Technologies & Tools                                                                           |
| :------------------ | :--------------------------------------------------------------------------------------------- |
| **Framework**       | TanStack Start (Fullstack React 19 SSR framework with Vite & Nitro)                            |
| **Routing**         | TanStack Router (File-based dynamic routing)                                                   |
| **Styling**         | Tailwind CSS v4, Lucide Icons, Plus Jakarta Sans & Outfit fonts                                |
| **UI Components**   | Radix UI primitives, Framer Motion, Recharts, Sonner Toasts, Vaul Drawers                      |
| **Database**        | MongoDB Native Driver (`mongodb` v7.8.0)                                                       |
| **AI / LLM**        | Google Gemini 2.5 Flash via `@ai-sdk/openai-compatible` & Vercel AI SDK                        |
| **State Layer**     | Custom external stores (`cart-store.js` + `flipkart-store.js`) with Local-First & MongoDB sync |
| **Logistics Model** | Shiprocket-style 6-stage lifecycle tracking simulation                                         |

---

## 6. Database Collections Schema (MongoDB)

- **`users` / `registered_users`**: User authentication records, phone, email, hashed credentials.
- **`user_data`**: User profiles, preferences, saved settings.
- **`addresses`**: Customer delivery addresses with geolocation, pin code, and recipient tags.
- **`orders`**: Order records, item snapshots, billing breakdown, coupon applied, timeline events.
- **`cart`**: Persistent user basket items synced across sessions.
- **`wishlist`**: Saved items for future purchase.
- **`coupons`**: Discount coupons (`SAVE50`, `BASKETO100`, etc.) with validation rules.
- **`notifications`**: Real-time order and promotional alerts.
- **`reviews`**: Customer ratings, verified purchase tags, feedback text.

---

## 7. Getting Started & Running Basketo

1. **Install Dependencies**:

   ```bash
   npm install
   ```

2. **Configure Environment Variables (`.env`)**:

   ```env
   MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/basketo
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **Run Development Server**:

   ```bash
   npm run dev
   ```

   Access the app at `http://localhost:3000`.

4. **Production Build**:
   ```bash
   npm run build
   ```
