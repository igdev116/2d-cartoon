"""Shared Cue Sheet helpers (SfxCue dataclass + Vietnamese keyword timestamp lookup)."""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Any


@dataclass
class SfxCue:
    """Single scheduled SFX event on the master timeline."""

    time: float
    kind: str  # "midi" or "foley"
    name: str
    params: dict[str, Any] = field(default_factory=dict)
    gain_db: float = 0.0
    label: str = ""


def _clean_token(text: str) -> str:
    return re.sub(r"[^\w\s]", "", text.lower()).strip()


def find_word_time(
    seg: dict[str, Any],
    keywords: str | list[str],
    fallback_frac: float = 0.0,
) -> float:
    """Find the start timestamp (seconds) of the first matching word/phrase in a segment."""
    if isinstance(keywords, str):
        keywords = [keywords]

    words = seg.get("words") or []
    cleaned = [_clean_token(w.get("word", "")) for w in words]

    for kw in keywords:
        tokens = [_clean_token(t) for t in kw.split() if _clean_token(t)]
        if not tokens:
            continue
        if len(tokens) == 1:
            target = tokens[0]
            for w, tok in zip(words, cleaned):
                if tok == target or target in tok:
                    return float(w["start"])
        else:
            span = len(tokens)
            for idx in range(len(cleaned) - span + 1):
                if cleaned[idx : idx + span] == tokens:
                    return float(words[idx]["start"])

    start = float(seg["start"])
    end = float(seg["end"])
    return start + (end - start) * fallback_frac
