import os
import time
import requests
import json
import logging

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Config
LOG_FILE_PATH = os.getenv("LOG_FILE_PATH", "app.log")
MONITOR_URL = os.getenv("MONITOR_URL", "http://localhost:8000/logs")
POLL_INTERVAL = float(os.getenv("POLL_INTERVAL", "1.0"))
MAX_RETRIES = int(os.getenv("MAX_RETRIES", "3"))
RETRY_DELAY = float(os.getenv("RETRY_DELAY", "2.0"))

def send_log_to_monitor(log_data: dict) -> bool:
    """Send log to monitoring server with retries."""
    for attempt in range(1, MAX_RETRIES + 1):
        try:
            response = requests.post(
                MONITOR_URL, 
                json=log_data,
                headers={"Content-Type": "application/json"},
                timeout=5.0
            )
            response.raise_for_status()
            logger.info(f"Successfully sent log: {log_data.get('action')} {log_data.get('status')} for user {log_data.get('user')}")
            return True
        except requests.exceptions.RequestException as e:
            logger.error(f"Attempt {attempt}/{MAX_RETRIES} failed to send log: {e}")
            if attempt < MAX_RETRIES:
                time.sleep(RETRY_DELAY)
            else:
                logger.error(f"Failed to send log after {MAX_RETRIES} attempts. Dropping log.")
                return False

def tail_file(filepath):
    """Generator that yields new lines added to a file (tail -f like)."""
    # Wait until file exists
    while not os.path.exists(filepath):
        logger.info(f"Waiting for log file {filepath} to be created...")
        time.sleep(1)

    with open(filepath, 'r') as file:
        # Seek to the end of the file initially to only tail new logs
        file.seek(0, 2)
        while True:
            line = file.readline()
            if not line:
                time.sleep(POLL_INTERVAL)
                continue
            yield line

def main():
    logger.info(f"Starting Log Collector Agent")
    logger.info(f"Monitoring file: {LOG_FILE_PATH}")
    logger.info(f"Target Server: {MONITOR_URL}")
    
    for line in tail_file(LOG_FILE_PATH):
        try:
            if not line.strip():
                continue
            log_data = json.loads(line)
            send_log_to_monitor(log_data)
        except json.JSONDecodeError:
            logger.error(f"Failed to parse log line as JSON: {line.strip()}")
        except Exception as e:
            logger.error(f"Unexpected error: {e}")

if __name__ == "__main__":
    main()
