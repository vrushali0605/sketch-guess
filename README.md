# SketchGuess - Real-time Multiplayer Drawing Game

SketchGuess is a fast-paced, multiplayer drawing and guessing game. Players take turns drawing a secret word while others guess it in real-time. Built with a modern full-stack approach, it features seamless synchronization and a polished user interface.

## 🚀 Key Features

- **Real-time Multiplayer:** Instant synchronization of drawing and chat using WebSockets.
- **Turn-based Logic:** Automated round management where players take turns as the drawer.
- **Smart Hints:** Automatic letter hints revealed at specific time intervals to keep the game moving.
- **Interactive Tools:** Full drawing suite with color palette, brush size adjustment, and eraser.
- **Leaderboard:** Dynamic scoring system with an end-game podium and confetti celebration.
- **Responsive UI:** A clean, professional layout optimized for desktop browsers.

## 🛠️ Tech Stack

- **Frontend:** Next.js (App Router), TypeScript, Socket.io-client, Canvas API, Vanilla CSS.
- **Backend:** Node.js, Express, Socket.io, TypeScript.
- **Animations:** Canvas-confetti, CSS transitions.

## 🚦 How to Run

### 1. Setup the Server
```bash
cd sketch-guess-server
npm install
npm run dev
```
*The server will start on port 3001.*

### 2. Setup the Client
```bash
cd sketch-guess-client
npm install
npm run dev
```
*The client will start on port 3000.*

---
