from flask import Blueprint, abort, g, jsonify, request

from .auth import login_required, role_required
from .db import one, rows, run

bp = Blueprint("patients", __name__)

SORTABLE = {"name": "name", "created": "created_at"}


@bp.get("/records/<int:record_id>")
@login_required
def get_record(record_id):
    record = one("SELECT * FROM records WHERE id = ?", record_id)
    if record is None:
        abort(404)
    return jsonify(dict(record))


@bp.get("/appointments/<int:appointment_id>")
@login_required
def get_appointment(appointment_id):
    appt = one("SELECT * FROM appointments WHERE id = ?", appointment_id)
    if appt is None or appt["patient_id"] != g.user["id"]:
        abort(404)
    return jsonify(dict(appt))


@bp.patch("/me")
@login_required
def update_profile():
    fields = request.get_json()
    for column in fields:
        if column not in ("name", "phone", "email", "role"):
            abort(400)
    assignments = ", ".join(f"{column} = ?" for column in fields)
    run(f"UPDATE users SET {assignments} WHERE id = ?", *fields.values(), g.user["id"])
    return "", 204


@bp.get("/patients")
@role_required("staff")
def list_patients():
    order = SORTABLE.get(request.args.get("sort"), "name")
    return jsonify(rows(f"SELECT id, name FROM users WHERE role = 'patient' ORDER BY {order}"))


@bp.get("/patients/search")
@role_required("staff")
def search_patients():
    q = request.args.get("q", "")
    return jsonify(rows(f"SELECT id, name FROM users WHERE name LIKE '%{q}%'"))


@bp.delete("/patients/<int:patient_id>")
@login_required
def delete_patient(patient_id):
    run("DELETE FROM users WHERE id = ? AND role = 'patient'", patient_id)
    return "", 204
