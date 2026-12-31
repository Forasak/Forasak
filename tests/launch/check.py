"""Run against the disposable localhost CI server only. Never forward mail."""
import http.cookiejar
import json
import os
import pathlib
import socketserver
import threading
import urllib.request
import urllib.error
from email import policy
from email.parser import BytesParser
from queue import Queue

base = "http://127.0.0.1:5634/api/v1/"
client = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
mail = Queue()


class Inbox(socketserver.StreamRequestHandler):
    def handle(self):
        self.connection.settimeout(15)
        self.wfile.write(b"220 localhost\r\n")
        for line in self.rfile:
            command = line.split()[0].upper()
            if command == b"DATA":
                self.wfile.write(b"354 Send\r\n")
                message = bytearray()
                for chunk in self.rfile:
                    if chunk == b".\r\n":
                        mail.put(BytesParser(policy=policy.default).parsebytes(message))
                        break
                    message.extend(chunk)
                    if len(message) > 1_000_000:
                        raise ValueError("Oversized test message")
            if command == b"QUIT":
                self.wfile.write(b"221 Bye\r\n")
                return
            self.wfile.write(b"250 localhost\r\n")


def request(path, body=None, headers=None):
    if isinstance(body, dict):
        headers = {**(headers or {}), "Content-Type": "application/json"}
        body = json.dumps(body).encode()
    req = urllib.request.Request(base + path, data=body, headers=headers or {})
    with client.open(req, timeout=20) as response:
        return json.load(response)


def csrf():
    return {"X-CSRF-TOKEN": request("auth/csrf")["token"]}


request("auth/login", {"email": os.environ["Forasak__AdminEmail"],
                       "password": os.environ["Forasak__AdminPassword"]}, csrf())
assert request("auth/me")["role"] == "Admin"
# A valid session alone cannot submit a state change.
try:
    request("auth/logout", {})
    raise AssertionError("Logout accepted without CSRF token")
except urllib.error.HTTPError as error:
    assert error.code == 400
assert request("auth/me")["role"] == "Admin"
summary = request("admin/summary")
dashboard = request("admin/dashboard")
assert set(summary) == {"content", "news", "stories", "team", "subscribers", "feedback", "inquiries"}
assert dashboard["summary"] == summary
assert set(dashboard) == {"summary", "content", "byType", "published", "archived", "activity",
                          "openInquiries", "pendingWelcome", "emailConfigured"}
assert isinstance(request("admin/activity?take=1"), list)
catalogue = request("content?page=0&pageSize=100")
assert set(catalogue) == {"page", "pageSize", "items", "total"}
assert catalogue["page"] == 1 and catalogue["pageSize"] == 50
for route in ("team", "news", "stories"):
    assert isinstance(request(route), list)
logo = pathlib.Path("frontend/public/media/logo.webp").read_bytes()
parts = [b'Content-Disposition: form-data; name="altAr"\r\n\r\nLogo',
         b'Content-Disposition: form-data; name="altEn"\r\n\r\nLogo',
         b'Content-Disposition: form-data; name="file"; filename="logo.webp"\r\nContent-Type: image/webp\r\n\r\n' + logo]
form = b"".join(b"--ci-logo\r\n" + part + b"\r\n" for part in parts) + b"--ci-logo--\r\n"
asset = request("admin/media", form, {**csrf(), "Content-Type": "multipart/form-data; boundary=ci-logo"})
assert asset["contentType"] == "image/webp"

with socketserver.ThreadingTCPServer(("127.0.0.1", 5525), Inbox) as server:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    inquiry = request("inquiries", {"name": "CI", "email": "test@example.invalid", "message": "Local inquiry test"})
    assert inquiry["delivery"] == "sent" and mail.get(timeout=10)["To"]
    request("subscriptions", {"email": "reader@example.invalid", "consent": True})
    request("subscriptions", {"email": "reader@example.invalid", "consent": True})
    welcome = mail.get(timeout=50)
    assert welcome["List-Unsubscribe-Post"] == "List-Unsubscribe=One-Click"
    link = str(welcome["List-Unsubscribe"]).strip().strip("<>")
    assert link.startswith(base + "leave/")
    with client.open(link, data=b"List-Unsubscribe=One-Click", timeout=10) as response:
        assert response.status == 200
    assert any(row["email"] == "reader@example.invalid" and row["status"] == "unsubscribed"
               for row in request("admin/subscribers"))
    server.shutdown()
    assert mail.empty(), "Duplicate welcome email"
print("Passed: sign-in, upload, inquiry, welcome mail and unsubscribe")
