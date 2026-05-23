"""
narrative_generation.py – AI narrative writing for Xenvue reports.

Uses Groq's OpenAI-compatible API to generate human-centred report sections.

Configuration (set in backend/.env):
  GROQ_API_KEY  – API key from https://console.groq.com/
"""
import os
from openai import OpenAI

# ── Groq client (OpenAI-compatible) ──────────────────────────────────────────
_groq_client = None

# Groq model to use. llama-3.3-70b-versatile gives strong quality on the free tier.
GROQ_MODEL = os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile")


def get_groq_client() -> OpenAI:
    """Return a cached Groq OpenAI client, creating it on first use."""
    global _groq_client
    if _groq_client is not None:
        return _groq_client

    groq_key = os.environ.get("GROQ_API_KEY")
    if not groq_key:
        raise RuntimeError(
            "GROQ_API_KEY environment variable is not set. "
            "Obtain a free key at https://console.groq.com/ and add it to backend/.env"
        )

    _groq_client = OpenAI(
        api_key=groq_key,
        base_url="https://api.groq.com/openai/v1",
    )
    return _groq_client


def generate_narrative(section: str, data_points: str, stakeholder_type: str = "general") -> str:
    """
    Call Groq to write one narrative section of a public health report.

    Parameters
    ----------
    section : str
        The section name, e.g. "Executive Summary", "Bias Risks".
    data_points : str
        Statistical findings and data to base the narrative on.
    stakeholder_type : str
        The target audience, e.g. "policymaker", "community", "researcher".

    Returns
    -------
    str
        The generated narrative text.
    """
    messages = [
        {
            "role": "system",
            "content": (
                "You are a public health data analyst writing clear, concise, "
                "human-centred explanations for report sections."
            ),
        },
        {
            "role": "user",
            "content": (
                f"Write the {section} for a {stakeholder_type} audience, "
                f"using these findings: {data_points}"
            ),
        },
    ]

    groq_client = get_groq_client()
    response = groq_client.chat.completions.create(
        model=GROQ_MODEL,
        messages=messages,
        max_tokens=300,
        temperature=0.5,
    )
    return response.choices[0].message.content.strip()
