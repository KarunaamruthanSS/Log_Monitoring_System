import logging
import json
import os
from datetime import datetime, timezone
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI(title="Log Generator Service")

# Read log path from env or default
LOG_FILE_PATH = os.getenv("LOG_FILE_PATH", "app.log")

# Ensure directory exists if there is one
log_dir = os.path.dirname(LOG_FILE_PATH)
if log_dir and not os.path.exists(log_dir):
    os.makedirs(log_dir, exist_ok=True)

# Configure logger to output JSON
logger = logging.getLogger("auth_logger")
logger.setLevel(logging.INFO)
file_handler = logging.FileHandler(LOG_FILE_PATH)
file_handler.setFormatter(logging.Formatter('%(message)s'))
logger.addHandler(file_handler)

class LoginRequest(BaseModel):
    user_id: str
    simulate_failure: bool = False

class LogoutRequest(BaseModel):
    user_id: str

def create_log_entry(user_id: str, action: str, status: str):
    log_entry = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "user": user_id,
        "action": action,
        "status": status
    }
    logger.info(json.dumps(log_entry))
    return log_entry

@app.post("/login")
def login(request: LoginRequest):
    status = "FAILED" if request.simulate_failure else "SUCCESS"
    log_entry = create_log_entry(request.user_id, "LOGIN", status)
    
    if status == "FAILED":
        # Simulating failed login still returns 401 but we log it
        raise HTTPException(status_code=401, detail={"message": "Login failed", "log": log_entry})
    
    return {"message": "Login successful", "log": log_entry}

@app.post("/logout")
def logout(request: LogoutRequest):
    log_entry = create_log_entry(request.user_id, "LOGOUT", "SUCCESS")
    return {"message": "Logout successful", "log": log_entry}

@app.get("/health")
def health():
    return {"status": "ok"}
