import os
import time
import json
import urllib.parse
import feedparser
import requests
from dotenv import load_dotenv
from google import genai
from google.genai import types
from supabase import create_client

load_dotenv()

ai_client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
supabase = create_client(os.getenv("SUPABASE_URL"), os.getenv("SUPABASE_SECRET_KEY"))

def fetch_rss_headlines(celebrity_name):
    query = urllib.parse.quote(f'"{celebrity_name}" ("Comic Con" OR "premiere" OR "panel" OR "appearance" OR "festival")')
    rss_url = f"https://news.google.com/rss/search?q={query}&hl=en-US&gl=US&ceid=US:en"
    feed = feedparser.parse(rss_url)
    articles = []
    for entry in feed.entries[:8]:
        articles.append({
            "title": entry.title,
            "link": entry.link,
            "published": entry.get("published", "")
        })
    return articles

def extract_events_with_gemini(celebrity_name, articles):
    if not articles:
        return []

    prompt = f"""
    Analyze these recent news headlines for {celebrity_name}.
    Extract ONLY confirmed, upcoming public appearances (Comic-Cons, fan conventions, film premieres, festival panels, talk show tapings, or live tours).
    Ignore movie casting news, trailer releases, rumors, or past events.
    Today's date is 2026-12-13. Only include events happening on or after today, or announced for 2027.

    Return a JSON list of objects with these exact keys:
    - "event_name": string (name of convention, premiere, or show)
    - "event_type": string ("Comic-Con", "Film Premiere", "Panel", "Talk Show", or "Live Tour")
    - "city": string (e.g., "San Diego, CA" or "London, UK", or "TBA" if unknown)
    - "venue": string (venue name or "TBA")
    - "event_date": string in "YYYY-MM-DD" format (or null if exact date isn't stated)
    - "source_url": string (copy the exact "link" from the matching input article)
    - "ai_summary": string (1-sentence exciting summary for fans)

    If no confirmed upcoming appearances are found, return an empty list [].

    Articles:
    {json.dumps(articles)}
    """

    response = ai_client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0.1,
        ),
    )

    try:
        return json.loads(response.text)
    except Exception:
        return []

def run_scraper():
    celebs = supabase.table("celebrities").select("id, name").execute().data
    print(f"Scanning news for {len(celebs)} celebrities...\n")

    total_added = 0
    for celeb in celebs:
        name = celeb["name"]
        celeb_id = celeb["id"]
        articles = fetch_rss_headlines(name)
        events = extract_events_with_gemini(name, articles)
        time.sleep(4.5)

        for ev in events:
            ticket_search = f"https://www.stubhub.com/secure/search?q={urllib.parse.quote(ev['event_name'])}"
            record = {
                "celebrity_id": celeb_id,
                "celebrity_name": name,
                "event_name": ev["event_name"],
                "event_type": ev.get("event_type", "Appearance"),
                "city": ev.get("city", "TBA"),
                "venue": ev.get("venue", "TBA"),
                "event_date": ev.get("event_date"),
                "ticket_url": ticket_search,
                "source_url": ev["source_url"],
                "ai_summary": ev.get("ai_summary", "")
            }
            try:
                supabase.table("appearances").upsert(record, on_conflict="source_url").execute()
                print(f"[+] Saved: {name} -> {ev['event_name']} ({ev.get('city', 'TBA')})")
                total_added += 1
            except Exception as e:
                print(f"[!] Skipped duplicate or error for {name}: {e}")

    print(f"\nDone! Processed {total_added} appearance records.")

if __name__ == "__main__":
    run_scraper()