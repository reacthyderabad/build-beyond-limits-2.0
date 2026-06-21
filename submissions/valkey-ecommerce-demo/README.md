# Valkey E-Commerce Demo

An e-commerce platform built with React + Node.js, showcasing **Valkey** as the core data layer across every major e-commerce subsystem. Built with **Breeth AI** for intelligent shopping assistance and personalized memory.

> Created for the **Build Beyond Limits** hackathon powered by Valkey, hosted by React Hyderabad.

---

## Valkey Features Demonstrated

| Feature | Valkey Data Structure | Command | Use Case |
|---|---|---|---|
| **Cart Management** | Hash | `HSET / HGETALL / HDEL` | Persistent cart per user, 7-day TTL |
| **Session Storage** | String + TTL | `SET session:{token} EX 86400` | JWT-less auth sessions, 24h expiry |
| **Product Catalog Cache** | JSON | `JSON.SET / JSON.GET` | Product documents + field-level updates |
| **Real-time Inventory** | JSON + Lua | `JSON.NUMINCRBY + EVAL` | Atomic stock reservation, no overselling |
| **Full-Text Search** | Search Module | `FT.CREATE / FT.SEARCH` | Product search with fuzzy match + filters |
| **Trending Products** | Sorted Set | `ZINCRBY / ZREVRANGE` | Time-windowed trending with auto-expire |
| **AI Conversation Cache** | JSON + TTL | `JSON.SET EX 1800` | 30-min session cache for Breeth AI chats |
| **User Affinity** | Sorted Set | `ZINCRBY` | Category preference scoring |
| **Coupon System** | JSON + Set | `JSON.GET / SISMEMBER` | Coupon definitions + per-user usage tracking |
| **Rate Limiting** | String | `INCR / EXPIRE` | Login attempt rate limiting |
| **Autocomplete** | Suggestion Index | `FT.SUGADD / FT.SUGGET` | Live product search suggestions |

---

## Breeth AI Integration

[Breeth](https://thebreeth.com) provides intent-aware memory for the AI Shopping Assistant:

- **Long-term user preferences** stored as graph facts (category affinity, browsing patterns)
- **Cross-session memory** — "you bought earbuds last month" style personalization
- **Conversation context** — multi-turn shopping conversations with memory
- **Valkey + Breeth combo**: Valkey caches the short-term conversation (30 min TTL); Breeth stores long-term user graph memory

---

## Tech Stack

**Frontend:**
- React 18 (Create React App)
- React Router v6
- Bootstrap 5 + SCSS
- Phosphor Icons

**Backend:**
- Node.js + Express
- [ioredis](https://github.com/redis/ioredis) — Redis-compatible Valkey client
- [Breeth AI](https://thebreeth.com) — graph memory API

**Data Layer:**
- [Valkey Bundle](https://github.com/valkey-io/valkey-bundle) — JSON, Search, Bloom, Geo modules

---

## Quick Start

### Prerequisites
- Node.js v16+
- Docker

### 1. Start Valkey

```bash
docker run -d --name valkey -p 6379:6379 valkey/valkey-bundle:9-alpine
```

### 2. Start the backend

```bash
cd backend
npm install
npm start
```

The backend runs on **http://localhost:5000**

### 3. Seed Valkey with sample data

```bash
cd backend
node src/seed.js
```

This seeds:
- 6 products (phones, laptops, fashion, home, earbuds, sports)
- 10 categories
- 3 coupons: `VALKEY10`, `FLAT500`, `BREETH20`
- 1 demo user: `demo@valkey.io` / `demo1234`

### 4. Start the frontend

```bash
cd frontend
npm install
npm start
```

The app runs on **http://localhost:3000**

---

## What You'll See

### Valkey Live Monitor (bottom-right button)
A floating panel showing:
- Real-time key counts per domain (carts, sessions, products, etc.)
- Which Valkey commands are being executed live
- Memory usage
- Feature activation status

### AI Shopping Assistant (purple robot button)
Powered by **Breeth AI + Valkey**:
- Ask about products, deals, or gift ideas
- Remembers your preferences across sessions (Breeth long-term memory)
- Conversation cached in Valkey JSON with 30-min TTL
- Quick prompts: "Show me trending products", "Best budget smartphones"

### Cart Page (`/cart`)
- Live cart from Valkey Hash — add/remove/update quantities
- Coupon validation using Valkey JSON + Set
- Shows exactly which Valkey command was executed
- Try coupons: `VALKEY10` (10% off), `FLAT500` (flat ₹500), `BREETH20` (20% off)

### Valkey Banner (top of page)
Scrolling marquee showing all active Valkey features.

---

## API Reference

| Method | Endpoint | Valkey Op | Description |
|---|---|---|---|
| GET | `/api/cart?userId=` | `HGETALL` | Fetch user cart |
| POST | `/api/cart/items` | `HSET + EXPIRE` | Add item to cart |
| PATCH | `/api/cart/items/:id` | `HSET` | Update quantity |
| DELETE | `/api/cart/items/:id` | `HDEL` | Remove item |
| POST | `/api/cart/coupon` | `JSON.GET + SISMEMBER` | Apply coupon |
| POST | `/api/auth/login` | `SET session EX 86400` | Login + create session |
| GET | `/api/auth/me` | `GET session + JSON.GET` | Validate session |
| GET | `/api/products` | `JSON.GET (cache)` | List products |
| GET | `/api/products/:id` | `JSON.GET` | Get product |
| GET | `/api/inventory/:id` | `JSON.GET $.inventory` | Real-time stock |
| POST | `/api/inventory/reserve` | `EVAL Lua (atomic)` | Reserve stock |
| GET | `/api/search?q=` | `FT.SEARCH` | Full-text search |
| GET | `/api/search/suggest?q=` | `FT.SUGGET FUZZY` | Autocomplete |
| POST | `/api/ai/chat` | `JSON.SET EX 1800` | AI assistant (Breeth) |
| GET | `/api/ai/trending` | `ZREVRANGE` | Trending products |
| GET | `/api/valkey-stats` | `INFO + KEYS` | Live Valkey stats |

---

## Docker Compose (run everything at once)

```bash
docker-compose up
```

This starts Valkey + the backend together. Then start the frontend separately with `cd frontend && npm start`.

---

## Useful Commands

```bash
# Open Valkey CLI
docker exec -it valkey valkey-cli

# Check stored products
valkey-cli JSON.GET product:0192d4e6-2c4e-7a6b-8d8f-0a1b2c3d4e5f

# Inspect a user's cart
valkey-cli HGETALL cart:user:demo-0192d4e0-7b3a-7f5c-9e1a-4b8c2d6f0a1e

# Check active sessions
valkey-cli KEYS session:*

# View trending products
valkey-cli ZREVRANGE trending:global:24h 0 9 WITHSCORES

# Check inventory atomically
valkey-cli JSON.GET product:0192d4e6-6a8c-7e1f-9b3d-4e5f6a7b8c9d $.inventory

# Search products
valkey-cli FT.SEARCH idx:products "sony"
```

---

## License

This project is open source and available for educational and hackathon purposes.
