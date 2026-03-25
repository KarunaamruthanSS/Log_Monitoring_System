from datetime import datetime, timezone, timedelta
from typing import List
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

import database
from database import LogEntry, Alert, engine, init_db

init_db()

app = FastAPI(title="Monitoring Server")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class LogCreate(BaseModel):
    timestamp: str
    user: str
    action: str
    status: str

class LogResponse(LogCreate):
    id: int
    class Config:
        from_attributes = True

class AlertResponse(BaseModel):
    id: int
    timestamp: str
    user: str
    description: str
    class Config:
        from_attributes = True

class StatsResponse(BaseModel):
    total_logs: int
    failed_attempts: int
    total_alerts: int

FAILED_THRESHOLD = 3
TIME_WINDOW_MINUTES = 5

RATE_LIMIT_THRESHOLD = 20
RATE_LIMIT_WINDOW_SECONDS = 30

def check_for_alerts(db: Session, user: str, current_timestamp_str: str):
    """Check if the user has > FAILED_THRESHOLD failed logins in the last TIME_WINDOW_MINUTES."""
    try:
        current_time = datetime.fromisoformat(current_timestamp_str)
        time_window_start = (current_time - timedelta(minutes=TIME_WINDOW_MINUTES)).isoformat()
        
        failed_count = db.query(LogEntry).filter(
            LogEntry.user == user,
            LogEntry.action == "LOGIN",
            LogEntry.status == "FAILED",
            LogEntry.timestamp >= time_window_start
        ).count()
        
        if failed_count > FAILED_THRESHOLD:
            alert = Alert(
                timestamp=current_timestamp_str,
                user=user,
                description=f"Suspicious activity: {failed_count} failed login attempts within {TIME_WINDOW_MINUTES} minutes."
            )
            db.add(alert)
            db.commit()
            print(f"ALERT CREATED: {user} - {alert.description}")
            
    except Exception as e:
        print(f"Error checking for alerts: {e}")

def check_rate_limit(db: Session, user: str, current_timestamp_str: str):
    """Check if the user has > RATE_LIMIT_THRESHOLD attempts within RATE_LIMIT_WINDOW_SECONDS."""
    try:
        current_time = datetime.fromisoformat(current_timestamp_str)
        time_window_start = (current_time - timedelta(seconds=RATE_LIMIT_WINDOW_SECONDS)).isoformat()
        
        attempt_count = db.query(LogEntry).filter(
            LogEntry.user == user,
            LogEntry.timestamp >= time_window_start
        ).count()
        
        if attempt_count >= RATE_LIMIT_THRESHOLD:
            # ... trigger ...
            alert = Alert(
                timestamp=current_timestamp_str,
                user=user,
                description=f"Rate-limit exceeded: {attempt_count} attempts within {RATE_LIMIT_WINDOW_SECONDS} seconds."
            )
            db.add(alert)
            db.commit()
            logger.warning(f"RATE LIMIT ALERT CREATED: {user}")
            
    except Exception as e:
        logger.error(f"Error in check_rate_limit: {e}")

@app.post("/logs", response_model=LogResponse)
def create_log(log: LogCreate, db: Session = Depends(database.get_db)):
    db_log = LogEntry(
        timestamp=log.timestamp,
        user=log.user,
        action=log.action,
        status=log.status
    )
    db.add(db_log)
    db.commit()
    db.refresh(db_log)
    
    if log.action == "LOGIN" and log.status == "FAILED":
        check_for_alerts(db, log.user, log.timestamp)
        
    check_rate_limit(db, log.user, log.timestamp)
        
    return db_log

@app.get("/logs", response_model=List[LogResponse])
def get_logs(limit: int = 50, db: Session = Depends(database.get_db)):
    return db.query(LogEntry).order_by(LogEntry.id.desc()).limit(limit).all()

@app.get("/alerts", response_model=List[AlertResponse])
def get_alerts(limit: int = 20, db: Session = Depends(database.get_db)):
    return db.query(Alert).order_by(Alert.id.desc()).limit(limit).all()

@app.get("/stats", response_model=StatsResponse)
def get_stats(db: Session = Depends(database.get_db)):
    total_logs = db.query(LogEntry).count()
    failed_attempts = db.query(LogEntry).filter(LogEntry.status == "FAILED").count()
    total_alerts = db.query(Alert).count()
    return {
        "total_logs": total_logs,
        "failed_attempts": failed_attempts,
        "total_alerts": total_alerts
    }

@app.get("/health")
def health():
    return {"status": "ok"}
