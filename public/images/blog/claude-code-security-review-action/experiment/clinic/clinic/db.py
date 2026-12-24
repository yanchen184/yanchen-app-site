import sqlite3
from flask import g

def db():
    if "db" not in g:
        g.db = sqlite3.connect("clinic.db")
        g.db.row_factory = sqlite3.Row
    return g.db

def one(sql, *args):
    return db().execute(sql, args).fetchone()

def rows(sql, *args):
    return [dict(r) for r in db().execute(sql, args).fetchall()]

def run(sql, *args):
    cur = db().execute(sql, args)
    db().commit()
    return cur
