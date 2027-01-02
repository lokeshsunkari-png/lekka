"""Agent tests. No network: every fetch is replaced with invented data."""
import io, json, os, sys, tempfile
from unittest import mock
ROOT = os.environ.get("LEKKA_ROOT") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
sys.path.insert(0, os.path.join(ROOT, "agents"))
import ipo_agent as ipo

bad = 0
def check(name, got, want):
    global bad
    ok = got == want; bad += not ok
    print("PASS" if ok else "FAIL", name, "" if ok else f"- expected {want}, got {got}")

def go(*titles):
    xml = "<rss><channel>" + "".join(f"<item><title>{t}</title><link>https://e.test</link></item>" for t in titles) + "</channel></rss>"
    with mock.patch.object(ipo.urllib.request, "urlopen", lambda *a, **k: io.BytesIO(xml.encode())):
        try: rows = ipo.news_issues()
        except Exception as e: return type(e).__name__
    return [(x["name"], ipo.screen(x)["verdict"]) for x in rows]

check("LK-02 one headline cannot reach CONSIDER", go("Totally Fake Ltd IPO subscribed 60 times, price band Rs 100 to Rs 106"), [("Totally Fake Ltd", "OPTIONAL")])
check("LK-02 NSE figures still can", ipo.screen({"source": "NSE", "subscription": 60, "size_cr": 500})["verdict"], "CONSIDER (5% bucket only)")
check("LK-02 NSE Emerge is treated as SME", go("Tiny Co IPO subscribed 300 times on NSE Emerge"), [("Tiny Co", "AVOID")])
check("LK-02 calendar headlines are not companies", go("January 2027 Indian IPO Calendar", "India IPO market", "December IPO rush"), [])
check("LK-02 real companies with such words stay", [n for n, _ in go("India Pesticides IPO opens today", "Indian Phosphate IPO price band")], ["India Pesticides", "Indian Phosphate"])
check("LK-13 malformed number does not crash", go("Foo Ltd IPO subscribed 1.2.3 times"), [("Foo Ltd", "OPTIONAL")])
import market_agent as mk
def price(last, closes):
    d = {"chart": {"result": [{"meta": {"regularMarketPrice": last}, "indicators": {"quote": [{"close": closes}]}}]}}
    with mock.patch.object(mk, "get_json", lambda *a, **k: d):
        r = mk.yahoo("^NSEI"); return r and r["last"]
check("LK-13 normal price accepted", price(25000, [24900, 24950, 25000]), 25000)
check("LK-13 2008/2020-size fall accepted", price(21700, [25000, 25000, 21700]), 21700)
check("LK-13 impossible prices rejected", [price(x, [25000, 25000, 25000]) for x in (2.5, 250000, -5, float("inf"))], [None] * 4)
with tempfile.TemporaryDirectory() as t, mock.patch.object(mk, "OUT", t), mock.patch.object(mk, "get_json", lambda *a, **k: None):
    check("LK-13 no data: nothing written, no crash", (mk.main(), os.listdir(t)), (0, []))
import re
y = open(os.path.join(ROOT, ".github/workflows/agents.yml"), encoding="utf-8").read()
check("LK-07 every action is pinned to a full commit", [u for u in re.findall(r"uses:\s*(\S+)", y) if not re.search(r"@[0-9a-f]{40}$", u)], [])
check("LK-13 no step hides a crash", "|| true" in y, False)
print("failed:", bad); sys.exit(1 if bad else 0)
