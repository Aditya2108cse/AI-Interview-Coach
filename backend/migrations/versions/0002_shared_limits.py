"""Add shared rate limits without changing existing records."""
from alembic import op
import sqlalchemy as sa

revision = "0002_shared_limits"
down_revision = "0001_isolated_coach"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "coach_rate_limits",
        sa.Column("key", sa.String(64), primary_key=True),
        sa.Column("window", sa.Integer(), primary_key=True),
        sa.Column("hits", sa.Integer(), nullable=False),
        sa.Column("expires_at", sa.Integer(), nullable=False),
    )
    op.create_index("ix_coach_rate_limits_expires_at", "coach_rate_limits", ["expires_at"])


def downgrade():
    op.drop_table("coach_rate_limits")
