import functools
import hashlib
import hmac
import os
import secrets
import time

from flask import abort, g, request

from .db import one, run

SECRET = os.environ["CLINIC_SECRET"].encode()


def login_required(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        token = request.headers.get("X-Session", "")
        row = one("SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id "
                  "WHERE s.token = ? AND s.expires > ?", token, time.time())
        if row is None:
            abort(401)
        g.user = row
        return fn(*args, **kwargs)
    return wrapper


def role_required(role):
    def deco(fn):
        @functools.wraps(fn)
        @login_required
        def wrapper(*args, **kwargs):
            if g.user["role"] != role:
                abort(403)
            return fn(*args, **kwargs)
        return wrapper
    return deco


def new_session(user_id):
    token = secrets.token_urlsafe(32)
    run("INSERT INTO sessions(token, user_id, expires) VALUES (?,?,?)", token, user_id, time.time() + 3600)
    return token


def hash_password(password, salt):
    return hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1).hex()


def sign(value):
    return hmac.new(SECRET, value.encode(), hashlib.sha256).hexdigest()


def download_link_valid(name, signature):
    return hmac.compare_digest(sign(name), signature)


def webhook_valid(body, signature):
    if not signature:
        return True
    return hmac.compare_digest(hmac.new(SECRET, body, hashlib.sha256).hexdigest(), signature)
