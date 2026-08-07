# 📖 Aetherium Archive — Dark Fantasy Library Management System

A fully offline, frontend-only Library Management System with a **dark fantasy manhwa** aesthetic — glassmorphism cards, glowing neon accents, and cinematic motion. Built with pure HTML5, CSS3, and vanilla JavaScript. No backend, no database server, no build tools — just open `index.html` or deploy to GitHub Pages.

---

## ✨ Features

- **Role-based auth** — Admin, Librarian, and Student logins with session persistence and "remember me"
- **Dashboard** — animated stat counters, a 7-day circulation bar chart, a genre donut chart, and a live activity timeline
- **Book catalog** — add/edit/delete, search, filter by genre & availability, sort, grid/table views, JSON import/export, favorites
- **Member registry** — full CRUD, per-member borrow history, status tracking
- **Borrow & return** — member + book picker, borrow-limit enforcement, due dates, digital receipts, overdue detection
- **History** — searchable/filterable circulation log with JSON export
- **Settings** — library branding, theme accent, circulation rules, full backup/restore, database reset
- **Premium UX** — splash screen, floating particles, ripple buttons, toast notifications, confirm dialogs, skeleton-ready empty states, scroll reveals, undo-delete, auto-saved registration draft, keyboard shortcut (`/` to search)

All data is stored in the browser via **LocalStorage** — nothing ever leaves the device.

---

## 📁 Folder Structure

```
/
├── index.html          Landing page + splash screen
├── login.html           Role-based sign in
├── register.html        New account registration
├── dashboard.html        Stats, charts, activity feed
├── books.html            Book catalog & management
├── members.html          Member registry
├── borrow.html           Issue a book
├── return.html           Return a book
├── history.html          Circulation logs
├── profile.html          Account profile
├── settings.html         Library configuration
│
├── css/
│   ├── style.css          Core theme, layout, components
│   ├── dashboard.css      Widgets: stats, charts, timelines
│   └── animations.css     Keyframes & motion
│
├── js/
│   ├── storage.js         LocalStorage data layer ("database")
│   ├── auth.js             Login / register / session / roles
│   ├── app.js               Shared UI: particles, toasts, sidebar, ripple
│   ├── books.js             Book catalog logic
│   ├── members.js           Member registry logic
│   ├── borrow.js            Issue & return logic
│   └── history.js           Circulation history logic
│
├── assets/
│   ├── images/
│   ├── icons/
│   └── backgrounds/
│
└── README.md
└── architecture.md

```

---

## 🚀 Installation

1. Download or clone this folder.
2. Open `index.html` directly in a browser — that's it. No `npm install`, no server.

## 🌐 Deploying to GitHub Pages

1. Create a new GitHub repository and push this entire folder to it.
2. Go to **Settings → Pages**.
3. Under **Source**, select the `main` branch and `/ (root)` folder.
4. Save — your site will be live at `https://<your-username>.github.io/<repo-name>/`.

No environment variables, secrets, or backend services are required.

---

## 🔑 Demo Accounts

| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `admin123` |
| Librarian | `librarian` | `lib123` |
| Student | `student` | `student123` |

---

## 🎨 Customization

- **Colors** — edit the CSS variables at the top of `css/style.css` (`--bg`, `--accent`, `--gold`, `--purple`, `--danger`).
- **Fonts** — swap the Google Fonts import at the top of `css/style.css`.
- **Library name & branding** — go to **Settings** (admin account) to rename the archive and change its accent color live.
- **Seed data** — edit the `seedIfEmpty()` function in `js/storage.js` to change the starting books/members.
- **Borrow rules** — adjust borrow limits and loan duration from **Settings**.

---

## 🔒 Data & Privacy

Every byte of data — accounts, books, members, and borrow history — lives in your browser's `localStorage`. Clearing your browser storage will reset the archive to its seed data (or use **Settings → Reset Database**). Use **Settings → Export All Data** regularly if you want a portable backup.

---

## 🛠 Future Improvements

- Optional cloud sync adapter (opt-in, bring-your-own-backend)
- Barcode/ISBN scanning via device camera
- Multi-branch / multi-library support
- Fine calculation for overdue books
- Full PWA offline caching via a service worker

---

## 📄 License

This project is provided as-is for educational and personal use. The "Aetherium Archive" name, theme, and all sample book titles are original and not affiliated with any existing manhwa, novel, or franchise.
