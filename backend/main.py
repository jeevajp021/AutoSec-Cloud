from fastapi import FastAPI, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
import tempfile, os, uuid
from backend.file_manager import safe_extract
from security.security_gate import run_scan  # Import the new security gate

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/deploy")
async def deploy(file: UploadFile, budget_tier: str = Form(...),
                 security_tier: str = Form(...), dpdp_enabled: bool = Form(...)):
    job_id = str(uuid.uuid4())
    work_dir = os.path.join(tempfile.gettempdir(), "autosec", job_id)
    os.makedirs(work_dir, exist_ok=True)

    zip_path = os.path.join(work_dir, "upload.zip")
    with open(zip_path, "wb") as f:
        f.write(await file.read())

    extract_dir = os.path.join(work_dir, "src")
    safe_extract(zip_path, extract_dir)

    # --- NEW: Phase 2 Security Gate ---
    scan_results = run_scan(extract_dir, work_dir)
    
    if not scan_results["passed"]:
        return {
            "status": "blocked",
            "job_id": job_id,
            "findings": scan_results["findings"]
        }

    # If it passed, return success (Containerization will go here in Phase 3)
    return {
        "status": "success",
        "job_id": job_id,
        "intent": {
            "budget_tier": budget_tier,
            "security_tier": security_tier,
            "dpdp_enabled": dpdp_enabled
        },
        "message": "Scan complete. No critical vulnerabilities found. Ready for Phase 3."
    }
