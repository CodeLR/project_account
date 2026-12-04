from sqlalchemy import String,Text,DateTime
from sqlalchemy.orm import Mapped,mapped_column
from database import Base
import datetime
from datetime import timezone
from sqlalchemy import ForeignKey



class Company(Base):
    __tablename__ = "companies"
    id:Mapped[int] = mapped_column(primary_key=True,autoincrement=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("public.Users.id"),nullable=False)
    name:Mapped[str] = mapped_column(String(150),nullable=False)
    website:Mapped[str | None] = mapped_column(String(500),nullable=True)
    country:Mapped[str] = mapped_column(String(100),nullable=False)
    industry:Mapped[str | None] = mapped_column(String(150),nullable=True)
    description:Mapped[str | None] = mapped_column(Text,nullable=True)
    created_at: Mapped[datetime.datetime] = mapped_column(DateTime(timezone=True),nullable=False,default=lambda: datetime.datetime.now(timezone.utc)
)