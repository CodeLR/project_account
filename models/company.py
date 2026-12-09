
from sqlalchemy import (
    String,
    Text,
    DateTime,
    Boolean,
    Integer,
    ForeignKey,
)
from sqlalchemy.orm import Mapped, mapped_column
from database import Base
import datetime
from datetime import timezone


class Company(Base):
    __tablename__ = "companies"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        autoincrement=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("public.Users.id"),
        nullable=False
    )

    name: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    website: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True
    )

    country: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    industry: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    # Оценка потенциала компании для продажи стали
    metal_potential: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True
    )

    # Вероятность потребности в закупке
    purchase_potential: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True
    )

    # Причина присвоенной оценки
    purchase_reason: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    # Категория клиента: A, B или C
    client_grade: Mapped[str | None] = mapped_column(
        String(1),
        nullable=True
    )

    # Дата последнего анализа компании
    last_analyzed_at: Mapped[datetime.datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )

    # Информация о найденных тендерах
    has_tenders: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False
    )

    tender_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0
    )

    created_at: Mapped[datetime.datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.datetime.now(timezone.utc)
    )
