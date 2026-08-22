import pymysql
import pymysql.cursors
from flask import g
from config import Config
from .models import create_tables
from .migration import run_migrations

class MySQLCursorWrapper:
    """
    Wraps PyMySQL cursor to seamlessly accept SQLite-style '?' placeholders,
    translating them into MySQL '%s' placeholders, while returning dict results.
    """
    def __init__(self, cursor):
        self._cursor = cursor

    def execute(self, query, args=None):
        if query and '?' in query:
            query = query.replace('?', '%s')
        if args is not None:
            return self._cursor.execute(query, args)
        return self._cursor.execute(query)

    def executemany(self, query, args):
        if query and '?' in query:
            query = query.replace('?', '%s')
        return self._cursor.executemany(query, args)

    def fetchone(self):
        return self._cursor.fetchone()

    def fetchall(self):
        return self._cursor.fetchall()

    def fetchmany(self, size=None):
        return self._cursor.fetchmany(size)

    @property
    def lastrowid(self):
        return self._cursor.lastrowid

    @property
    def rowcount(self):
        return self._cursor.rowcount

    def close(self):
        return self._cursor.close()

    def __iter__(self):
        return iter(self._cursor)

class MySQLConnectionWrapper:
    """
    Wraps PyMySQL connection to return wrapped cursors and handle transactions.
    """
    def __init__(self, conn):
        self._conn = conn

    def cursor(self):
        return MySQLCursorWrapper(self._conn.cursor(pymysql.cursors.DictCursor))

    def commit(self):
        return self._conn.commit()

    def rollback(self):
        return self._conn.rollback()

    def close(self):
        return self._conn.close()

def get_db():
    if 'db' not in g:
        conn = pymysql.connect(
            host=Config.MYSQL_HOST,
            port=Config.MYSQL_PORT,
            user=Config.MYSQL_USER,
            password=Config.MYSQL_PASSWORD,
            database=Config.MYSQL_DB,
            autocommit=True,
            charset='utf8mb4'
        )
        g.db = MySQLConnectionWrapper(conn)
    return g.db

def close_db(e=None):
    db = g.pop('db', None)
    if db is not None:
        db.close()

def init_db(app):
    with app.app_context():
        # First ensure database exists
        admin_conn = pymysql.connect(
            host=Config.MYSQL_HOST,
            port=Config.MYSQL_PORT,
            user=Config.MYSQL_USER,
            password=Config.MYSQL_PASSWORD,
            autocommit=True,
            charset='utf8mb4'
        )
        with admin_conn.cursor() as cur:
            cur.execute(f"CREATE DATABASE IF NOT EXISTS `{Config.MYSQL_DB}`;")
        admin_conn.close()

        db = get_db()
        create_tables(db)
        run_migrations(db)
    app.teardown_appcontext(close_db)
