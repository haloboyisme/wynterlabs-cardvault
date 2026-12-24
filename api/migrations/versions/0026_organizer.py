"""Keep optional organization and price rules with each private holding."""
import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects.postgresql import JSONB

revision = "0026_organizer"
down_revision = "0025_scan_diagnostics"
branch_labels = depends_on = None


def upgrade():
    op.add_column("collection_items", sa.Column("organizer", sa.JSON().with_variant(JSONB(), "postgresql"), nullable=True))


def downgrade():
    op.drop_column("collection_items", "organizer")
