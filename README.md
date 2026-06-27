# Fintech API Honeypot & Analytics Dashboard

This project is a local-first security tool built using the **MERN stack** (MongoDB, Express, React, Node) to study how honeypots detect and mitigate application-layer threats. It emulates common financial APIs (UPI transfers, wallet balances, and auth endpoints) to absorb automated traffic, log request details, and slow down scanners.

---

## Why this is used

Standard firewalls block malicious IPs immediately, signaling to scanners that they’ve been detected and prompting them to rotate IPs. This honeypot serves realistic JSON response schemas to keep attackers probing, captures their payloads (credential stuffing, SQL injection, scanners) in a telemetry database, and utilizes a tarpit to exhaust their connection resources.

---

## Core Features

### 🚀 The Trap (Tarpit Middleware)
This is the coolest part of the project. If a client starts scanning endpoints or tries to brute-force credentials, the backend doesn't just say "429 Too Many Requests" and terminate. Instead, it injects an **exponential latency delay** (tarpitting). The first few requests are fast, but as the hits keep coming, the response delay climbs all the way up to **30 seconds**! This holds their connection threads open, ties up their local socket resources, and completely ruins their automated scripting tools. 

### 🎨 Vibrant Dashboard
I decided to skip the cliché neon-green-on-black "matrix" hacker theme. Instead, I built a super clean, bright, and colorful SOC dashboard using **React**, **Tailwind CSS**, and **Lucide icons**. It maps out the attack statistics in real-time, displays hourly scan timelines using **Recharts**, and visualizes exactly which routes are getting slammed the most. 

### 📝 Attack Logging (DB Telemetry)
The Express backend captures everything about the attacker's request: their source IP (resolving spoofed proxies via header analysis), HTTP methods, request headers, query strings, and raw JSON payloads. It sanitizes and writes them straight to **MongoDB** (with a fallback in-memory cache if the database is offline) so you can review their injection strings or credentials.

---

## How to run it locally

Make sure you have [Node.js](https://nodejs.org/) installed. Having [MongoDB](https://www.mongodb.com/try/download/community) running locally is recommended, but not strictly required (the server will auto-detect if MongoDB is down and run in **In-Memory fallback mode** so the dashboard still works!).

### 1. Setup the Backend
Open a terminal in the root directory:
```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Start the server (runs on port 5000)
npm start
```

### 2. Setup the Frontend
Open a new terminal window:
```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start the Vite dev server (runs on port 5173)
npm run dev
```

Open your browser and navigate to `http://localhost:5173`. 

*Tip: If you want to see live logs appear immediately on the dashboard stream, run `node seed.js` inside the `backend` folder to generate a batch of mock hacker hits!*
