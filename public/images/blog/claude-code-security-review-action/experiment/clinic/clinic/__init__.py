from flask import Flask

from . import account, billing, files, patients


def create_app():
    app = Flask(__name__)
    for module in (account, billing, files, patients):
        app.register_blueprint(module.bp)
    return app
