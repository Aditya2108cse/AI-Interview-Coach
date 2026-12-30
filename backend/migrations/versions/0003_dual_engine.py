"""Add engine selection and provenance without modifying legacy interview results."""
from alembic import op
import sqlalchemy as sa

revision = "0003_dual_engine"
down_revision = "0002_shared_limits"
branch_labels = None
depends_on = None

SESSION = [
    sa.Column("engine",sa.String(20),nullable=False,server_default="gemini"),
    sa.Column("active_engine",sa.String(20),nullable=False,server_default="gemini"),
    sa.Column("automatic_fallback",sa.Boolean(),nullable=False,server_default=sa.true()),
    sa.Column("ai_consent",sa.Boolean(),nullable=False,server_default=sa.false()),
    sa.Column("subjects",sa.JSON(),nullable=False,server_default="[]"),
    sa.Column("company",sa.String(120),nullable=False,server_default=""),
    sa.Column("engine_events",sa.JSON(),nullable=False,server_default="[]"),
]
TURN = [
    sa.Column("question_key",sa.String(30),nullable=True),
    sa.Column("subject",sa.String(80),nullable=True),
    sa.Column("engine",sa.String(20),nullable=False,server_default="gemini"),
    sa.Column("evaluation_method",sa.String(20),nullable=True),
    sa.Column("skipped",sa.Boolean(),nullable=False,server_default=sa.false()),
    sa.Column("unscored_reason",sa.String(250),nullable=True),
]

def upgrade():
    for table, columns in (("coach_sessions",SESSION),("coach_turns",TURN)):
        for column in columns:
            op.add_column(table,column)

def downgrade():
    # This would discard new metadata. Prefer rolling the frontend/backend back
    # while retaining additive columns; only downgrade after an explicit backup.
    for table, columns in (("coach_turns",TURN),("coach_sessions",SESSION)):
        for column in reversed(columns):
            op.drop_column(table,column.name)
