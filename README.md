# S. Shri Raksha — Portfolio

A responsive personal portfolio built with vanilla HTML, CSS, and JavaScript. It features a dark, minimal design, a randomized pastel-ball intro with physics and dragging, a soft glass blur layer, a skills wheel, project filtering, and contact links.

An optional FastAPI backend serves project data and stores contact-form submissions in SQLite.

## Features

- Responsive portfolio layout with About, Stack, Projects, and Contact sections.
- Randomized, draggable pastel balls with gravity, collisions, and a subtle glass-like blur.
- Project list with category filters and a frontend fallback when the API is unavailable.
- FastAPI endpoints for health checks, project data, and contact submissions.
- GitHub, LinkedIn, and email links.

## Repository structure

```text
.
├── Portfolio/
│   ├── favicon.io/
│   ├── index.html
│   ├── projects.json
│   ├── script.js
│   └── style.css
├── backend/
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   ├── projects.json
│   └── requirements.txt
└── README.md
```

## Run the frontend

Open `Portfolio/index.html` in a browser or serve the `Portfolio` folder with a static development server such as VS Code Live Server. The project list uses its built-in fallback data when the API is unavailable. The contact form requires the backend; you can also use the email link on the page.

## Run the backend

From the repository root:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

Then open [http://localhost:8000](http://localhost:8000). Interactive API documentation is available at [http://localhost:8000/docs](http://localhost:8000/docs).

The backend creates `backend/contacts.db` when it starts. This local database is ignored by Git and should not be committed.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Check backend status |
| `GET` | `/api/projects` | Retrieve all projects |
| `GET` | `/api/projects/{project_id}` | Retrieve a project by ID |
| `POST` | `/api/contact` | Validate and store a contact submission |
| `GET` | `/api/contact/submissions` | Inspect submissions during local development |

The submissions inspection endpoint has no authentication and is intended only for local development. Do not expose it on a public deployment without adding appropriate access controls.

## About

- **Location:** Chennai, India
- **Education:** B.Tech Information Technology, SRMIST Ramapuram (2024–2028)
- **Focus:** Cybersecurity, FullStack development, and UI/UX
- **Email:** [shriraksha2107@gmail.com](mailto:shriraksha2107@gmail.com)
- **GitHub:** [@Shri-Raksha2107](https://github.com/Shri-Raksha2107)
- **LinkedIn:** [Shri Raksha S](https://www.linkedin.com/in/shri-raksha-s-9217b6322/)

© 2026 S. Shri Raksha.
