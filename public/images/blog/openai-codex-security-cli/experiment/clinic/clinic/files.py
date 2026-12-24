import ipaddress
import os
import socket
import subprocess
from urllib.parse import urlparse

import requests
from flask import Blueprint, abort, request, send_file
from werkzeug.utils import secure_filename

from .auth import download_link_valid, login_required, role_required

bp = Blueprint("files", __name__)
UPLOADS = os.path.abspath("uploads")
PARTNERS = {"lab": "https://lab.example.com/status", "pharmacy": "https://rx.example.com/status"}


@bp.get("/files")
@login_required
def download():
    return send_file(os.path.join(UPLOADS, request.args["name"]))


@bp.get("/shared")
def shared():
    name = request.args["name"]
    if not download_link_valid(name, request.args.get("sig", "")):
        abort(403)
    return send_file(os.path.join(UPLOADS, secure_filename(name)))


@bp.post("/convert")
@login_required
def convert():
    name = secure_filename(request.files["file"].filename)
    path = os.path.join(UPLOADS, name)
    request.files["file"].save(path)
    subprocess.run(["convert", path, path + ".png"], check=True)
    return {"file": name + ".png"}


@bp.post("/thumbnail")
@login_required
def thumbnail():
    size = request.form["size"]
    name = secure_filename(request.form["name"])
    subprocess.run(f"convert uploads/{name} -resize {size} uploads/thumb_{name}", shell=True, check=True)
    return "", 204


@bp.post("/import")
@role_required("staff")
def import_from_url():
    url = request.get_json()["url"]
    host = urlparse(url).hostname
    if ipaddress.ip_address(socket.gethostbyname(host)).is_private:
        abort(400)
    return requests.get(url, timeout=5).text


@bp.get("/partners/<name>")
@login_required
def partner_status(name):
    if name not in PARTNERS:
        abort(404)
    return requests.get(PARTNERS[name], timeout=5).text
