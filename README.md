# QuickSign — Demo Edition

A full-stack user management app with **JSON file storage** (no MySQL, no Twilio, no Mailgun).
Built for quick demo

---

## 🔑 Demo Credentials

| Role     | Email                    | Password    |
|----------|--------------------------|-------------|
| Admin    | admin@quicksign.com      | Admin1234!  |

> The Admin can create Employee and Admin accounts from the dashboard.

---

## 🚀 Run Locally

### 1. Install
```bash
# From the project root
npm run install:all
```

### 2. Seed the admin account (run once)
```bash
cd server && node db/seed.js
```
This generates a fresh bcrypt hash for `admin@quicksign.com / Admin1234!` and writes `data.json`.

### 3. Start (both server + client)
```bash
# Back in the project root
cd ..
npm run dev
```

- **Client** → http://localhost:5173  
- **Server** → http://localhost:8080

---

## 📱 How the Demo Flow Works

Because there's no real email or SMS service, verification tokens and OTP codes are shown **directly on screen** instead of being sent.

### Signing up as a new User:
1. Go to `/signup` and fill in the form
2. After submitting, a **demo verify link** is shown on the VerifyEmail page — click it
3. After email is verified, a **demo OTP code** is shown on the VerifyPhone page — type it in
4. You're in!

### Signing in as Admin (instant):
1. Go to `/signin`
2. Use `admin@quicksign.com` / `Admin1234!`
3. Lands directly on the Admin Dashboard — no verification needed

---

## 🗂 Project Structure

```
QuickSign/
├── server/
│   ├── db/
│   │   ├── jsonDb.js       ← JSON database engine (replaces MySQL)
│   │   └── data.json       ← The actual data file (auto-created if missing)
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── routes/
│   │   └── auth.js         ← All 15 API routes
│   ├── index.js
│   ├── package.json
│   └── .env
│
├── client/
│   ├── src/
│   │   ├── api/axios.js
│   │   ├── components/
│   │   │   ├── Header.jsx       ← Shared responsive header (6 variants)
│   │   │   ├── Footer.jsx       ← Shared footer (full / minimal)
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── styles.js        ← Shared CSS constants
│   │   └── pages/
│   │       ├── HomePage.jsx
│   │       ├── About.jsx
│   │       ├── Contact.jsx
│   │       ├── Signup.jsx
│   │       ├── Signin.jsx
│   │       ├── VerifyEmail.jsx
│   │       ├── VerifyPhone.jsx
│   │       ├── Dashboard.jsx
│   │       ├── EmployeeDashboard.jsx
│   │       └── AdminDashboard.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── package.json            ← Root scripts (concurrently)
└── README.md
```

---

## ☁️ Deploy to Render

Render hosts both the Node server and serves the built React client.

### Step 1 — Push to GitHub
```bash
git init
git add .
git commit -m "QuickSign demo"
git remote add origin https://github.com/YOUR_USERNAME/quicksign-demo.git
git push -u origin main
```

### Step 2 — Create a Web Service on Render
1. Go to https://render.com → **New → Web Service**
2. Connect your GitHub repo
3. Set these fields:

| Field            | Value                        |
|------------------|------------------------------|
| **Root Dir**     | *(leave blank)*              |
| **Build Command**| `npm run install:all && cd server && node db/seed.js && cd .. && npm run build` |
| **Start Command**| `npm run server`             |
| **Node Version** | 18                           |

### Step 3 — Set Environment Variables on Render
In the Render dashboard → **Environment**:

| Key          | Value                              |
|--------------|------------------------------------|
| `PORT`       | `8080`                             |
| `CLIENT_URL` | `https://your-app.onrender.com`    |
| `JWT_SECRET` | *(any long random string)*         |
| `NODE_ENV`   | `production`                       |

### Step 4 — Deploy
Click **Deploy**. Done. ✅

> **Note on data persistence:** Render's free tier has an ephemeral filesystem —
> `data.json` resets on each deploy/restart. For persistent data on Render,
> upgrade to a paid plan or switch to Render's free PostgreSQL + the pg adapter.
> For demos this is fine.

---

## 🌐 Deploy to GitHub Pages (client only)

If you only want to deploy the **frontend** as a static site (the API would need to be hosted separately):

```bash
cd client
npm run build
# Then push the dist/ folder to gh-pages branch, or use GitHub Actions
```

Update `client/src/api/axios.js` to point at your hosted API:
```js
const api = axios.create({ baseURL: 'https://your-api.onrender.com/api' });
```

---

## 🔧 Upgrading from Demo to Production

When you're ready for real email/SMS:

1. **Email** — Install `mailgun.js` and restore `server/utils/mailer.js`
2. **SMS** — Install `twilio` and call `twilioClient.messages.create(...)` in the send-otp route
3. **Database** — Swap `jsonDb.js` for the original `db/index.js` (MySQL) or add a `pg` adapter for PostgreSQL
4. Remove the `demo_verify_token` and `demo_otp` fields from API responses

---

## 📐 Responsive Breakpoints

| Breakpoint | Layout                                     |
|------------|--------------------------------------------|
| > 768px    | Full desktop layout, sidebar always visible |
| 641–768px  | Tablet — adjusted padding, grid reflows    |
| ≤ 640px    | Mobile — hamburger menu, stacked layouts   |
| ≤ 400px    | Small phone — tighter padding              |
