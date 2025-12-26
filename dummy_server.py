# from fastapi import FastAPI
# from fastapi.middleware.cors import CORSMiddleware

# app = FastAPI()

# # For local dev: allow your extension / dev pages to call it
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["*"],
#     allow_credentials=False,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# DUMMY_RESPONSE = {
#   "article": {
#     "title": "New Climate Policy Announced by World Leaders",
#     "url": "https://example.com/climate-policy-2025",
#     "content": "World leaders gathered today to announce a comprehensive new climate policy aimed at reducing global carbon emissions by 50% by 2030. The historic agreement, signed by 195 nations at the UN Climate Summit, represents the most ambitious climate action plan to date. Environmental groups have praised the initiative, while some business leaders have expressed concerns about potential economic impacts.",
#     "author": "Jane Smith",
#     "publishedAt": "2025-11-04T10:30:00Z",
#     "source": "Example News"
#   },
#   "trustScore": 72,
#   "biasAnalysis": {
#     "overallBias": "center-left",
#     "biasScore": -25,
#     "confidence": 78,
#     "indicators": {
#       "language": "Uses emotionally charged language favoring environmental action. Examples include: 'catastrophic consequences', 'urgent crisis', 'bold action needed now'. The article employs adjectives like 'groundbreaking' and 'historic' when describing the policy, while opposition is characterized as 'resistance' rather than 'disagreement'.",
#       "sources": "Primarily quotes environmental activists (5 quotes) and Democratic politicians (4 quotes), with limited representation from Republican lawmakers (1 quote) and business leaders (1 quote). Notable absence of economists or policy analysts who might provide neutral perspectives on economic impacts.",
#       "framing": "Frames policy as urgent necessity without equal coverage of opposing views. Lead paragraph emphasizes environmental benefits while economic concerns are relegated to final paragraphs. The article structure presents climate action as consensus position with critics portrayed as outliers."
#     },
#     "sentiment": "positive"
#   },
#   "keyClaims": [
#     {
#       "id": "1",
#       "claim": "World leaders unanimously agreed to reduce carbon emissions by 50% by 2030",
#       "verdict": "mostly-true",
#       "confidence": 85,
#       "evidence": [
#         {
#           "source": "UN Climate Summit",
#           "url": "https://example.com/un-statement",
#           "excerpt": "195 nations signed the agreement with specific emission reduction targets..."
#         },
#         {
#           "source": "Reuters",
#           "url": "https://example.com/reuters-coverage",
#           "excerpt": "While most countries agreed, several developing nations expressed reservations..."
#         }
#       ]
#     },
#     {
#       "id": "2",
#       "claim": "The policy will create 10 million green jobs globally",
#       "verdict": "mixed",
#       "confidence": 62,
#       "evidence": [
#         {
#           "source": "Economic Policy Institute",
#           "url": "https://example.com/epi-study",
#           "excerpt": "Estimates range from 5-15 million jobs depending on implementation..."
#         }
#       ]
#     },
#     {
#       "id": "3",
#       "claim": "Scientists warn this is the last chance to prevent catastrophic climate change",
#       "verdict": "mostly-true",
#       "confidence": 78,
#       "evidence": [
#         {
#           "source": "IPCC Report 2024",
#           "url": "https://example.com/ipcc",
#           "excerpt": "Current decade is critical for preventing irreversible tipping points..."
#         }
#       ]
#     }
#   ],
#   "factChecks": [
#     {
#       "id": "1",
#       "source": "PolitiFact",
#       "url": "https://example.com/politifact-check",
#       "title": "Fact-checking claims about the new climate policy",
#       "verdict": "mostly-true",
#       "publishedAt": "2025-11-04T14:00:00Z"
#     },
#     {
#       "id": "2",
#       "source": "FactCheck.org",
#       "url": "https://example.com/factcheck-org",
#       "title": "Climate policy job creation claims examined",
#       "verdict": "mixed",
#       "publishedAt": "2025-11-04T13:30:00Z"
#     },
#     {
#       "id": "3",
#       "source": "Snopes",
#       "url": "https://example.com/snopes-check",
#       "title": "Did world leaders agree on emission targets?",
#       "verdict": "true",
#       "publishedAt": "2025-11-04T15:00:00Z"
#     }
#   ],
#   "relatedArticles": [
#     {
#       "id": "1",
#       "title": "Climate Policy Faces Republican Opposition",
#       "source": "Conservative Daily",
#       "url": "https://example.com/article1",
#       "bias": "right",
#       "publishedAt": "2025-11-04T11:00:00Z",
#       "excerpt": "Republican lawmakers expressed strong opposition to the new climate regulations..."
#     },
#     {
#       "id": "2",
#       "title": "Global Leaders Reach Climate Agreement",
#       "source": "Reuters",
#       "url": "https://example.com/article2",
#       "bias": "center",
#       "publishedAt": "2025-11-04T10:45:00Z",
#       "excerpt": "An international climate agreement was reached following two days of negotiations..."
#     },
#     {
#       "id": "3",
#       "title": "Environmental Groups Praise New Climate Initiative",
#       "source": "Progressive Times",
#       "url": "https://example.com/article3",
#       "bias": "left",
#       "publishedAt": "2025-11-04T11:15:00Z",
#       "excerpt": "Environmental organizations celebrated the announcement as a crucial step forward..."
#     },
#     {
#       "id": "4",
#       "title": "Business Leaders Express Concerns Over Climate Regulations",
#       "source": "Business Journal",
#       "url": "https://example.com/article4",
#       "bias": "center-right",
#       "publishedAt": "2025-11-04T11:30:00Z",
#       "excerpt": "Industry executives warned that the new climate policy could impact economic growth..."
#     },
#     {
#       "id": "5",
#       "title": "Climate Policy Details and Economic Impact Analysis",
#       "source": "Associated Press",
#       "url": "https://example.com/article5",
#       "bias": "center",
#       "publishedAt": "2025-11-04T12:00:00Z",
#       "excerpt": "The policy includes provisions for renewable energy investment and carbon emission limits..."
#     }
#   ]
# }

# # DUMMY_RESPONSE = {
    
# #     "article": {
# #         "title": "New Climate Policy Announced by World Leaders",
# #         "url": "https://example.com/climate-policy-2025",
# #         "content": "World leaders gathered today to announce a comprehensive new climate policy...",
# #         "author": "Jane Smith",
# #         "publishedAt": "2025-11-04T10:30:00Z",
# #         "source": "Example News",
# #     },
# #     "trustScore": 72,
# #     "biasAnalysis": {
# #         "overallBias": "center-left",
# #         "biasScore": -25,
# #         "confidence": 78,
# #         "indicators": {
# #             "language": "Uses emotionally charged language favoring environmental action...",
# #             "sources": "Primarily quotes environmental activists and Democratic politicians...",
# #             "framing": "Frames policy as urgent necessity without equal coverage of opposing views..."
# #         },
# #         "sentiment": "positive",
# #     },
# #     "keyClaims": [
# #         {
# #             "id": "1",
# #             "claim": "World leaders unanimously agreed to reduce carbon emissions by 50% by 2030",
# #             "verdict": "mostly-true",
# #             "confidence": 85,
# #             "evidence": [
# #                 {
# #                     "source": "UN Climate Summit",
# #                     "url": "https://example.com/un-statement",
# #                     "excerpt": "195 nations signed the agreement with specific emission reduction targets..."
# #                 }
# #             ],
# #         }
# #     ],
# #     "factChecks": [
# #         {
# #             "id": "1",
# #             "source": "PolitiFact",
# #             "url": "https://example.com/politifact-check",
# #             "title": "Fact-checking claims about the new climate policy",
# #             "verdict": "mostly-true",
# #             "publishedAt": "2025-11-04T14:00:00Z",
# #         }
# #     ],
# #     "relatedArticles": [
# #         {
# #             "id": "1",
# #             "title": "Climate Policy Faces Republican Opposition",
# #             "source": "Conservative Daily",
# #             "url": "https://example.com/article1",
# #             "bias": "right",
# #             "publishedAt": "2025-11-04T11:00:00Z",
# #             "excerpt": "Republican lawmakers expressed strong opposition to the new climate regulations..."
# #         },
# #         {
# #             "id": "2",
# #             "title": "Global Leaders Reach Climate Agreement",
# #             "source": "Reuters",
# #             "url": "https://example.com/article2",
# #             "bias": "center",
# #             "publishedAt": "2025-11-04T10:45:00Z",
# #             "excerpt": "An international climate agreement was reached following two days of negotiations..."
# #         }
# #     ],
# # }

# @app.post("/analyze")
# def analyze(_payload: dict):
#     # ignore incoming data; return fixed package
#     return DUMMY_RESPONSE

# @app.get("/health")
# def health():
#     return {"ok": True}

# # if __name__ == "__main__":
# #     import uvicorn
# #     uvicorn.run(app, host="0.0.0.0", port=8000)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List, Literal
from datetime import datetime, timezone
import hashlib
import random

app = FastAPI()

# For local dev: allow your extension / dev pages to call it
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---- Incoming payload from extension ----
class AnalyzeRequest(BaseModel):
    title: Optional[str] = ""
    text: Optional[str] = ""
    url: Optional[str] = ""


Verdict = Literal["true", "mostly-true", "mixed", "mostly-false", "false", "unverified"]
Bias = Literal["left", "center-left", "center", "center-right", "right"]
Sentiment = Literal["positive", "neutral", "negative"]


def stable_rng(seed_str: str) -> random.Random:
    """
    Stable per-URL randomness so refreshing doesn't change values constantly.
    """
    h = hashlib.sha256((seed_str or "").encode("utf-8")).hexdigest()
    seed_int = int(h[:16], 16)
    return random.Random(seed_int)


def clamp(n: int, lo: int, hi: int) -> int:
    return max(lo, min(hi, n))


def bias_from_score(score: int) -> Bias:
    if score <= -60:
        return "left"
    if score <= -20:
        return "center-left"
    if score < 20:
        return "center"
    if score < 60:
        return "center-right"
    return "right"


@app.post("/analyze")
def analyze(payload: AnalyzeRequest):
    # --- Use incoming values ---
    url = (payload.url or "").strip()
    title = (payload.title or "").strip() or "Untitled article"
    text = (payload.text or "").strip()

    rng = stable_rng(url or title)

    trust_score = rng.randint(35, 92)
    bias_score = rng.randint(-80, 80)
    bias_conf = rng.randint(55, 95)
    sentiment: Sentiment = rng.choice(["positive", "neutral", "negative"])

    overall_bias: Bias = bias_from_score(bias_score)

    # Keep content short-ish so the popup doesn't choke on massive text
    content_preview = text[:1800] if text else ""

    verdicts: List[Verdict] = ["true", "mostly-true", "mixed", "mostly-false", "false", "unverified"]

    def mk_claim(i: int, claim_text: str):
        v = rng.choice(verdicts)
        conf = clamp(rng.randint(45, 95), 0, 100)
        return {
            "id": str(i),
            "claim": claim_text,
            "verdict": v,
            "confidence": conf,
            "evidence": [
                {
                    "source": "On-page content",
                    "url": url or "https://example.com",
                    "excerpt": (text[:180] + "...") if text else "No page text captured.",
                },
                {
                    "source": "Secondary coverage (dummy)",
                    "url": "https://example.com/coverage",
                    "excerpt": "This is placeholder evidence for UI testing.",
                },
            ],
        }

    # Simple dummy claims derived from title (good enough for UI testing)
    key_claims = [
        mk_claim(1, f"{title} (primary claim)"),
        mk_claim(2, "A key statistic in the article is supported by sources."),
        mk_claim(3, "The article implies a causal relationship that may be debated."),
    ]

    now = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")

    fact_checks = [
        {
            "id": "1",
            "source": "PolitiFact (dummy)",
            "url": "https://example.com/factcheck-1",
            "title": f"Fact-check: {title}",
            "verdict": rng.choice(["true", "mostly-true", "mixed", "mostly-false", "false"]),
            "publishedAt": now,
        },
        {
            "id": "2",
            "source": "Full Fact (dummy)",
            "url": "https://example.com/factcheck-2",
            "title": "Verification of key numbers mentioned in the article",
            "verdict": rng.choice(["true", "mostly-true", "mixed", "mostly-false", "false"]),
            "publishedAt": now,
        },
    ]

    related_articles = [
        {
            "id": "1",
            "title": f"Related: {title}",
            "source": "Example News",
            "url": "https://example.com/related-1",
            "bias": rng.choice(["left", "center-left", "center", "center-right", "right"]),
            "publishedAt": now,
            "excerpt": "Placeholder related article excerpt for UI testing.",
        },
        {
            "id": "2",
            "title": "Another angle on the same story",
            "source": "Another Outlet",
            "url": "https://example.com/related-2",
            "bias": rng.choice(["left", "center-left", "center", "center-right", "right"]),
            "publishedAt": now,
            "excerpt": "Placeholder excerpt focusing on a different framing.",
        },
    ]

    response = {
        "article": {
            "title": title,
            "url": url,
            "content": content_preview,
            "source": "Captured page",
            "publishedAt": now,
        },
        "trustScore": trust_score,
        "biasAnalysis": {
            "overallBias": overall_bias,
            "biasScore": bias_score,
            "confidence": bias_conf,
            "indicators": {
                "language": "Dummy: highlights loaded/charged language patterns for UI testing.",
                "sources": "Dummy: simulates whether multiple perspectives are cited.",
                "framing": "Dummy: simulates framing effects (what’s emphasized vs downplayed).",
            },
            "sentiment": sentiment,
        },
        "keyClaims": key_claims,
        "factChecks": fact_checks,
        "relatedArticles": related_articles,
    }

    # Helpful dev log
    print(f"[dummy_server] analyze() url={url!r} title={title!r} trust={trust_score} bias={bias_score}")

    return response


@app.get("/health")
def health():
    return {"ok": True}
