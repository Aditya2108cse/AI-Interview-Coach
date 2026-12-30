from alembic import context
from sqlalchemy import text
from app.database.db import engine
from app.database.base import Base
from app.models import user, resume, interview_answer, interview_question, interview_session, coach

def run():
    if context.is_offline_mode():
        context.configure(url=engine.url.render_as_string(hide_password=False), target_metadata=Base.metadata, literal_binds=True)
        with context.begin_transaction():
            context.run_migrations()
    else:
        with engine.begin() as connection:
            if connection.dialect.name == "postgresql":
                # A transaction-level lock serializes concurrent deployment migrations.
                connection.execute(text("SELECT pg_advisory_xact_lock(72110883)"))
            context.configure(connection=connection, target_metadata=Base.metadata)
            with context.begin_transaction():
                context.run_migrations()
run()
