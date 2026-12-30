"""Add one-time password recovery and access/refresh token versioning."""
from alembic import op
import sqlalchemy as sa

revision = "0004_password_recovery"
down_revision = "0003_dual_engine"
branch_labels = None
depends_on = None

def upgrade():
    op.add_column("users", sa.Column("auth_version", sa.Integer(), nullable=False, server_default="0"))
    op.add_column("users", sa.Column("recovery_digest", sa.String(64), nullable=True))
    op.add_column("users", sa.Column("reset_digest", sa.String(64), nullable=True))
    op.add_column("users", sa.Column("reset_expires_at", sa.DateTime(timezone=True), nullable=True))
    op.add_column("coach_refresh_tokens", sa.Column("auth_version", sa.Integer(), nullable=False, server_default="0"))

def downgrade():
    op.drop_column("coach_refresh_tokens", "auth_version")
    for column in ("reset_expires_at", "reset_digest", "recovery_digest", "auth_version"):
        op.drop_column("users", column)
