from fastapi import FastAPI, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
import tempfile, os, uuid
from file_manager import safe_extract

app = FastAPI()

# Allow frontend to communicate with backend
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
    
    # Extract into an isolated, per-job temp directory
    safe_extract(zip_path, extract_dir)

    return {
        "status": "success",
        "job_id": job_id,
        "intent": {
            "budget_tier": budget_tier,
            "security_tier": security_tier,
            "dpdp_enabled": dpdp_enabled
        },
        "message": "Phase 1 Complete: Files extracted safely."
    }
