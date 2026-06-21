
# Valkey Chat

---

## Attendee/Team Details

**Name:** Rajashekar Patha
**GitHub Username:** rajashekarpatha
**LinkedIn Profile:** https://www.linkedin.com/in/raja-shekar-patha-4519a6340/
**GitHub Project Repository:** https://github.com/rajashekarpatha07/Valkey_chat.git

**Name:** https://www.linkedin.com/in/pasha23/
**GitHub Username:** : pasha2308
**LinkedIn Profile:** https://www.linkedin.com/in/pasha23/

**Name:** rajendar
**GitHub Username:** : rajander
**LinkedIn Profile:** https://www.linkedin.com/in/rajendar-gundam-881a5291/

---

## Problem Statement Selected

```txt
Chat System — Real-time messaging with presence and typing indicators

```

---

## Project Description

Valkey Chat is a real-time messaging system with AI-powered conversational memory. It combines three technologies to create a chat experience that remembers context across conversations.

* **What is the project about?** A real-time chat application where users can message each other and interact with an AI assistant that has persistent memory of past conversations.
* **Who is it for?** Teams and individuals who want an intelligent chat system where context is never lost — the AI remembers preferences, decisions, and past discussions.
* **What problem does it solve?** Traditional chatbots are stateless — they forget everything after each session. Valkey Chat uses Breeth AI's knowledge graph to persist conversational context, so the AI can recall relevant information from previous interactions.
* **How does it help the user?** Users get instant real-time messaging with presence tracking and typing indicators, plus an AI assistant that naturally uses memories from past conversations to provide more relevant and personalized responses.

---

## Approach

* **Understanding the problem:** Real-time chat requires low-latency message delivery, presence awareness, and typing indicators. Adding AI memory requires a system that can store and retrieve conversational context efficiently.
* **User flow:** User enters a username → joins a chat room → sends messages in real-time → AI assistant responds using context from current and past conversations → all interactions are stored as episodes in Breeth AI's knowledge graph.
* **Features built:**
  - Real-time messaging via WebSocket (Socket.IO)
  - User presence tracking (online/offline) using Valkey Sets
  - Typing indicators via Valkey Pub/Sub
  - Persistent conversational memory via Breeth AI REST API
  - AI-generated responses via Groq LLM enriched with Breeth memory context
* **How AI is used:**
  - **Breeth AI** stores every conversation as "episodes" in a knowledge graph, extracting entities, intents, and relationships. When a new message arrives, it searches for relevant past context using hybrid retrieval (BM25 + vector + graph traversal).
  - **Groq LLM** generates AI responses using the recent chat history combined with relevant memories retrieved from Breeth, making responses context-aware across sessions.
* **What makes this different:** The combination of Valkey for real-time infrastructure and Breeth AI for intent-aware memory creates a chat system where the AI doesn't just respond — it *remembers and reasons* over past conversations.

---

## Tech Stack and Tools Used

**Frontend:** React (Vite), Vanilla CSS with glassmorphism design
**Backend:** Node.js, Express, Socket.IO
**Database:** Valkey (Redis-compatible) for real-time data — messages, presence, pub/sub
**AI Tools/API:** Breeth AI (episodic memory + knowledge graph), Groq (LLaMA 3.1 8B for fast inference)
**Cloud/Deployment:** Local development
**Other Tools:** ioredis (Valkey client), socket.io-client

---

## Key Features

1. **Real-time messaging** — Instant message delivery across all connected clients via WebSocket + Valkey Pub/Sub
2. **Presence tracking** — Live online/offline user indicators using Valkey Sets, updated in real-time
3. **Typing indicators** — Animated "user is typing..." display via Valkey Pub/Sub channels
4. **Conversational memory (Breeth AI)** — Every conversation is stored as episodes in Breeth's knowledge graph; entities, intents, and relationships are extracted automatically
5. **Context-aware AI responses (Groq + Breeth)** — AI assistant responds using Groq LLM, enriched with relevant memories retrieved from Breeth's hybrid search (BM25 + vector + graph)
6. **Memory context tags** — AI responses display 🧠 memory tags showing which past facts influenced the response
7. **Multi-room support** — Users can join different chat rooms (General, Tech, Random)
8. **Dark glassmorphism UI** — Premium dark-mode design with glass effects, gradient accents, and smooth animations

---

## What is Working?

- Real-time message sending and receiving across multiple clients via Socket.IO + Valkey Pub/Sub
- User presence tracking with online/offline status updates in the sidebar
- Typing indicators that show when other users are typing
- Message persistence in Valkey with 24-hour TTL
- Breeth AI episode storage — conversations are sent to `POST /v1/episodes` for knowledge graph ingestion
- Breeth AI memory search — each new message triggers `POST /v1/search` to retrieve relevant past context
- Groq LLM AI responses with memory context injected into the system prompt
- Memory context tags displayed on AI response bubbles
- Multi-room chat support
- Full React frontend with component-based architecture

---

## What is Still in Progress?

- User authentication (currently username-only, no password)
- Message persistence beyond 24 hours (currently TTL-based in Valkey)
- File/image sharing in chat
- Mobile-responsive layout optimization
- Production deployment setup
- Rate limiting for Breeth AI API calls

---

## Screenshots or Demo

**Deployed Link:** N/A (local development)
**Demo Video Link:**
**Screenshots:**

---

## Challenges Faced

1. **Tailwind CDN v4 + Babel standalone conflict** — The latest Tailwind CDN uses ES module imports internally, which Babel standalone tried to transpile, causing a blank screen. Resolved by migrating to a proper Vite + React setup with vanilla CSS.
2. **Valkey Pub/Sub requires dedicated connections** — Learned that a Redis/Valkey client in subscribe mode cannot execute regular commands, requiring two separate client instances.
3. **Breeth AI API integration** — Working with a newer API that has limited community documentation; had to study the official docs and experiment with the episodes and search endpoints.
4. **Real-time state synchronization** — Ensuring presence updates, typing indicators, and messages stay consistent across multiple connected clients required careful event handling and deduplication.

---

## Learnings

1. **Valkey as a real-time backbone** — Learned how Valkey's Pub/Sub, Sets, and Lists can power an entire real-time chat infrastructure with minimal latency.
2. **Breeth AI's knowledge graph** — Understood how episodic memory works — storing conversations as episodes and retrieving relevant context via hybrid retrieval (BM25 + vector + graph traversal).
3. **Memory-augmented AI responses** — Learned how to combine a fast LLM (Groq) with a persistent memory layer (Breeth) to create AI that reasons over past conversations.
4. **Socket.IO + Valkey architecture** — Gained practical experience building a scalable real-time system where Valkey handles both storage and inter-process communication.

---

## Future Improvements

1. **Persistent user accounts** with authentication (JWT or OAuth)
2. **Valkey Streams** instead of Pub/Sub for guaranteed message delivery and consumer groups
3. **Rich media support** — images, files, code blocks with syntax highlighting
4. **Thread/reply support** — reply to specific messages
5. **Memory dashboard** — visualize the Breeth AI knowledge graph showing entities and relationships extracted from conversations
6. **Horizontal scaling** — use Valkey as the Socket.IO adapter for multi-server deployment
7. **Voice messages** with speech-to-text for Breeth memory ingestion

---

## Final Note

This project demonstrates how Valkey and Breeth AI complement each other in a real-time application. Valkey handles the "fast path" — instant message delivery, presence, and typing indicators via Pub/Sub. Breeth AI handles the "smart path" — building a persistent knowledge graph from conversations that the AI can reason over. Together, they create a chat system where nothing is forgotten and every response is informed by history.
