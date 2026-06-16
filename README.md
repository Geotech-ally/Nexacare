# NexaCare

> A comprehensive full-stack healthcare management application with a modern React frontend and Django REST API backend.

**Status**: In Development | **License**: See [LICENSE](LICENSE)

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Repository Structure](#repository-structure)
- [Quick Start](#quick-start)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [Troubleshooting](#troubleshooting)
- [Documentation](#documentation)
- [Contributing](#contributing)

## 📌 Overview

NexaCare is a monorepo application designed to streamline healthcare management. It features:

- 🏥 Patient management and appointment scheduling
- 👥 Role-based access control
- 📊 Financial and billing management
- 🔐 Secure authentication
- ⚡ Fast, responsive user interface

## 🛠 Tech Stack

- **Frontend**: React 18 + Vite + Context API
- **Backend**: Django + Django REST Framework
- **Database**: SQLite (development)
- **Package Manager**: npm + pip

## 📂 Repository Structure

This is a **monorepo** containing both frontend and backend applications:

- `frontend/` — React + Vite frontend application
- `backend/` — Django backend API and server  
- `docs/` — Project documentation and migration notes
- `package.json` — Root orchestrator for running both apps together

### Directory Layout

```
NexaCare/
├── backend/                    # Django backend
│   ├── manage.py
│   ├── requirements.txt
│   ├── settings.py
│   ├── urls.py
│   ├── wsgi.py
│   ├── apps.py
│   ├── admin.py
│   ├── models.py
│   ├── serializers.py
│   ├── views.py
│   ├── run.py
│   └── __init__.py
├── frontend/                   # React + Vite frontend
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   ├── main.jsx
│   ├── App.jsx
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── services/
│   ├── styles/
│   ├── utils/
│   └── legacy/
├── docs/                       # Documentation
│   ├── MIGRATION_GUIDE.md
│   ├── readme.md
│   └── users.md
├── LICENSE
├── package.json               # Root package config
└── .gitignore
```

## ⚡ Quick Start

```bash
# 1. Clone the repository
git clone <repository-url>
cd NexaCare

# 2. Install dependencies
npm install --prefix frontend
pip install -r backend/requirements.txt

# 3. Start development servers
npm run dev
```

Done! Open [http://localhost:5173](http://localhost:5173) in your browser.

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

| Requirement | Version | Download |
|------------|---------|----------|
| Node.js | 16+ | [nodejs.org](https://nodejs.org) |
| npm | 8+ | Comes with Node.js |
| Python | 3.8+ | [python.org](https://www.python.org/downloads) |
| Git | Latest | [git-scm.com](https://git-scm.com) |

**Verify your installation:**

```bash
node --version    # Should be 16+
npm --version     # Should be 8+
python --version  # Should be 3.8+
git --version     # Should be 2.x+
```

## 🚀 Getting Started

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd NexaCare
```

### Step 2: Install Frontend Dependencies

```bash
npm install --prefix frontend
```

### Step 3: Set Up Python Virtual Environment

**Windows:**

```bash
py -m venv venv
venv\Scripts\activate
```

**macOS/Linux:**

```bash
python3 -m venv venv
source venv/bin/activate
```

### Step 4: Install Backend Dependencies

With your virtual environment activated:

```bash
pip install -r backend/requirements.txt
```

### Step 5: Run Both Applications

From the repository root:

```bash
npm run dev
```

**Success!** You should see:
- ✅ Frontend running at [http://localhost:5173](http://localhost:5173)
- ✅ Backend running at [http://localhost:8000](http://localhost:8000)

## 📝 Available Scripts

### Root Level Commands

```bash
npm run dev              # Start both frontend and backend concurrently
npm run frontend         # Start only the frontend development server
npm run backend          # Start only the backend development server
npm install:frontend    # Install frontend dependencies
npm install:backend     # Install backend dependencies
```

## ⚙️ Configuration

### Frontend Configuration

The frontend uses **Vite** for fast development and optimized builds.

**Config File**: `frontend/vite.config.js`

Key settings:
- Dev server port: 5173
- Build output: `dist/`
- API base URL: Configured in `frontend/services/api.js`

### Backend Configuration

The backend runs on **Django** with REST API endpoints.

**Config File**: `backend/settings.py`

Key components:
- **Models** (`backend/models.py`) — Database schema definitions
- **Views** (`backend/views.py`) — API endpoint handlers
- **Serializers** (`backend/serializers.py`) — Data validation and transformation
- **URLs** (`backend/urls.py`) — API route definitions
- **Admin** (`backend/admin.py`) — Django admin interface

### Environment Variables

Create a `.env` file in the root directory for local configuration:

```env
# Backend
DEBUG=True
SECRET_KEY=your-secret-key-here
DATABASE_URL=sqlite:///db.sqlite3

# Frontend
VITE_API_URL=http://localhost:8000
```

**⚠️ Never commit `.env` files to version control!**

## ✅ Best Practices

- The root `package.json` uses `concurrently` to manage both servers
- Local environment variables should always be in `.env` files (not tracked by Git)
- Database files (`.db`, `.sqlite3`) should never be committed
- Python cache files (`__pycache__/`, `*.pyc`) should never be committed
- Use the Python virtual environment for all backend development

## 📋 Setup Verification Checklist

Use this checklist to verify your setup is complete:

- [ ] Repository cloned successfully
- [ ] `npm install --prefix frontend` completed without errors
- [ ] Python virtual environment created and activated
- [ ] `pip install -r backend/requirements.txt` completed without errors
- [ ] Both `frontend/package.json` and `backend/requirements.txt` present
- [ ] `npm run dev` runs without errors
- [ ] Frontend accessible at [http://localhost:5173](http://localhost:5173)
- [ ] Backend API accessible at [http://localhost:8000](http://localhost:8000)
- [ ] Can navigate between pages in the frontend
- [ ] Backend admin panel accessible at [http://localhost:8000/admin](http://localhost:8000/admin)

## 📚 Documentation

For detailed information, see the documentation files:

| Document | Purpose |
|----------|---------|
| [MIGRATION_GUIDE.md](docs/MIGRATION_GUIDE.md) | Upgrade and migration instructions |
| [Setup Documentation](docs/readme.md) | Detailed setup and configuration guide |
| [User Guide](docs/users.md) | User roles, permissions, and features |

## 🔧 Troubleshooting

### ❌ Port Already in Use

If ports 5173 or 8000 are already in use:

**Frontend (port 5173):**
- Edit `frontend/vite.config.js` and change the `port` setting

**Backend (port 8000):**
- Edit `backend/settings.py` or run: `python manage.py runserver 8001`

### ❌ Python Command Not Found

If `py` command is not available on your system:

```bash
# Use python instead
python -m venv venv
python -m pip install -r backend/requirements.txt

# Or use python3
python3 -m venv venv
python3 -m pip install -r backend/requirements.txt
```

### ❌ Frontend Module Not Found

Clear npm cache and reinstall dependencies:

```bash
cd frontend
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
cd ..
```

### ❌ Backend Module Not Found

Ensure your Python virtual environment is activated and reinstall:

```bash
# Activate virtual environment first
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate

# Then reinstall with force
pip install --force-reinstall -r backend/requirements.txt
```

### ❌ Changes Not Reflecting

**Frontend:** Vite usually hot-reloads, but try hard refresh (Ctrl+Shift+R or Cmd+Shift+R)

**Backend:** Restart the development server with `npm run backend`

### ❌ Database Issues

To reset the database:

```bash
# Windows
rm backend\db.sqlite3

# macOS/Linux
rm backend/db.sqlite3

# Then reinitialize
cd backend
python manage.py migrate
python manage.py createsuperuser
cd ..
```

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Create a feature branch (`git checkout -b feature/amazing-feature`)
2. Commit your changes (`git commit -m 'Add amazing feature'`)
3. Push to the branch (`git push origin feature/amazing-feature`)
4. Open a Pull Request

For detailed contribution guidelines and best practices, see the documentation in the `docs/` folder.

### Development Workflow

- Frontend changes: Use `npm run frontend` for frontend-only development
- Backend changes: Use `npm run backend` for backend-only development
- Full stack: Use `npm run dev` for simultaneous frontend and backend development

## 📄 License

This project is licensed under the terms specified in the [LICENSE](LICENSE) file.
