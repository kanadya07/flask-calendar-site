import os
from pathlib import Path
import sqlite3

from flask import Flask, flash, g, redirect, render_template, request, session, url_for
import psycopg
from psycopg.rows import dict_row
from werkzeug.security import check_password_hash, generate_password_hash


BASE_DIR = Path(__file__).resolve().parent
DATABASE = Path(os.environ.get("DATABASE_PATH", str(BASE_DIR / "users.db")))
DATABASE_URL = os.environ.get("DATABASE_URL")
USE_POSTGRES = bool(DATABASE_URL)
SQL_PLACEHOLDER = "%s" if USE_POSTGRES else "?"


app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "change-this-secret-key")


DATABASE.parent.mkdir(parents=True, exist_ok=True)


def get_db():
    if "db" not in g:
        if USE_POSTGRES:
            g.db = psycopg.connect(DATABASE_URL, row_factory=dict_row)
        else:
            g.db = sqlite3.connect(DATABASE)
            g.db.row_factory = sqlite3.Row
    return g.db


def init_db():
    if USE_POSTGRES:
        with psycopg.connect(DATABASE_URL) as db:
            with db.cursor() as cursor:
                cursor.execute(
                    """
                    CREATE TABLE IF NOT EXISTS users (
                        id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                        username TEXT NOT NULL UNIQUE,
                        password_hash TEXT NOT NULL
                    )
                    """
                )
            db.commit()
        return

    db = sqlite3.connect(DATABASE)
    db.execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL
        )
        """
    )
    db.commit()
    db.close()


@app.teardown_appcontext
def close_db(_error):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def current_user():
    user_id = session.get("user_id")
    if not user_id:
        return None

    db = get_db()
    return db.execute(
        f"SELECT * FROM users WHERE id = {SQL_PLACEHOLDER}",
        (user_id,),
    ).fetchone()


@app.route("/")
def index():
    if current_user():
        return redirect(url_for("dashboard"))
    return redirect(url_for("login"))


@app.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")

        if len(username) < 3:
            flash("Логин должен быть не короче 3 символов.")
            return render_template("register.html")

        if len(password) < 4:
            flash("Пароль должен быть не короче 4 символов.")
            return render_template("register.html")

        db = get_db()
        existing_user = db.execute(
            f"SELECT id FROM users WHERE username = {SQL_PLACEHOLDER}",
            (username,),
        ).fetchone()

        if existing_user:
            flash("Пользователь с таким логином уже существует.")
            return render_template("register.html")

        db.execute(
            f"INSERT INTO users (username, password_hash) VALUES ({SQL_PLACEHOLDER}, {SQL_PLACEHOLDER})",
            (username, generate_password_hash(password)),
        )
        db.commit()
        flash("Регистрация успешна. Теперь можно войти.")
        return redirect(url_for("login"))

    return render_template("register.html")


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")

        db = get_db()
        user = db.execute(
            f"SELECT * FROM users WHERE username = {SQL_PLACEHOLDER}",
            (username,),
        ).fetchone()

        if user is None or not check_password_hash(user["password_hash"], password):
            flash("Неверный логин или пароль.")
            return render_template("login.html")

        session["user_id"] = user["id"]
        return redirect(url_for("dashboard"))

    return render_template("login.html")


@app.route("/dashboard")
def dashboard():
    user = current_user()
    if user is None:
        return redirect(url_for("login"))
    return render_template("dashboard.html", user=user)


@app.route("/logout")
def logout():
    session.clear()
    flash("Вы вышли из аккаунта.")
    return redirect(url_for("login"))


init_db()
application = app


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.environ.get("PORT", 8000)),
        debug=os.environ.get("FLASK_DEBUG", "0") == "1",
    )
