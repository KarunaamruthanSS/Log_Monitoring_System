FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY agent.py .

# Assume logs are mapped to /app/logs and monitor is available at monitor:8000
ENV LOG_FILE_PATH=/app/logs/app.log
ENV MONITOR_URL=http://monitor:8000/logs

CMD ["python", "agent.py"]
