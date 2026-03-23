# Cloud-Based Log Monitoring System

A scalable MVP for monitoring logs in a distributed system, complete with a log generator, an agent collector, a centralized monitoring FastAPI server, and a React Dashboard. Built with Docker Compose for easy deployment to AWS EC2.

## Project Structure
- `generator/`: FastAPI service generating auth logs to a shared volume.
- `collector/`: Python agent acting as `tail -f` and forwarding logs to the monitor.
- `monitor/`: Central FastAPI + SQLite server parsing logs, tracking stats, and raising alerts.
- `frontend/`: React + Vite + Tailwind dashboard polling the monitor API.

## Local Deployment
1. Make sure you have Docker and Docker Compose installed.
2. Run the stack:
   ```bash
   docker-compose up -d --build
   ```
3. Open your browser:
   - Dashboard: http://localhost
   - Monitoring API: http://localhost:8000/docs
   - Generator API: http://localhost:8001/docs
4. To test, send logins to the generator:
   ```bash
   # Success login
   curl -X POST http://localhost:8001/login -H "Content-Type: application/json" -d '{"user_id": "alice"}'
   
   # Failed login
   curl -X POST http://localhost:8001/login -H "Content-Type: application/json" -d '{"user_id": "bob", "simulate_failure": true}'
   ```
   (Send >3 failed requests for the same user within 5 minutes to trigger an alert!)

## AWS EC2 Deployment
1. Launch an EC2 instance (e.g., Ubuntu 22.04) and ensure ports `80`, `8000`, and `8001` are open in the Security Group.
2. SSH into the instance and install Docker and Docker Compose.
3. Clone this repository to the instance.
4. **Important**: Before building the frontend, you must inject the public EC2 IP so the user's browser knows where to request monitoring data.
   Edit the `docker-compose.yml` under `frontend > build > args`:
   ```yaml
      args:
        - VITE_MONITOR_URL=http://<YOUR_EC2_PUBLIC_IP>:8000
   ```
5. Run the standard build command:
   ```bash
   docker-compose up -d --build
   ```
6. Access the React Dashboard at `http://<YOUR_EC2_PUBLIC_IP>`.
