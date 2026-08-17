import asyncio
from typing import AsyncIterator

import aiohttp
import yt_dlp
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.database import get_db
from backend.app.models.user import User
from backend.app.models.download import Download
from backend.app.models.schemas import SearchResponse, SearchResult, StreamRequest
from backend.app.utils.auth import get_current_user, get_optional_user

router = APIRouter(prefix="/music", tags=["music"])

_YDL_SEARCH_OPTS = {
    "quiet": True,
    "no_warnings": True,
    "extract_flat": True,
    "default_search": "ytsearch5",
    "noplaylist": True,
    "skip_download": True,
}


def _extract_info_sync(query: str) -> list[dict]:
    with yt_dlp.YoutubeDL(_YDL_SEARCH_OPTS) as ydl:
        info = ydl.extract_info(f"ytsearch5:{query}", download=False)
    entries = info.get("entries", []) if info else []
    return entries


@router.get("/search", response_model=SearchResponse)
async def search(
    q: str,
    user: User | None = Depends(get_optional_user),
) -> SearchResponse:
    if not q.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")

    try:
        entries = await asyncio.to_thread(_extract_info_sync, q)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Search failed: {exc}")

    results: list[SearchResult] = []
    for entry in entries:
        if entry is None:
            continue
        url = entry.get("url") or entry.get("webpage_url") or ""
        if entry.get("id"):
            url = url or f"https://www.youtube.com/watch?v={entry['id']}"
        results.append(
            SearchResult(
                id=entry.get("id", ""),
                title=entry.get("title", "Untitled"),
                url=url,
                thumbnail=entry.get("thumbnail"),
                duration=entry.get("duration"),
                channel=entry.get("channel") or entry.get("uploader"),
                view_count=entry.get("view_count"),
            )
        )

    return SearchResponse(query=q, results=results)


def _get_format_url_sync(video_url: str, format_id: str) -> dict:
    opts = {
        "quiet": True,
        "no_warnings": True,
        "noplaylist": True,
        "skip_download": True,
        "format": format_id,
    }

    with yt_dlp.YoutubeDL(opts) as ydl:
        info = ydl.extract_info(video_url, download=False)

    if not info:
        raise ValueError("Could not extract info")

    # When yt-dlp selects a single format, the actual format
    # information is stored in `requested_formats` or directly
    # in the returned info object. `info["format"]` is often
    # just a human-readable string, NOT a dictionary.
    requested_formats = info.get("requested_formats")

    if requested_formats:
        fmt = requested_formats[0]
    else:
        fmt = info

    if not isinstance(fmt, dict):
        raise ValueError("yt-dlp returned an invalid format")

    stream_url = fmt.get("url") or fmt.get("manifest_url") or ""

    if not stream_url:
        raise ValueError("No direct stream URL found")

    return {
        "stream_url": stream_url,
        "title": info.get("title", ""),
        "thumbnail": info.get("thumbnail"),
        "duration": info.get("duration"),
        "format_id": fmt.get("format_id", format_id),
    }

async def _proxy_stream(url: str, headers: dict | None = None) -> AsyncIterator[bytes]:
    async with aiohttp.ClientSession() as session:
        async with session.get(url, headers=headers) as resp:
            if resp.status != 200:
                raise HTTPException(status_code=502, detail="Upstream fetch failed")
            async for chunk in resp.content.iter_chunked(64 * 1024):
                yield chunk


@router.post("/stream")
async def stream_content(
    body: StreamRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
    user: User | None = Depends(get_optional_user),
) -> StreamingResponse:
    if not body.video_url.strip():
        raise HTTPException(status_code=400, detail="video_url is required")

    try:
        info = await asyncio.to_thread(
            _get_format_url_sync, body.video_url, body.format_id
        )
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Stream extraction failed: {exc}")

    if user:
        dl = Download(
            user_id=user.id,
            video_url=body.video_url,
            title=info["title"],
            thumbnail=info.get("thumbnail"),
            duration=info.get("duration"),
            format_id=info["format_id"],
        )
        db.add(dl)

    range_header = request.headers.get("range")
    proxy_headers: dict[str, str] = {}
    if range_header:
        proxy_headers["Range"] = range_header

    content_type = "video/mp4"
    return StreamingResponse(
        _proxy_stream(info["stream_url"], proxy_headers),
        media_type=content_type,
        headers={
            "Accept-Ranges": "bytes",
            "Content-Disposition": f'inline; filename="{info["title"]}.mp4"',
        },
    )


@router.get("/formats")
async def get_formats(video_url: str) -> dict:
    if not video_url.strip():
        raise HTTPException(status_code=400, detail="video_url is required")

    opts = {
        "quiet": True,
        "no_warnings": True,
        "noplaylist": True,
        "skip_download": True,
    }
    try:
        with yt_dlp.YoutubeDL(opts) as ydl:
            info = await asyncio.to_thread(ydl.extract_info, video_url, False)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Format extraction failed: {exc}")

    if info is None:
        raise HTTPException(status_code=404, detail="No info found")

    formats = []
    for fmt in info.get("formats", []):
        vcodec = fmt.get("vcodec", "none")
        acodec = fmt.get("acodec", "none")
        if vcodec != "none" and acodec != "none":
            formats.append(
                {
                    "format_id": fmt.get("format_id"),
                    "ext": fmt.get("ext"),
                    "resolution": fmt.get("resolution"),
                    "fps": fmt.get("fps"),
                    "filesize": fmt.get("filesize") or fmt.get("filesize_approx"),
                }
            )

    return {
        "title": info.get("title"),
        "duration": info.get("duration"),
        "thumbnail": info.get("thumbnail"),
        "formats": formats,
    }
