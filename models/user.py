
from sqlalchemy import String
from sqlalchemy.orm import Mapped,mapped_column
from database import Base
import datetime
from datetime import timezone
from sqlalchemy import ForeignKey
from sqlalchemy.orm import relationship



class User(Base):
    __tablename__ = "Users"
    __table_args__ = {"schema": "public"}
    id: Mapped[int] = mapped_column(primary_key=True,autoincrement=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("public.Users.id"), nullable=False)
    password_hash:Mapped[str]=mapped_column(String(255),nullable=False)
    name:Mapped[str]=mapped_column(String(30),nullable=False)
    role:Mapped[str]=mapped_column(String(10),nullable=False)
    email:Mapped[str]=mapped_column(String(40),unique=True,nullable=False)
    is_verified: Mapped[bool] = mapped_column(default=False, nullable=False)
    created_at: Mapped[datetime.datetime] = mapped_column(nullable=False,default=lambda: datetime.datetime.now(timezone.utc))
    
