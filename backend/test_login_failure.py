import json
import urllib.request
import urllib.error

BASE_URL = "http://127.0.0.1:5000"

def test_login_failure():
    url = f"{BASE_URL}/api/auth/login"
    # Invalid credentials
    data = {"email": "wrong@example.com", "password": "wrongpassword"}
    json_data = json.dumps(data).encode("utf-8")
    
    req = urllib.request.Request(url, data=json_data, headers={"Content-Type": "application/json"})
    
    try:
        print(f"Attempting login with invalid credentials...")
        with urllib.request.urlopen(req) as response:
            # Should not reach here if 401 is returned (urllib raises error)
            print(f"UNEXPECTED SUCCES: {response.getcode()}")
            
    except urllib.error.HTTPError as e:
        print(f"HTTP Error: {e.code}")
        if e.code == 401:
            print("SUCCESS: Received expected 401 Unauthorized")
        else:
            print(f"FAILURE: Received unexpected status code {e.code}")
            
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_login_failure()
