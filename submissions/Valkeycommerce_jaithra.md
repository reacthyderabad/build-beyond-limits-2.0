Problem statement 60

Description:
Build a complete e-commerce demo application showcasing Valkey for cart management, session storage, product catalog caching, real-time inventory, and search


This PR introduces a complete, production-ready Single Page Application (SPA) e-commerce demo built with Node.js, Express, and vanilla JS/CSS. The primary goal of this application is to showcase how Valkey (the high-performance, open-source in-memory data store fork of Redis) can be leveraged for key components in modern web applications.

The application includes a fully responsive frontend, a REST API server, and a real-time Valkey Dashboard that monitors connection statuses and tracks hits/misses, active sessions, and inventory stats.

🔑 Key Valkey Use Cases Implemented
🛒 Cart Management (Hashes)

Stores user cart items using Valkey Hashes (cart:sessionId).
Facilitates fast addition, updates, and removals of products without querying or writing directly to a primary relational database.
🔐 Session Storage (Strings + TTL)

Automatically initializes and manages user sessions on app load.
Saves session data as strings and sets an expiration Time-To-Live (TTL) of 30 minutes.
📦 Product Caching (Cache-Aside Pattern)

Employs a Cache-Aside pattern to store the product catalog in Valkey (product:id).
Warmed automatically upon server startup, reducing database hits on catalog load.
📊 Real-time Inventory (Atomic Counters)

Employs atomic operations to check and decrement stock levels when items are added to the cart or checked out, avoiding race conditions in inventory updates.
🔍 Search (Sorted Sets)

Implements simple term indexing using Sorted Sets (search:query) to support real-time instant search as the user types in the catalog.
🛠️ Stack & Dependencies
Frontend: Vanilla HTML5, CSS3, & JavaScript (Structured as custom modules/SPA components)
Backend: Node.js, Express.js
Database / Cache: Valkey (interfaced using iovalkey client; falls back to an in-memory storage simulator if Valkey is unavailable)
Key libraries: express, iovalkey, cors, uuid, cookie-parser
🚀 How to Run locally
Install dependencies:
bash
npm install
Start the development server (in watch mode):
bash
npm run dev
Open http://localhost:3000 in your browser.
Access the Live Valkey Dashboard at http://localhost:3000/#dashboard.


Git repo:https://github.com/Jaithra2104/Valkeycommerce.git

check it for the project code
