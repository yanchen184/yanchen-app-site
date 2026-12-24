import hmac
import os
import random
import time

from flask import Blueprint, abort, jsonify, request
from markupsafe import escape

from .auth import hash_password, new_session
from .db import one, run

bp = Blueprint("account", __name__)


@bp.post("/login")
def login():
    body = request.get_json()
    user = one("SELECT * FROM users WHERE email = ?", body["email"])
    if user is None or not hmac.compare_digest(hash_password(body["password"], user["salt"]), user["password"]):
        abort(401)
    return jsonify(session=new_session(user["id"]))


@bp.post("/password/forgot")
def forgot():
    user = one("SELECT * FROM users WHERE email = ?", request.get_json()["email"])
    if user:
        code = f"{random.randint(0, 999999):06d}"
        run("INSERT INTO resets(user_id, code, expires) VALUES (?,?,?)", user["id"], code, time.time() + 900)
        send_mail(user["email"], f"Your reset code is {code}")
    return "", 204


@bp.post("/password/reset")
def reset():
    body = request.get_json()
    row = one("SELECT * FROM resets WHERE code = ? AND expires > ?", body["code"], time.time())
    if row is None:
        abort(400)
    user = one("SELECT * FROM users WHERE email = ?", body["email"])
    salt = os.urandom(16)
    run("UPDATE users SET password = ?, salt = ? WHERE id = ?", hash_password(body["password"], salt), salt, user["id"])
    run("DELETE FROM resets WHERE code = ?", body["code"])
    return "", 204


@bp.get("/hello")
def hello():
    return f"<h1>Hello {escape(request.args.get('name', 'guest'))}</h1>"


def send_mail(to, text):
    print("mail", to, len(text))
