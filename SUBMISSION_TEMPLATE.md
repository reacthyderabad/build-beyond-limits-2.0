# Project Name

Interview Royale – AI-Powered Real-Time Hiring Battle Arena Powered by Valkey

---

## Attendee/Team Details

**Team Name:** Interview Royale

**Name:** Navya Myadarapu
**GitHub Username:** Navya07-18
**LinkedIn Profile:** https://www.linkedin.com/in/navya-myadarapu-a14920303/

**Name:** H. Pruthvi Raj
**GitHub Username:** puthviraj2114
**LinkedIn Profile:** www.linkedin.com/in/harsurpruthviraj

**Name:** G. Sreehitha
**GitHub Username:** sreehitha0408
**LinkedIn Profile:** https://www.linkedin.com/in/sreehitha-govardhanagiri-b93918303?utm_source=share_via&utm_content=profile&utm_medium=member_android

**GitHub Project Repository:** https://github.com/Navya07-18/Interview-Royale

---

## Problem Statement Selected

Problem Statement #61

Kahoot-like Quiz Game — Build a real-time multiplayer quiz game using Valkey for game state, player scores, leaderboards, and pub/sub for live question broadcasting.

---

## Project Description

Interview Royale is an AI-powered real-time hiring battle arena built on top of the Kahoot-style multiplayer game challenge. Instead of general trivia questions, participants compete in interview-focused challenges covering Aptitude, Data Structures & Algorithms, DBMS, Operating Systems, Computer Networks, and HR rounds.

The platform helps students, job seekers, and placement aspirants evaluate their skills in a competitive environment while receiving instant rankings and performance insights.

Valkey serves as the real-time engine powering synchronization, leaderboards, player sessions, caching, and anti-cheat mechanisms.

---

## Approach

We approached the Kahoot-style multiplayer quiz challenge by adapting it to solve a real-world problem: interview preparation and hiring readiness.

Our design focuses on creating an engaging competitive experience where multiple participants can join a battle room, answer synchronized interview questions, and compete on a live leaderboard.

The user flow consists of:

1. Creating or joining a battle room.
2. Participating in real-time interview rounds.
3. Receiving synchronized questions.
4. Submitting answers within a time limit.
5. Viewing live rankings.
6. Receiving AI-powered explanations and performance analysis.

To enhance the experience, we integrated Valkey's real-time capabilities and AI-generated interview content, making the platform both educational and engaging.

---

## Tech Stack and Tools Used

**Frontend:** React, Vite, Tailwind CSS, Socket.IO Client

**Backend:** FastAPI, Python

**Database:** Valkey

**AI Tools/API:** Gemini API / OpenAI API

**Cloud/Deployment:** Docker, Docker Compose

**Other Tools:** GitHub, Postman, Antigravity, VS Code

---

## Key Features

1. Real-time multiplayer interview battles
2. Live leaderboard powered by Valkey Sorted Sets
3. Synchronized question delivery using Valkey Pub/Sub
4. Session persistence using Valkey Sessions
5. AI-generated interview questions
6. AI-powered answer explanations
7. Skill-gap analysis dashboard
8. Anti-cheat rate limiting
9. Performance analytics and ranking system

---

## What is Working?

* Room creation and joining
* Multiplayer battle flow
* Real-time leaderboard updates
* Valkey integration
* Question synchronization
* Session management
* Quiz timer and scoring system

---

## What is Still in Progress?

* Advanced analytics dashboard
* Enhanced AI feedback system
* Additional interview categories
* Recruiter view and reporting
* Improved UI polish and animations

---

## Screenshots or Demo

**Deployed Link:** To be added

**Demo Video Link:** To be added

**Screenshots:** To be added

---

## Challenges Faced

* Designing a scalable real-time multiplayer architecture
* Managing synchronized gameplay across multiple users
* Integrating Valkey services effectively
* Ensuring low-latency leaderboard updates
* Balancing AI features with real-time performance requirements

---

## Learnings

* Real-time systems design using Valkey
* Pub/Sub communication patterns
* Sorted Sets for ranking systems
* Session management strategies
* Building multiplayer applications
* Integrating AI into interactive platforms
* Team collaboration using Git and GitHub workflows

---

## Future Improvements

* Recruiter and company dashboards
* Placement drive management
* Coding challenge rounds
* Voice-based HR interview rounds
* Adaptive difficulty engine
* Campus-wide tournaments
* Advanced hiring analytics

---

## Final Note

Interview Royale demonstrates how Valkey can power large-scale real-time competitive assessment platforms. By transforming a traditional Kahoot-style multiplayer quiz game into an interview preparation arena, we showcase practical applications of Valkey's Pub/Sub, Sorted Sets, Session Management, Caching, and Rate Limiting capabilities in a modern educational and hiring-focused environment.
