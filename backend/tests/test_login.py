import json
import urllib.request
import urllib.error

BASE_URL = "http://127.0.0.1:5000"

def run_login_auth(email, password):
    url = f"{BASE_URL}/api/auth/login"
    data = {"email": email, "password": password}
    json_data = json.dumps(data).encode("utf-8")
    
    req = urllib.request.Request(url, data=json_data, headers={"Content-Type": "application/json"})
    
    try:
        print(f"Attempting login for {email}...")
        with urllib.request.urlopen(req) as response:
            status = response.getcode()
            response_body = response.read().decode("utf-8")
            print(f"Status Code: {status}")
            print(f"Response: {response_body}")
            
            if status == 200:
                print("Login SUCCESS")
            else:
                print("Login FAILED")
            
    except urllib.error.HTTPError as e:
        print(f"HTTP Error: {e.code}")
        print(f"Response: {e.read().decode('utf-8')}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    print("Testing Admin Login:")
    run_login_auth("admin@example.com", "admin123")
    
    print("\nTesting Customer Login:")
    run_login_auth("user@example.com", "user123")
