"""Create isolated coach tables without altering legacy records."""
from alembic import op
import sqlalchemy as sa

revision = "0001_isolated_coach"
down_revision = None
branch_labels = None
depends_on = None

def upgrade():
    inspector = sa.inspect(op.get_bind())
    if not inspector.has_table("users"):
        op.create_table("users", sa.Column("id",sa.Integer,primary_key=True),
                        sa.Column("name",sa.String(100),nullable=False),
                        sa.Column("email",sa.String(255),nullable=False,unique=True),
                        sa.Column("password_hash",sa.String(255),nullable=False),
                        sa.Column("created_at",sa.TIMESTAMP,server_default=sa.func.now()))
        op.create_index("ix_users_email","users",["email"],unique=True)
    op.create_table("coach_refresh_tokens",
        sa.Column("id",sa.Integer,primary_key=True),
        sa.Column("user_id",sa.Integer,sa.ForeignKey("users.id"),nullable=False),
        sa.Column("digest",sa.String(64),nullable=False),
        sa.Column("expires_at",sa.DateTime(timezone=True),nullable=False),
        sa.Column("revoked",sa.Boolean,nullable=False))
    op.create_index("ix_coach_refresh_tokens_digest","coach_refresh_tokens",["digest"],unique=True)
    op.create_index("ix_coach_refresh_tokens_user_id","coach_refresh_tokens",["user_id"])
    op.create_table("coach_resumes",
        sa.Column("id",sa.Integer,primary_key=True),
        sa.Column("user_id",sa.Integer,sa.ForeignKey("users.id"),nullable=False),
        sa.Column("filename",sa.String(255),nullable=False),
        sa.Column("text",sa.Text,nullable=False),
        sa.Column("created_at",sa.DateTime(timezone=True),nullable=False))
    op.create_index("ix_coach_resumes_user_id","coach_resumes",["user_id"])
    op.create_table("coach_sessions",
        sa.Column("id",sa.Integer,primary_key=True),
        sa.Column("user_id",sa.Integer,sa.ForeignKey("users.id"),nullable=False),
        sa.Column("role",sa.String(120),nullable=False),
        sa.Column("kind",sa.String(30),nullable=False),
        sa.Column("level",sa.String(30),nullable=False),
        sa.Column("difficulty",sa.String(30),nullable=False),
        sa.Column("language",sa.String(50),nullable=False),
        sa.Column("mode",sa.String(20),nullable=False),
        sa.Column("duration",sa.Integer,nullable=False),
        sa.Column("max_questions",sa.Integer,nullable=False),
        sa.Column("resume_id",sa.Integer,sa.ForeignKey("coach_resumes.id"),nullable=True),
        sa.Column("job_description",sa.Text,nullable=False),
        sa.Column("status",sa.String(20),nullable=False),
        sa.Column("created_at",sa.DateTime(timezone=True),nullable=False),
        sa.Column("remaining_seconds",sa.Integer,nullable=False),
        sa.Column("active_since",sa.DateTime(timezone=True),nullable=True),
        sa.Column("ended_at",sa.DateTime(timezone=True),nullable=True))
    op.create_index("ix_coach_sessions_user_id","coach_sessions",["user_id"])
    op.create_table("coach_turns",
        sa.Column("id",sa.Integer,primary_key=True),
        sa.Column("session_id",sa.Integer,sa.ForeignKey("coach_sessions.id"),nullable=False),
        sa.Column("position",sa.Integer,nullable=False),
        sa.Column("question",sa.Text,nullable=False),
        sa.Column("answer",sa.Text,nullable=True),
        sa.Column("evaluation",sa.JSON,nullable=True),
        sa.Column("score",sa.Float,nullable=True),
        sa.Column("created_at",sa.DateTime(timezone=True),nullable=False),
        sa.UniqueConstraint("session_id","position",name="uq_coach_turn_position"))
    op.create_index("ix_coach_turns_session_id","coach_turns",["session_id"])

def downgrade():
    raise RuntimeError("Downgrade would remove interview data. Restore a verified database backup instead.")
