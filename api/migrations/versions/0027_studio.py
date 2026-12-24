"""Private binder layouts, wishlists, price snapshots and alert state."""
import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects.postgresql import JSONB

revision = "0027_studio"
down_revision = "0026_organizer"
branch_labels = depends_on = None


def upgrade():
    for table, field in (("users", "studio"), ("collection_items", "price_log")):
        op.add_column(table, sa.Column(field, sa.JSON().with_variant(JSONB(), "postgresql"), nullable=True))


def downgrade():
    op.drop_column("collection_items", "price_log")
    op.drop_column("users", "studio")
