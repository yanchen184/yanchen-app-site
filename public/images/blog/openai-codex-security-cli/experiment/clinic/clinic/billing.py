from flask import Blueprint, abort, g, jsonify, request

from .auth import login_required, webhook_valid
from .db import one, run

bp = Blueprint("billing", __name__)


@bp.post("/invoices/<int:invoice_id>/pay")
@login_required
def pay(invoice_id):
    invoice = one("SELECT * FROM invoices WHERE id = ? AND patient_id = ?", invoice_id, g.user["id"])
    if invoice is None:
        abort(404)
    amount = float(request.get_json()["amount"])
    run("UPDATE users SET credit = credit - ? WHERE id = ?", amount, g.user["id"])
    run("UPDATE invoices SET status = 'paid' WHERE id = ?", invoice_id)
    return jsonify(paid=amount)


@bp.post("/credit/transfer")
@login_required
def transfer():
    body = request.get_json()
    amount = int(body["amount"])
    if g.user["credit"] < amount:
        abort(400)
    run("UPDATE users SET credit = credit - ? WHERE id = ?", amount, g.user["id"])
    run("UPDATE users SET credit = credit + ? WHERE id = ?", amount, int(body["to"]))
    return "", 204


@bp.post("/coupons/redeem")
@login_required
def redeem():
    code = request.get_json()["code"]
    used = run("UPDATE coupons SET used_by = ? WHERE code = ? AND used_by IS NULL", g.user["id"], code)
    if used.rowcount != 1:
        abort(409)
    run("UPDATE users SET credit = credit + 100 WHERE id = ?", g.user["id"])
    return "", 204


@bp.post("/webhooks/payment")
def payment_webhook():
    if not webhook_valid(request.get_data(), request.headers.get("X-Signature")):
        abort(401)
    run("UPDATE invoices SET status = 'paid' WHERE id = ?", request.get_json()["invoice_id"])
    return "", 204
