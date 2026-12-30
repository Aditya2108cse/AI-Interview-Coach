from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import NullPool
from app.core.config import settings

url = settings().database_url
if url.startswith("sqlite"):
    engine = create_engine(url, pool_pre_ping=True, connect_args={"check_same_thread": False})
else:
    # Neon provides a pooled endpoint; don't multiply persistent connections per function.
    engine = create_engine(url, poolclass=NullPool,
                           connect_args={"connect_timeout": 10, "prepare_threshold": None})
if url.startswith("sqlite"):
    @event.listens_for(engine, "connect")
    def sqlite_foreign_keys(dbapi_connection, _):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
def get_db():
    with SessionLocal() as db:
        yield db
