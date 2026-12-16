
"""Add role to users

Revision ID: 8c1d4a7f2b90
Revises: bbd747dffb6e
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "8c1d4a7f2b90"
down_revision: Union[str, Sequence[str], None] = "bbd747dffb6e"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "users",
        sa.Column(
            "role",
            sa.String(length=20),
            server_default="student",
            nullable=False
        )
    )

    op.alter_column(
        "users",
        "role",
        server_default=None
    )


def downgrade() -> None:
    op.drop_column("users", "role")
