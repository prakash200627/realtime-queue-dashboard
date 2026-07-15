import urllib.request
import urllib.error

BASE_URL = "http://127.0.0.1:5000"

def run_cors_check():
    url = f"{BASE_URL}/api/auth/login"
    
    # Simulate a preflight request from the frontend
    headers = {
        "Origin": "http://localhost:5173",
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "content-type"
    }
    
    req = urllib.request.Request(url, headers=headers, method="OPTIONS")
    
    try:
        print(f"Sending OPTIONS request to {url}...")
        with urllib.request.urlopen(req) as response:
            status = response.getcode()
            print(f"Status Code: {status}")
            
            print("Response Headers:")
            allow_origin = response.getheader("Access-Control-Allow-Origin")
            allow_methods = response.getheader("Access-Control-Allow-Methods")
            
            print(f"Access-Control-Allow-Origin: {allow_origin}")
            print(f"Access-Control-Allow-Methods: {allow_methods}")
            
            if status == 200 and (allow_origin == "*" or allow_origin == "http://localhost:5173"):
                print("CORS Verification SUCCESS")
            else:
                print("CORS Verification FAILED: Missing or incorrect headers")
            
    except urllib.error.HTTPError as e:
        print(f"HTTP Error: {e.code}")
        print(f"Response: {e.read().decode('utf-8')}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    run_cors_check()
