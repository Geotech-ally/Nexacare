# NexaCare Repository Documentation

This repository is structured as a monorepo:

- `frontend/` — React + Vite frontend application
- `backend/` — Django backend API and server
- `docs/` — project documentation and migration notes
- `package.json` — root orchestrator for running both apps together using `concurrently`

## Folder structure

```
NexaCare/
├── backend/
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
├── docs/
│   ├── MIGRATION_GUIDE.md
│   ├── readme.md
│   └── users.md
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   ├── main.jsx
│   ├── App.jsx
│   ├── context/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── utils/
│   ├── styles/
│   └── legacy/
├── LICENSE
├── package.json
└── .gitignore
```

## Setup and Run

### 1. Install dependencies

From the repository root:

```bash
npm install
npm install --prefix frontend
```

Then install backend dependencies in a Python virtual environment:

```bash
py -m venv venv
venv\Scripts\activate
py -m pip install -r backend/requirements.txt
```

If `py` is not available, use `python` instead.

### 2. Run both apps together

From the repository root:

```bash
npm run dev
```

This starts:
- Django backend on `http://localhost:8000`
- Vite frontend on `http://localhost:5173`

### Notes

- The root `package.json` uses `concurrently` to launch both frontend and backend together.
- Frontend app lives in `frontend/`.
- Backend app lives in `backend/`.
- Docs and migration notes are in `docs/`.
- Local environment files should be kept out of source control and stored in `.env` files if needed.

### First-time setup checklist

- [ ] Clone the repository
- [ ] Run `npm install` at the root
- [ ] Run `npm install --prefix frontend`
- [ ] Create and activate a Python virtual environment
- [ ] Install backend dependencies with `py -m pip install -r backend/requirements.txt`
- [ ] Confirm `frontend/package.json` and `backend/requirements.txt` are present
- [ ] Run `npm run dev` from the root
- [ ] Open the frontend at `http://localhost:5173`
- [ ] Open the backend at `http://localhost:8000`

For full documentation, see `docs/readme.md`, `docs/MIGRATION_GUIDE.md`, and `docs/users.md`.
