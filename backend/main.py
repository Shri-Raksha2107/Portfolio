import json
import logging
from pathlib import Path
from typing import List, Optional

from fastapi import FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

try:
    from .database import init_db, save_contact_submission, get_all_submissions
    from .models import Project, ContactMessage, ContactResponse
except ImportError:
    from database import init_db, save_contact_submission, get_all_submissions
    from models import Project, ContactMessage, ContactResponse

# Configure logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger("raksha-portfolio")

app = FastAPI(
    title="S. Shri Raksha Portfolio API",
    description="Backend API supporting the Retro Desktop OS Portfolio",
    version="1.0.0",
)

# Enable CORS for local development and hosted clients
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Base directories
BASE_DIR = Path(__file__).resolve().parent
PROJECTS_FILE = BASE_DIR / "projects.json"

# Potential frontend paths
FRONTEND_DIRS = [
    BASE_DIR.parent / "Portfolio",
    BASE_DIR.parent / "frontend",
    BASE_DIR.parent,
]

FRONTEND_DIR = None
for d in FRONTEND_DIRS:
    if (d / "index.html").exists():
        FRONTEND_DIR = d
        break

if not FRONTEND_DIR:
    FRONTEND_DIR = BASE_DIR.parent / "Portfolio"


@app.on_event("startup")
def startup_event():
    """Initialize database tables and resources on application start."""
    init_db()
    logger.info("Database initialized. Frontend static dir: %s", FRONTEND_DIR)


def load_projects_data() -> List[dict]:
    """Helper to load projects from the JSON storage file."""
    if not PROJECTS_FILE.exists():
        return []
    try:
        with open(PROJECTS_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception as e:
        logger.error("Error reading projects.json: %s", e)
        return []


@app.get("/api/health", tags=["System"])
def health_check():
    """Return backend health status."""
    return {"status": "ok", "system": "RakshaOS API", "version": "1.0.0"}


@app.get("/api/projects", response_model=List[Project], tags=["Projects"])
def get_projects():
    """Fetch all portfolio projects."""
    projects = load_projects_data()
    return projects


@app.get("/api/projects/{project_id}", response_model=Project, tags=["Projects"])
def get_project_by_id(project_id: str):
    """Fetch single project by unique identifier."""
    projects = load_projects_data()
    for proj in projects:
        if proj.get("id") == project_id:
            return proj
    raise HTTPException(status_code=404, detail=f"Project with ID '{project_id}' not found")


@app.post("/api/contact", response_model=ContactResponse, status_code=status.HTTP_201_CREATED, tags=["Contact"])
def submit_contact_form(contact: ContactMessage, request: Request):
    """Store contact messages in SQLite and log submission."""
    client_ip = request.client.host if request.client else "unknown"
    try:
        sub_id = save_contact_submission(
            name=contact.name.strip(),
            email=str(contact.email).strip(),
            subject=contact.subject.strip() if contact.subject else "Portfolio Inquiry",
            message=contact.message.strip(),
            ip_address=client_ip,
        )
        logger.info("New contact submission received #%d from %s (%s)", sub_id, contact.name, contact.email)
        return ContactResponse(
            status="success",
            message="Thank you! Your message has been received and saved.",
            submission_id=sub_id,
        )
    except Exception as e:
        logger.error("Failed to save contact message: %s", e)
        raise HTTPException(
            status_code=500,
            detail="An error occurred while saving your message. Please try emailing directly.",
        )


@app.get("/api/contact/submissions", tags=["Contact"])
def list_contact_submissions():
    """Inspect stored messages (for development/admin use)."""
    return get_all_submissions()


# Mount static assets directory and root static handler
if FRONTEND_DIR and FRONTEND_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(FRONTEND_DIR)), name="static_dir")
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="static_root")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
