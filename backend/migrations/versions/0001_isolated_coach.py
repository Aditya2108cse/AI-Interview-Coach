"""Create isolated coach data tables without altering legacy data."""
from alembic import op
from app.models.user import User
from app.models.coach import RefreshToken, CoachResume, CoachSession, CoachTurn

revision = "0001_isolated_coach"
down_revision = None
branch_labels = None
depends_on = None

def upgrade():
    bind = op.get_bind()
    # Existing users and their password hashes remain intact.
    User.__table__.create(bind, checkfirst=True)
    for model in (RefreshToken, CoachResume, CoachSession, CoachTurn):
        model.__table__.create(bind, checkfirst=True)

def downgrade():
    raise RuntimeError("Downgrade would remove interview data. Restore a verified database backup instead.")
