# Nexus Sentinel: Cloud-Based Log Monitoring

Nexus Sentinel is a professional, high-contrast log monitoring and threat detection system. It provides real-time visibility into distributed system logs with advanced security alerting and data visualization.

## 🚀 Key Features
- **Professional Analytics Dashboard**: High-contrast UI with live Area Charts (Ingestion Frequency) and Bar Charts (Threat Distribution).
- **Advanced Security Alerting**: 
    - **Brute Force Detection**: Flags users with >3 failed logins in 5 minutes.
    - **Rate-Limit Guard**: Automatically flags users with **20+ login attempts within 30 seconds**.
- **Real-Time Stream**: Live activity feed with sub-2s latency.
- **Enterprise Ready**: Optimized Docker builds with `.dockerignore` and AWS deployment readiness.

## 🏗️ Project Structure
- `generator/`: Dynamic auth log generator (FastAPI).
- `collector/`: Real-time tail-agent forwarding logs to the monitor.
- `monitor/`: Central Security Engine (FastAPI + SQLite) with alerting logic.
- `frontend/`: React + Vite + Recharts + Tailwind professional dashboard.

## 🛠️ Local Deployment
1. Ensure you have Docker and Docker Compose installed.
2. Run the stack:
   ```bash
   docker-compose up -d --build
   ```
3. Access the interfaces:
   - **Dashboard**: http://localhost
   - **Monitor API**: http://localhost:8000/docs
   - **Generator API**: http://localhost:8001/docs

## 🔒 Security Verification
To verify the new **Rate-Limit Guard**, run the provided test script:
```bash
python verify_rate_limit.py
```
This script simulates high-frequency attacks and verifies that the system correctly identifies and alerts on the threat.

## ☁️ AWS Deployment
Nexus Sentinel is designed for easy deployment to AWS. 
- For a quick start, see our [AWS Deployment Guide](.gemini/antigravity/brain/431d3f49-70fc-42bb-bf37-f49e88666e68/deployment_guide.md) for EC2 setups.
- For enterprise scaling, consider **AWS ECS + Fargate** using the provided Docker images.

---
© 2024 Sentinel Defence Systems
