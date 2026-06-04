import csv
import html
import json
import re
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / "\u6570\u636e"
CARDS_JSON = ROOT / "cards_db_work" / "hearthstonejson_latest_zhCN_cards.json"
TIER_DIR = DATA_DIR / "1-7\u672c\u968f\u4ece"
if not TIER_DIR.exists():
    TIER_DIR = DATA_DIR / "1-7\u672c\u968f\u5904"
TRIBE_DIR = DATA_DIR / "10\u5927\u79cd\u65cf+\u4e2d\u7acb"

RACE_LABELS = {
    "BEAST": "\u91ce\u517d",
    "MURLOC": "\u9c7c\u4eba",
    "MECHANICAL": "\u673a\u68b0",
    "MECH": "\u673a\u68b0",
    "DEMON": "\u6076\u9b54",
    "DRAGON": "\u9f99",
    "PIRATE": "\u6d77\u76d7",
    "ELEMENTAL": "\u5143\u7d20",
    "QUILBOAR": "\u91ce\u732a\u4eba",
    "UNDEAD": "\u4ea1\u7075",
    "NAGA": "\u7eb3\u8fe6",
    "ALL": "\u5168\u90e8\u79cd\u65cf",
    "NONE": "\u4e2d\u7acb",
}

KEYWORD_LABELS = {
    "TAUNT": "\u5632\u8bbd",
    "DIVINE_SHIELD": "\u5723\u76fe",
    "POISONOUS": "\u5267\u6bd2",
    "VENOMOUS": "\u70c8\u6bd2",
    "REBORN": "\u590d\u751f",
    "DEATHRATTLE": "\u4ea1\u8bed",
    "BATTLECRY": "\u6218\u543c",
    "WINDFURY": "\u98ce\u6012",
    "MEGA_WINDFURY": "\u8d85\u7ea7\u98ce\u6012",
    "DISCOVER": "\u53d1\u73b0",
    "MAGNETIC": "\u78c1\u529b",
    "STEALTH": "\u6f5c\u884c",
    "LIFESTEAL": "\u5438\u8840",
    "CLEAVE": "\u987a\u5288",
    "FRENZY": "\u66b4\u6012",
    "AURA": "\u5149\u73af",
    "INSPIRE": "\u6fc0\u52b1",
    "OVERKILL": "\u8d85\u6740",
    "RUSH": "\u7a81\u88ad",
    "CHARGE": "\u51b2\u950b",
    "SPELLBURST": "\u6cd5\u672f\u8ff8\u53d1",
    "TRIGGER_VISUAL": "\u89e6\u53d1\u6548\u679c",
    "BACON_RALLY": "\u8fdb\u51fb",
    "BACON_BLOOD_GEM_TOOLTIP": "\u9c9c\u8840\u5b9d\u77f3",
    "BACON_PASS_TOOLTIP": "\u4f20\u9012",
    "BACON_REFRESH_TOOLTIP": "\u5237\u65b0",
    "BACON_SPELLCRAFT_ID": "\u5851\u9020\u6cd5\u672f",
    "GEARS": "\u5851\u9020\u6cd5\u672f",
    "MODULAR": "\u78c1\u529b",
    "AVENGE": "\u590d\u4ec7",
    "CHOOSE_ONE": "\u6289\u62e9",
    "END_OF_TURN_TRIGGER": "\u56de\u5408\u7ed3\u675f\u65f6",
    "START_OF_COMBAT": "\u6218\u6597\u5f00\u59cb\u65f6",
    "InvisibleDeathrattle": "\u9690\u85cf\u4ea1\u8bed",
}

TEXT_KEYWORDS = [
    "\u5632\u8bbd",
    "\u5723\u76fe",
    "\u53d1\u73b0",
    "\u98ce\u6012",
    "\u590d\u4ec7",
    "\u590d\u751f",
    "\u5149\u73af",
    "\u56de\u5408\u7ed3\u675f\u65f6",
    "\u8fdb\u51fb",
    "\u6289\u62e9",
    "\u5267\u6bd2",
    "\u70c8\u6bd2",
    "\u6f5c\u884c",
    "\u4ea1\u8bed",
    "\u9c9c\u8840\u5b9d\u77f3",
    "\u6218\u6597\u5f00\u59cb\u65f6",
    "\u6218\u543c",
    "\u78c1\u529b",
    "\u5851\u9020\u6cd5\u672f",
    "\u5237\u65b0",
    "\u541e\u98df",
    "\u9152\u9986\u6cd5\u672f",
]

TAG_ALIASES = {
    "\u6bd2\u6027": "\u70c8\u6bd2",
    "\u989d\u5916\u5173\u952e\u8bcd": "\u989d\u5916\u5173\u952e\u8bcd",
}

FILENAME_ORDER = [
    "\u91ce\u517d",
    "\u9c7c\u4eba",
    "\u673a\u68b0",
    "\u6076\u9b54",
    "\u9f99",
    "\u6d77\u76d7",
    "\u5143\u7d20",
    "\u91ce\u732a\u4eba",
    "\u4ea1\u7075",
    "\u7eb3\u8fe6",
    "\u5168\u90e8\u79cd\u65cf",
    "\u4e2d\u7acb",
]


def clean_text(value):
    if not value:
        return ""
    text = value.replace("\r", "").replace("\n", " ")
    text = re.sub(r"<[^>]+>", "", text)
    text = html.unescape(text)
    text = re.sub(r"\s+", " ", text).strip()
    text = re.sub(r"(?<=[\u4e00-\u9fff])\s+(?=[\u4e00-\u9fff0-9])", "", text)
    text = re.sub(r"(?<=[\u3002\uff01\uff1f\uff09])\d(?=[\u4e00-\u9fff]).*$", "", text)
    return text


def slugify_id(card_id):
    normalized = unicodedata.normalize("NFKD", card_id.lower())
    normalized = re.sub(r"[^a-z0-9]+", "_", normalized).strip("_")
    return f"bg_{normalized}" if not normalized.startswith("bg") else normalized


def race_labels(card):
    races = card.get("races") or ["NONE"]
    return [RACE_LABELS.get(r, r) for r in races]


def keyword_labels(card, text):
    labels = []
    seen = set()
    for tag in (card.get("mechanics") or []) + (card.get("referencedTags") or []):
        label = KEYWORD_LABELS.get(tag, tag)
        label = TAG_ALIASES.get(label, label)
        if label not in seen:
            labels.append(label)
            seen.add(label)
    for term in TEXT_KEYWORDS:
        if term in text and term not in seen:
            labels.append(term)
            seen.add(term)
    return labels


def sort_key(item):
    return (item["tavernTier"], item["tribesText"], item["name"], item["dbfId"])


def render_items(title, items):
    lines = [
        title,
        f"\u6570\u91cf\uff1a{len(items)}",
        "\u6765\u6e90\uff1aHearthstoneJSON latest zhCN cards.json\uff1b\u5b57\u6bb5 isBattlegroundsPoolMinion=true\uff0c\u6392\u9664\u91d1\u8272\u968f\u4ece\u3002",
        "",
    ]
    for item in sorted(items, key=sort_key):
        keywords = "\u3001".join(item["keywords"]) if item["keywords"] else "\u65e0"
        text = item["text"] if item["text"] else "\u65e0"
        golden = item.get("golden") or {}
        golden_keywords = "\u3001".join(golden.get("keywords", [])) if golden.get("keywords") else "\u65e0"
        golden_text = golden.get("text") or "\u65e0"
        lines.append(f"\u3010{item['name']}\u3011")
        lines.append(
            f"\u666e\u901a\uff1a{item['tavernTier']}\u672c {item['attack']}/{item['health']} {item['tribesText']}"
        )
        lines.append(f"\u666e\u901a\u6548\u679c\uff1a{text}")
        lines.append(f"\u666e\u901a\u5173\u952e\u8bcd/\u673a\u5236\uff1a{keywords}")
        lines.append(f"\u666e\u901aID\uff1a{item['cardId']} / dbfId {item['dbfId']}")
        if golden:
            lines.append(
                f"\u91d1\u8272\uff1a{item['tavernTier']}\u672c {golden['attack']}/{golden['health']} {item['tribesText']}"
            )
            lines.append(f"\u91d1\u8272\u6548\u679c\uff1a{golden_text}")
            lines.append(f"\u91d1\u8272\u5173\u952e\u8bcd/\u673a\u5236\uff1a{golden_keywords}")
            lines.append(f"\u91d1\u8272ID\uff1a{golden['cardId']} / dbfId {golden['dbfId']}")
        else:
            lines.append("\u91d1\u8272\uff1a\u672a\u627e\u5230\u91d1\u8272\u7248\u672c\u6570\u636e")
        lines.append("")
    return "\n".join(lines).rstrip() + "\n"


def main():
    cards = json.loads(CARDS_JSON.read_text(encoding="utf-8"))
    cards_by_dbf = {card.get("dbfId"): card for card in cards if card.get("dbfId") is not None}
    minion_cards = [
        card
        for card in cards
        if card.get("type") == "MINION"
        and card.get("isBattlegroundsPoolMinion")
        and not card.get("battlegroundsNormalDbfId")
    ]

    items = []
    for card in minion_cards:
        text = clean_text(card.get("text", ""))
        tribes = race_labels(card)
        golden_card = cards_by_dbf.get(card.get("battlegroundsPremiumDbfId"))
        golden = None
        if golden_card:
            golden_text = clean_text(golden_card.get("text", ""))
            golden = {
                "cardId": golden_card["id"],
                "dbfId": golden_card["dbfId"],
                "attack": int(golden_card["attack"]),
                "health": int(golden_card["health"]),
                "text": golden_text,
                "keywords": keyword_labels(golden_card, golden_text),
            }
        items.append(
            {
                "id": slugify_id(card["id"]),
                "cardId": card["id"],
                "dbfId": card["dbfId"],
                "name": card["name"],
                "tavernTier": int(card["techLevel"]),
                "attack": int(card["attack"]),
                "health": int(card["health"]),
                "tribes": tribes,
                "tribesText": " / ".join(tribes),
                "keywords": keyword_labels(card, text),
                "text": text,
                "goldenDbfId": card.get("battlegroundsPremiumDbfId"),
                "golden": golden,
                "sourceSet": card.get("set", ""),
            }
        )
    items.sort(key=sort_key)

    TIER_DIR.mkdir(parents=True, exist_ok=True)
    TRIBE_DIR.mkdir(parents=True, exist_ok=True)

    (DATA_DIR / "\u9152\u9986\u6218\u68cb\u968f\u4ece\u4fe1\u606f\u603b\u8868.json").write_text(
        json.dumps(
            {
                "source": "https://api.hearthstonejson.com/v1/latest/zhCN/cards.json",
                "targetReference": "https://hsreplay.net/battlegrounds/minions/",
                "filter": "type=MINION, isBattlegroundsPoolMinion=true, excluding golden cards with battlegroundsNormalDbfId",
                "count": len(items),
                "minions": items,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    with (DATA_DIR / "\u9152\u9986\u6218\u68cb\u968f\u4ece\u4fe1\u606f\u603b\u8868.csv").open(
        "w", encoding="utf-8-sig", newline=""
    ) as f:
        writer = csv.DictWriter(
            f,
            fieldnames=[
                "id",
                "cardId",
                "dbfId",
                "name",
                "tavernTier",
                "attack",
                "health",
                "tribesText",
                "keywords",
                "text",
                "goldenDbfId",
                "goldenCardId",
                "goldenAttack",
                "goldenHealth",
                "goldenKeywords",
                "goldenText",
                "sourceSet",
            ],
        )
        writer.writeheader()
        for item in items:
            row = dict(item)
            row["keywords"] = "\u3001".join(item["keywords"])
            golden = row.pop("golden", None) or {}
            row["goldenCardId"] = golden.get("cardId", "")
            row["goldenAttack"] = golden.get("attack", "")
            row["goldenHealth"] = golden.get("health", "")
            row["goldenKeywords"] = "\u3001".join(golden.get("keywords", []))
            row["goldenText"] = golden.get("text", "")
            row.pop("tribes", None)
            writer.writerow(row)

    by_tier = defaultdict(list)
    for item in items:
        by_tier[item["tavernTier"]].append(item)
    for tier in range(1, 8):
        tier_folder = TIER_DIR / f"{tier}\u672c"
        tier_target = tier_folder / f"{tier}\u672c\u968f\u4ece.txt" if tier_folder.exists() else TIER_DIR / f"{tier}\u672c\u968f\u4ece.txt"
        tier_target.write_text(
            render_items(f"{tier}\u672c\u968f\u4ece", by_tier[tier]),
            encoding="utf-8",
        )

    by_tribe = defaultdict(list)
    for item in items:
        for tribe in item["tribes"]:
            by_tribe[tribe].append(item)
    for tribe in FILENAME_ORDER:
        (TRIBE_DIR / f"{tribe}.txt").write_text(
            render_items(f"{tribe}\u968f\u4ece", by_tribe[tribe]),
            encoding="utf-8",
        )

    mechanics = sorted({keyword for item in items for keyword in item["keywords"]})
    (DATA_DIR / "\u673a\u5236_\u4ece\u5f53\u524d\u968f\u4ece\u63d0\u53d6.txt").write_text(
        "\n".join(mechanics) + "\n",
        encoding="utf-8",
    )

    tier_counts = Counter(item["tavernTier"] for item in items)
    summary_lines = [
        "\u9152\u9986\u6218\u68cb\u968f\u4ece\u4fe1\u606f\u6574\u7406\u8bf4\u660e",
        "",
        "\u6570\u636e\u6765\u6e90\uff1a",
        "- \u76ee\u6807\u53c2\u8003\uff1ahttps://hsreplay.net/battlegrounds/minions/",
        "- \u5b9e\u9645\u7ed3\u6784\u5316\u6570\u636e\uff1ahttps://api.hearthstonejson.com/v1/latest/zhCN/cards.json",
        "",
        "\u6574\u7406\u89c4\u5219\uff1a",
        "- \u4ec5\u4fdd\u7559 type=MINION \u4e14 isBattlegroundsPoolMinion=true \u7684\u5f53\u524d\u9152\u9986\u6c60\u968f\u4ece\u3002",
        "- \u6392\u9664\u5e26 battlegroundsNormalDbfId \u7684\u91d1\u8272\u968f\u4ece\uff0c\u907f\u514d\u91cd\u590d\u3002",
        "- \u4fdd\u7559\u4e2d\u6587\u540d\u79f0\u3001\u9152\u9986\u7b49\u7ea7\u3001\u653b\u51fb\u3001\u751f\u547d\u3001\u79cd\u65cf\u3001\u6548\u679c\u6587\u672c\u3001\u5173\u952e\u8bcd/\u673a\u5236\u3001cardId\u3001dbfId\u3002",
        "- \u201c\u5168\u90e8\u79cd\u65cf\u201d\u4f5c\u4e3a\u72ec\u7acb\u7279\u6b8a\u5206\u7c7b\uff0c\u4e0d\u91cd\u590d\u653e\u5165\u5341\u4e2a\u79cd\u65cf\u6587\u4ef6\u3002",
        "",
        f"\u603b\u6570\uff1a{len(items)}",
        "",
        "\u6309\u9152\u9986\u7b49\u7ea7\u6570\u91cf\uff1a",
    ]
    for tier, count in sorted(tier_counts.items()):
        summary_lines.append(f"- {tier}\u672c\uff1a{count}")
    summary_lines.extend(["", "\u6309\u79cd\u65cf\u6570\u91cf\uff1a"])
    for tribe in FILENAME_ORDER:
        summary_lines.append(f"- {tribe}\uff1a{len(by_tribe[tribe])}")
    summary_lines.append("")
    (DATA_DIR / "\u968f\u4ece\u4fe1\u606f\u6574\u7406\u8bf4\u660e.md").write_text(
        "\n".join(summary_lines),
        encoding="utf-8",
    )

    print(f"created {len(items)} minions")
    print("by tier", dict(sorted(tier_counts.items())))
    print("by tribe", {tribe: len(by_tribe[tribe]) for tribe in FILENAME_ORDER})


if __name__ == "__main__":
    main()
