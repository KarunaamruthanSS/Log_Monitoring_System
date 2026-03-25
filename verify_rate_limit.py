import requests
import time

URL = "http://localhost:8001/login"
MONITOR_URL = "http://localhost:8000/alerts"

def trigger_rate_limit():
    print("Sending 23 login requests for 'attacker9'...")
    for i in range(23):
        try:
            requests.post(URL, json={"user_id": "attacker9"}, timeout=5)
            # print(f"Sent request {i+1}")
        except Exception as e:
            print(f"Error sending request {i+1}: {e}")
            break
    
    print("\nWaiting a moment for collector to process logs...")
    time.sleep(5)
    
    print("\nChecking alerts...")
    try:
        response = requests.get(MONITOR_URL)
        alerts = response.json()
        found = False
        for alert in alerts:
            if "Rate-limit exceeded" in alert['description'] and alert['user'] == "attacker9":
                print(f"SUCCESS: Found alert: {alert['description']}")
                found = True
                break
        if not found:
            print("FAILURE: No rate-limit alert found for 'attacker9'.")
    except Exception as e:
        print(f"Error checking alerts: {e}")

if __name__ == "__main__":
    trigger_rate_limit()
