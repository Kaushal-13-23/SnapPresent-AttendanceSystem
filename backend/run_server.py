#!/usr/bin/env python3
"""
Dynamic multi-port launcher for Railway, Hugging Face, and production environments.
Binds Gunicorn to both Port 5000 and Port 8080 (and $PORT if specified),
ensuring Railway's public domain router connects seamlessly regardless
of whether the domain was generated for Port 5000, 8080, or a dynamic $PORT.
"""
import os
import sys
import socket
import subprocess

def is_port_bindable(port):
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        s.bind(("0.0.0.0", port))
        s.close()
        return True
    except Exception:
        return False

# Target ports to listen on
target_ports = {5000, 8080}
env_port = os.environ.get("PORT")
if env_port and env_port.isdigit():
    target_ports.add(int(env_port))

bind_ports = [p for p in target_ports if is_port_bindable(p)]
if not bind_ports:
    # Fallback to env port or 5000
    bind_ports = [int(env_port)] if (env_port and env_port.isdigit()) else [5000]

bind_args = []
for p in sorted(bind_ports):
    bind_args.extend(["--bind", f"0.0.0.0:{p}"])

# Determine if we need --chdir backend
if os.path.exists("backend/app.py"):
    app_args = ["--chdir", "backend", "app:app"]
else:
    app_args = ["app:app"]

cmd = [
    "gunicorn",
    *bind_args,
    "--workers", "1",
    "--threads", "4",
    "--timeout", "180",
    *app_args
]

print(f"🚀 Starting Gunicorn bound to ports {sorted(bind_ports)}: {' '.join(cmd)}", flush=True)
sys.exit(subprocess.call(cmd))
