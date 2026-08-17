from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy import desc

from backend.app.database import get_db
from backend.app.models.user import User
from backend.app.models.download import Download
from backend.app.models.schemas import DownloadLogResponse
from backend.app.utils.auth import get_current_user

router = APIRouter(prefix="/downloads", tags=["downloads"])


@router.get("/", response_model=list[DownloadLogResponse])
async def list_downloads(
    limit: int = 20,
    offset: int = 0,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[DownloadLogResponse]:
    result = await db.execute(
        select(Download)
        .where(Download.user_id == user.id)
        .order_by(desc(Download.created_at))
        .limit(limit)
        .offset(offset)
    )
    downloads = result.scalars().all()
    return [
        DownloadLogResponse(
            id=d.id,
            video_url=d.video_url,
            title=d.title,
            thumbnail=d.thumbnail,
            duration=d.duration,
            format_id=d.format_id,
            created_at=d.created_at,
        )
        for d in downloads
    ]


@router.get("/count")
async def download_count(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    from sqlalchemy import func

    result = await db.execute(
        select(func.count()).select_from(Download).where(Download.user_id == user.id)
    )
    count = result.scalar() or 0
    return {"count": count}
