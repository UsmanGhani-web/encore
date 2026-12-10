# Encore — Enterprise Event Management & Exhibition Platform

[![Build](https://img.shields.io/badge/build-passing-brightgreen)](#)
[![License](https://img.shields.io/badge/license-MIT-blue)](#)
[![Deploy](https://img.shields.io/badge/deploy-Cloudflare%20Workers-orange)](https://encore.workers.dev)

> Enterprise-grade event management operating system for global summits, 3D interactive exhibition halls, digital holographic delegate badges, and real-time booth reservation.

---

## 📌 Overview

Encore is an all-in-one event and exhibition operating system tailored for conference organizers, enterprise exhibitors, corporate sponsors, and attendees. It eliminates fragmented spreadsheets and third-party ticketing platforms by unifying ticket sales, 3D spatial floor mapping, live QR admission scanning, and B2B matchmaking into one high-performance platform.

---

## ✨ Features

- 🎟️ **Instant Ticket Checkout & Holographic Badges**: Animated receipt printer with download/print pass generation.
- 🗺️ **Interactive 3D Venue & Booth Selection**: Real-time booth reservation with dynamic status and floor plan navigation.
- 📱 **QR Admission Scanner**: Fast on-site attendee verification with camera stream and instant validation.
- 👥 **Four-Tier Role-Based Access Control**: Dedicated interfaces for Admin, Organizer, Exhibitor, and Attendee.
- 💳 **Omnichannel Multi-Gateway Payments**: Card payments, instant wire transfers, and digital wallets.
- 🔒 **Zero-Trust Security**: No sensitive tokens or OTP credentials stored in localStorage; secure cookie authentication.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS v4, Framer Motion, Lucide Icons |
| 3D Visualization | Three.js, React Three Fiber, Drei |
| Charts & Analytics | Recharts |
| Backend API | Cloudflare Workers / Node.js Express 5 |
| Database | MongoDB Atlas (Mongoose 9 / Node MongoDB Driver) |
| Transactional Mail | Nodemailer / Cloudflare MailChannel API |
| Authentication | JWT (httpOnly refresh cookies), Google OAuth 2.0 |

---

## 📁 Project Structure

```
encore/
├── client/                     # Vite + React frontend application
│   ├── public/                 # Static public assets served at root
│   │   ├── favicon.png         # Platform favicon
│   │   ├── robots.txt          # Crawler rules & sitemap declaration
│   │   ├── sitemap.xml         # Machine-readable XML sitemap for search engines
│   │   ├── llms.txt            # GEO project facts for AI search agents (ChatGPT/Perplexity)
│   │   ├── manifest.json       # Progressive Web App (PWA) manifest
│   │   └── _redirects          # Cloudflare SPA fallback routing rule
│   ├── src/
│   │   ├── components/         # Modular UI components (Badge, Scanner, 3D, Cards)
│   │   ├── context/            # React contexts (AuthContext, CartContext)
│   │   ├── hooks/              # Reusable state & data hooks
│   │   ├── layouts/            # Shells (AppShell, DashboardLayout)
│   │   ├── lib/                # API client, formatting, and SEO component
│   │   ├── pages/              # Views (admin, organizer, exhibitor, attendee, public)
│   │   └── router/             # Role-based route definitions
│   ├── index.html              # Single page entry point with canonical links
│   └── vite.config.js          # Vite build & development proxy configuration
├── server/                     # Backend API service
│   ├── src/
│   │   ├── config/             # Database and environment configurations
│   │   ├── controllers/        # Route controllers (admin, auth, events, booths, etc.)
│   │   ├── middleware/         # Security, JWT auth verification, error handlers
│   │   ├── models/             # Mongoose schemas (User, Event, Booth, AuditLog)
│   │   ├── routes/             # RESTful API route declarations
│   │   └── services/           # Background email, OTP, and audit log handlers
│   ├── server.js               # Application bootstrap
│   └── .env.example            # Environment variables blueprint
├── README.md                   # Complete repository documentation
└── .gitignore                  # Git excluded files and secrets
```

---

## ✅ Prerequisites

Make sure the following software and accounts are ready on your workstation:

- **Node.js**: `>= 20.0.0`
- **npm**: `>= 10.0.0`
- **Cloudflare account**: Free account (for Worker deployment)
- **MongoDB Atlas account**: Free M0 Sandbox cluster
- **Wrangler CLI**: Installed globally or executed via `npx wrangler`

---

## 🚀 Local Setup

Follow these exact steps to run the complete project locally from scratch:

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-org/encore.git
   cd encore
   ```

2. **Install all dependencies**:
   ```bash
   # Install server dependencies
   cd server && npm install

   # Install client dependencies
   cd ../client && npm install
   ```

3. **Configure environment variables**:
   Create a `.env` file in `server/`:
   ```bash
   cd ../server
   cp .env.example .env
   ```

   **⚠️ Never commit `.env` to version control. Keep your credentials secret.**

   Sample `.env` contents:
   ```env
   NODE_ENV=development
   PORT=4000
   MONGO_URI=mongodb+srv://encore_user:SecretPassword123@cluster0.kr5s4nl.mongodb.net/encore?retryWrites=true&w=majority
   JWT_SECRET=super_secret_jwt_key_at_least_32_characters_long
   CLIENT_ORIGIN=http://localhost:5173
   CLIENT_URL=http://localhost:5173
   PUBLIC_API_URL=http://localhost:4000
   ```

4. **Seed the database**:
   Populate initial admin accounts, organizers, demo events, and exhibition booths:
   ```bash
   npm run seed
   ```

5. **Run the backend**:
   ```bash
   # From server directory
   npm run dev
   ```

6. **Run the frontend**:
   Open a second terminal window:
   ```bash
   cd client
   npm run dev
   ```

7. **Open in browser**:
   Navigate to [http://localhost:5173](http://localhost:5173)

---

## 🔐 Environment Variables

| Variable | Required | Description | Example |
|---|---|---|---|
| `MONGO_URI` | Yes | MongoDB Atlas connection URI | `mongodb+srv://user:pass@cluster.mongodb.net/encore` |
| `JWT_SECRET` | Yes | High-entropy string for HMAC SHA-256 tokens | `d3f0449a888c7fbe8b556f89021...` |
| `NODE_ENV` | Yes | Runtime environment flag | `development` / `production` |
| `PORT` | No | Server port (defaults to 4000) | `4000` |
| `CLIENT_ORIGIN` | Yes | CORS allowed frontend origins | `http://localhost:5173` |
| `CLIENT_URL` | Yes | Client web URL for email verification | `http://localhost:5173` |
| `PUBLIC_API_URL` | Yes | Public API endpoint base URL | `http://localhost:4000` |
| `SMTP_HOST` | No | SMTP mailing host | `smtp.gmail.com` |
| `SMTP_PORT` | No | SMTP port | `587` |
| `SMTP_USER` | No | SMTP authentication user | `notifications@encore.dev` |
| `SMTP_PASS` | No | SMTP application password | `abcd-efgh-ijkl-mnop` |
| `GOOGLE_CLIENT_ID`| No | Google OAuth 2.0 Web Client ID | `411909...apps.googleusercontent.com` |

---

## 🗄️ Database Setup (MongoDB Atlas)

1. Create a free **M0 Sandbox** cluster at [MongoDB Cloud](https://cloud.mongodb.com/).
2. Under **Database Access**, create a user with `Read and write to any database` privilege.
3. Under **Network Access**, click **Add IP Address** and whitelist `0.0.0.0/0` for development.
4. Click **Connect** → **Drivers (Node.js)** → Copy connection string.
5. Paste connection string into `server/.env` as `MONGO_URI`.
6. Run database seeding script:
   ```bash
   cd server
   npm run seed
   ```

---

## ☁️ Deploy to Cloudflare

Deploy both frontend static assets and backend endpoints to Cloudflare:

1. **Sign in to Cloudflare**:
   ```bash
   npx wrangler login
   ```

2. **Add sensitive secrets to Cloudflare**:
   ```bash
   npx wrangler secret put MONGODB_URI
   npx wrangler secret put JWT_SECRET
   ```

3. **Deploy application**:
   ```bash
   # From root or client directory
   npm run deploy
   ```

4. **Live URL**:
   Your application will be live at: `https://encore.workers.dev`

5. **Custom Domain Setup**:
   To bind your own domain (e.g. `encore.events`):
   - In Cloudflare Dashboard, navigate to **Workers & Pages** → Select your project.
   - Go to **Settings** → **Domains & Routes** → Click **Add Custom Domain** and enter your domain name.

---

## 🧪 Testing / Verify

Run complete verification commands:

```bash
# 1. Run unit and integration test suites
cd server && npm test

# 2. Compile frontend production bundle
cd ../client && npm run build

# 3. Preview built production bundle locally
npm run preview
```

**3 Manual Smoke Tests:**
1. **Attendee Registration & OTP**: Visit `http://localhost:5173/register`, create attendee account, verify OTP, and access dashboard.
2. **Ticket Purchase & Badge Verification**: Visit `http://localhost:5173/events`, add pass to cart, checkout, and confirm receipt printer modal opens with pass details.
3. **Admin Diagnostic Center**: Sign in as admin, visit `http://localhost:5173/admin/debug`, run API probes and verify all 10 endpoints respond with status `ok` under 500ms.

---

## 📜 Available Scripts

| Command | Working Directory | What it does |
|---|---|---|
| `npm run dev` | `client/` | Starts Vite dev server on port 5173 |
| `npm run build` | `client/` | Creates minified production bundle in `dist/` |
| `npm run preview` | `client/` | Serves `dist/` production bundle locally |
| `npm run dev` | `server/` | Boots API with auto-reloading file watch |
| `npm start` | `server/` | Runs API in standard production mode |
| `npm test` | `server/` | Runs all Vitest test suites |
| `npm run seed` | `server/` | Seeds complete test users, events, and booths |

---

## 🐛 Troubleshooting

1. **MongoDB Connection Timeout**:
   - *Cause*: Workstation IP is not whitelisted in MongoDB Atlas.
   - *Fix*: In Atlas Dashboard → **Network Access** → add `0.0.0.0/0`.
2. **Wrangler Command Not Found**:
   - *Cause*: Wrangler is not in the system PATH.
   - *Fix*: Prefix commands with `npx`, e.g. `npx wrangler dev`.
3. **CORS Error in Browser Console**:
   - *Cause*: Request origin mismatch with server whitelist.
   - *Fix*: Ensure `CLIENT_ORIGIN` in `server/.env` includes `http://localhost:5173`.
4. **Environment Variables Not Loading in Cloudflare**:
   - *Cause*: Secret not injected into worker context.
   - *Fix*: Add local variables to `.dev.vars` file for local worker runs, or use `npx wrangler secret put`.

---

## 🤝 Contributing

1. Fork the repository and create your feature branch: `git checkout -b feature/amazing-feature`
2. Commit your modifications with meaningful messages: `git commit -m 'feat: add interactive floor map'`
3. Push to your branch and submit a Pull Request to `main`.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

## 👤 Author

- **Encore Global Team**
- Website: [http://localhost:5173](http://localhost:5173)
- GitHub: [@encore-platform](https://github.com/encore-platform)
- Email: `hello@encore.events`

---

### ✅ Fresh Setup Checklist

- [ ] Repository cloned locally (`git clone ...`)
- [ ] Dependencies installed in `server/` and `client/` (`npm install`)
- [ ] `.env` created in `server/` with valid `MONGO_URI` and `JWT_SECRET`
- [ ] Atlas Network Access includes local IP or `0.0.0.0/0`
- [ ] Database seeded successfully (`npm run seed`)
- [ ] Backend running and accessible on port 4000
- [ ] Frontend running and accessible at `http://localhost:5173`
- [ ] Tested `/admin/debug` health checks
- [ ] Ready for Cloudflare deployment (`npm run deploy`)
