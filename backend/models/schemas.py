from pydantic import BaseModel, Field
from typing import Optional, List, Dict
from enum import Enum

class Verdict(str, Enum):
    RELIABLE = "RELIABLE"
    DOUBTFUL = "DOUBTFUL"
    FAKE     = "FAKE"

class AnalyzeRequest(BaseModel):
    text:         Optional[str] = Field(None)
    image_url:    Optional[str] = Field(None)
    video_url:    Optional[str] = Field(None)
    source_url:   Optional[str] = Field(None)
    account_name: Optional[str] = Field(None)
    platform:     Optional[str] = Field(None)
    lang:         Optional[str] = Field("fr")

class ServiceResult(BaseModel):
    score:  float
    flags:  List[str] = []
    detail: str = ""

class AnalyzeResponse(BaseModel):
    verdict:        Verdict
    label:          str
    score:          float
    confidence:     str = "medium"          # "high" | "medium" | "low"
    flags:          List[str]
    explanation:    str
    service_scores: Optional[Dict[str, float]] = None   # per-engine breakdown
    content_type:   str = "text"            # "text" | "image" | "video" | "mixed"
