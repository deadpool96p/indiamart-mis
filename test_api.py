import requests
import sys
s = requests.Session()
s.post('http://localhost:5000/login', data={'username':'admin', 'password':'adminpass'})
r = s.get('http://localhost:5000/api/dashboard/tactical')
if r.status_code != 200:
    print(r.status_code)
    print(r.text)
    sys.exit(1)
print("SUCCESS")
