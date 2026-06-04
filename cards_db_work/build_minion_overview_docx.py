import json
import re
import zipfile
from collections import Counter
from datetime import date
from pathlib import Path
from xml.sax.saxutils import escape


ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / "\u6570\u636e"
MINION_DIR = DATA_DIR / "1-7\u672c\u968f\u4ece"
JSON_PATH = DATA_DIR / "\u9152\u9986\u6218\u68cb\u968f\u4ece\u4fe1\u606f\u603b\u8868.json"
OUT_PATH = DATA_DIR / "\u9152\u9986\u6218\u68cb1-7\u672c\u968f\u4ece\u8d44\u6599\u6982\u89c8.docx"

BLUE = "2E74B5"
DARK_BLUE = "1F4D78"
TEXT = "1F2937"
MUTED = "64748B"
HEADER_FILL = "E8EEF5"
LIGHT_FILL = "F4F6F9"


def x(text):
    return escape(str(text), {'"': "&quot;"})


def r(text, bold=False, color=None, size=22):
    props = []
    if bold:
        props.append("<w:b/>")
    if color:
        props.append(f'<w:color w:val="{color}"/>')
    props.append(f'<w:sz w:val="{size}"/>')
    props.append(f'<w:szCs w:val="{size}"/>')
    props.append('<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft YaHei"/>')
    return f"<w:r><w:rPr>{''.join(props)}</w:rPr><w:t>{x(text)}</w:t></w:r>"


def p(text="", style=None, bold=False, color=None, size=22, after=120):
    ppr = [f'<w:spacing w:after="{after}" w:line="300" w:lineRule="auto"/>']
    if style:
        ppr.insert(0, f'<w:pStyle w:val="{style}"/>')
    return f"<w:p><w:pPr>{''.join(ppr)}</w:pPr>{r(text, bold=bold, color=color, size=size)}</w:p>"


def title(text):
    return p(text, "Title", False, TEXT, 40, 80)


def subtitle(text):
    return p(text, "Subtitle", False, MUTED, 22, 180)


def h1(text):
    return p(text, "Heading1", True, BLUE, 32, 160)


def h2(text):
    return p(text, "Heading2", True, BLUE, 26, 120)


def cell(text, width, header=False):
    fill = f'<w:shd w:fill="{HEADER_FILL}"/>' if header else ""
    text_color = DARK_BLUE if header else TEXT
    bold = header
    return (
        f'<w:tc><w:tcPr><w:tcW w:w="{width}" w:type="dxa"/>'
        '<w:tcMar><w:top w:w="80" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/>'
        '<w:start w:w="120" w:type="dxa"/><w:end w:w="120" w:type="dxa"/></w:tcMar>'
        f"{fill}</w:tcPr>{p(text, None, bold, text_color, 20, 20)}</w:tc>"
    )


def table(headers, rows, widths):
    grid = "".join(f'<w:gridCol w:w="{w}"/>' for w in widths)
    xml = [
        '<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/>'
        '<w:tblW w:w="9360" w:type="dxa"/><w:tblInd w:w="120" w:type="dxa"/>'
        '<w:tblBorders><w:top w:val="single" w:sz="4" w:color="CBD5E1"/>'
        '<w:left w:val="single" w:sz="4" w:color="CBD5E1"/>'
        '<w:bottom w:val="single" w:sz="4" w:color="CBD5E1"/>'
        '<w:right w:val="single" w:sz="4" w:color="CBD5E1"/>'
        '<w:insideH w:val="single" w:sz="4" w:color="CBD5E1"/>'
        '<w:insideV w:val="single" w:sz="4" w:color="CBD5E1"/></w:tblBorders>'
        '<w:tblLayout w:type="fixed"/></w:tblPr>',
        f"<w:tblGrid>{grid}</w:tblGrid>",
    ]
    xml.append("<w:tr>" + "".join(cell(h, w, True) for h, w in zip(headers, widths)) + "</w:tr>")
    for row in rows:
        xml.append("<w:tr>" + "".join(cell(v, w, False) for v, w in zip(row, widths)) + "</w:tr>")
    xml.append("</w:tbl>")
    return "".join(xml) + p("", after=120)


def clean_terms(values, limit=5):
    return "\u3001".join(v for v, _ in values[:limit]) if values else "\u65e0"


def image_count(tier):
    folder = MINION_DIR / f"{tier}\u672c"
    return len(list(folder.glob("*.png"))) if folder.exists() else 0


def text_file_name(tier):
    return f"{tier}\u672c/{tier}\u672c\u968f\u4ece.txt"


def representative(items, limit=6):
    names = []
    seen = set()
    for item in sorted(items, key=lambda m: (m["tribesText"], m["name"])):
        if item["name"] not in seen:
            names.append(item["name"])
            seen.add(item["name"])
        if len(names) >= limit:
            break
    return "\u3001".join(names)


def build_content():
    payload = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    minions = payload["minions"]
    by_tier = {tier: [m for m in minions if m["tavernTier"] == tier] for tier in range(1, 8)}
    tier_counts = Counter(m["tavernTier"] for m in minions)
    tribe_counts = Counter(t for m in minions for t in m["tribes"])

    body = []
    body.append(title("\u9152\u9986\u6218\u68cb1-7\u672c\u968f\u4ece\u8d44\u6599\u6982\u89c8"))
    body.append(subtitle(f"\u57fa\u4e8e\u672c\u5730\u76ee\u5f55 {MINION_DIR} \u548c\u5f53\u524d\u968f\u4ece\u603b\u8868\u6574\u7406\u3002\u751f\u6210\u65e5\u671f\uff1a{date.today().isoformat()}"))

    body.append(h1("\u4e00\u3001\u8d44\u6599\u8303\u56f4"))
    body.append(p("\u8be5\u76ee\u5f55\u6309\u9152\u9986\u7b49\u7ea7\u5206\u4e3a1\u672c\u52307\u672c\uff0c\u6bcf\u4e2a\u5b50\u76ee\u5f55\u4e2d\u4fdd\u7559\u5bf9\u5e94\u968f\u4ece\u56fe\u7247\u548c\u6587\u672c\u8bf4\u660e\u3002\u6587\u672c\u6761\u76ee\u5df2\u540c\u65f6\u5305\u542b\u666e\u901a\u7248\u4e0e\u91d1\u8272\u7248\u7684\u8eab\u6750\u3001\u6548\u679c\u3001\u5173\u952e\u8bcd/\u673a\u5236\u548cID\u3002"))
    body.append(
        table(
            ["\u9879\u76ee", "\u5185\u5bb9"],
            [
                ["\u6570\u636e\u6765\u6e90", "\u672c\u5730JSON\u603b\u8868\uff1b\u521d\u59cb\u53c2\u8003HSReplay Battlegrounds Minions\u9875\u9762"],
                ["\u968f\u4ece\u603b\u6570", f"{len(minions)}\u4e2a\u5f53\u524d\u9152\u9986\u6c60\u666e\u901a\u968f\u4ece\uff0c\u5404\u81ea\u5df2\u5339\u914d\u91d1\u8272\u7248\u4fe1\u606f"],
                ["\u6587\u4ef6\u7ec4\u7ec7", "1-7\u672c\u968f\u4ece/\u7b49\u7ea7\u5b50\u76ee\u5f55\uff1b\u6bcf\u7ea7\u6709X\u672c\u968f\u4ece.txt\u548c\u5bf9\u5e94PNG\u56fe\u7247"],
                ["\u7528\u9014", "\u9002\u5408\u540e\u7eed\u5236\u4f5c\u5361\u724c\u7d22\u5f15\u3001\u9152\u9986\u7ec3\u4e60\u6570\u636e\u3001\u6218\u6597\u6a21\u62df\u914d\u7f6e\u548cUI\u7d20\u6750\u7ba1\u7406"],
            ],
            [1875, 7485],
        )
    )

    body.append(h1("\u4e8c\u3001\u6309\u9152\u9986\u7b49\u7ea7\u7684\u5927\u81f4\u5185\u5bb9"))
    tier_rows = []
    for tier in range(1, 8):
        items = by_tier[tier]
        top_tribes = clean_terms(Counter(t for m in items for t in m["tribes"]).most_common(), 4)
        top_keywords = clean_terms(Counter(k for m in items for k in m["keywords"]).most_common(), 5)
        tier_rows.append(
            [
                f"{tier}\u672c",
                str(tier_counts[tier]),
                str(image_count(tier)),
                top_tribes,
                top_keywords,
                representative(items, 5),
                text_file_name(tier),
            ]
        )
    body.append(table(["\u7b49\u7ea7", "\u968f\u4ece\u6570", "\u56fe\u7247\u6570", "\u4e3b\u8981\u79cd\u65cf", "\u5e38\u89c1\u673a\u5236", "\u4ee3\u8868\u968f\u4ece", "\u6587\u672c\u6587\u4ef6"], tier_rows, [650, 800, 800, 1320, 1700, 2650, 1440]))

    body.append(h1("\u4e09\u3001\u79cd\u65cf\u5206\u5e03"))
    tribe_order = ["\u91ce\u517d", "\u9c7c\u4eba", "\u673a\u68b0", "\u6076\u9b54", "\u9f99", "\u6d77\u76d7", "\u5143\u7d20", "\u91ce\u732a\u4eba", "\u4ea1\u7075", "\u7eb3\u8fe6", "\u5168\u90e8\u79cd\u65cf", "\u4e2d\u7acb"]
    tribe_rows = [[tribe, str(tribe_counts.get(tribe, 0))] for tribe in tribe_order]
    body.append(table(["\u79cd\u65cf/\u5206\u7c7b", "\u6570\u91cf"], tribe_rows, [3000, 6360]))

    body.append(h1("\u56db\u3001\u6bcf\u4e2a\u7b49\u7ea7\u7684\u9605\u8bfb\u91cd\u70b9"))
    for tier in range(1, 8):
        items = by_tier[tier]
        top_keywords = clean_terms(Counter(k for m in items for k in m["keywords"]).most_common(), 6)
        top_tribes = clean_terms(Counter(t for m in items for t in m["tribes"]).most_common(), 5)
        body.append(h2(f"{tier}\u672c\u968f\u4ece"))
        body.append(p(f"\u5171{len(items)}\u4e2a\u968f\u4ece\uff1b\u56fe\u7247\u76ee\u5f55\u4e2d\u5f53\u524d\u68c0\u6d4b\u5230{image_count(tier)}\u5f20PNG\u3002\u4e3b\u8981\u79cd\u65cf\u5305\u62ec\uff1a{top_tribes}\u3002\u5e38\u89c1\u673a\u5236\u5305\u62ec\uff1a{top_keywords}\u3002"))
        body.append(p(f"\u4ee3\u8868\u6761\u76ee\uff1a{representative(items, 6)}\u3002\u5bf9\u5e94\u6587\u672c\u4f4d\u4e8e {text_file_name(tier)}\uff0c\u6761\u76ee\u4e2d\u5df2\u5217\u51fa\u666e\u901a\u7248\u548c\u91d1\u8272\u7248\u7684\u5dee\u5f02\u3002"))

    body.append(h1("\u4e94\u3001\u666e\u901a\u4e0e\u91d1\u8272\u4fe1\u606f\u7684\u542b\u4e49"))
    body.append(
        table(
            ["\u5b57\u6bb5", "\u8bf4\u660e"],
            [
                ["\u666e\u901a", "\u666e\u901a\u5361\u724c\u5728\u5f53\u524d\u9152\u9986\u6c60\u4e2d\u7684\u57fa\u7840\u8eab\u6750\u3001\u6548\u679c\u548c\u673a\u5236"],
                ["\u91d1\u8272", "\u4e09\u8fde\u540e\u7684\u91d1\u8272\u7248\u8eab\u6750\u548c\u6548\u679c\uff0c\u901a\u5e38\u4e3a\u5f3a\u5316\u7248\u6216\u53cc\u500d\u7248\u63cf\u8ff0"],
                ["ID / dbfId", "\u7528\u4e8e\u540e\u7eed\u6279\u91cf\u5bf9\u7167\u56fe\u7247\u3001\u811a\u672c\u5904\u7406\u3001\u7a0b\u5e8f\u914d\u7f6e\u6216\u6570\u636e\u5e93\u5bfc\u5165"],
                ["\u5173\u952e\u8bcd/\u673a\u5236", "\u4ece\u5361\u724c\u6807\u7b7e\u548c\u6587\u672c\u4e2d\u63d0\u53d6\uff0c\u7528\u4e8e\u7b5b\u9009\u3001\u6559\u5b66\u548c\u6218\u6597\u6a21\u62df\u7684\u89c4\u5219\u7d22\u5f15"],
            ],
            [1875, 7485],
        )
    )

    body.append(h1("\u516d\u3001\u540e\u7eed\u4f7f\u7528\u5efa\u8bae"))
    body.append(p("\u5efa\u8bae\u4fdd\u7559JSON/CSV\u603b\u8868\u4f5c\u4e3a\u7a0b\u5e8f\u8bfb\u53d6\u4e3b\u6570\u636e\uff0c\u628a\u5404\u7b49\u7ea7txt\u4f5c\u4e3a\u4eba\u5de5\u68c0\u67e5\u548c\u8d44\u6599\u67e5\u9605\u7528\u6587\u6863\u3002\u56fe\u7247\u6587\u4ef6\u53ef\u6309cardId\u4e0etxt\u4e2dID\u5bf9\u7167\uff0c\u540e\u7eed\u82e5\u8981\u5236\u4f5cUI\u7d20\u6750\u7ba1\u7406\u5668\uff0c\u53ef\u4ee5\u76f4\u63a5\u4f7f\u7528\u201c\u7b49\u7ea7 + cardId + \u79cd\u65cf + \u5173\u952e\u8bcd\u201d\u5efa\u7acb\u7d22\u5f15\u3002"))
    return "".join(body)


def styles_xml():
    return f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:pPr><w:spacing w:after="120" w:line="300" w:lineRule="auto"/></w:pPr><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft YaHei"/><w:sz w:val="22"/><w:color w:val="{TEXT}"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:pPr><w:spacing w:after="80"/></w:pPr><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft YaHei"/><w:sz w:val="40"/><w:color w:val="{TEXT}"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Subtitle"><w:name w:val="Subtitle"/><w:pPr><w:spacing w:after="180"/></w:pPr><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft YaHei"/><w:sz w:val="22"/><w:color w:val="{MUTED}"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="360" w:after="200"/></w:pPr><w:rPr><w:b/><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft YaHei"/><w:sz w:val="32"/><w:color w:val="{BLUE}"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="280" w:after="140"/></w:pPr><w:rPr><w:b/><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft YaHei"/><w:sz w:val="26"/><w:color w:val="{BLUE}"/></w:rPr></w:style>
  <w:style w:type="table" w:styleId="TableGrid"><w:name w:val="Table Grid"/><w:tblPr><w:tblBorders><w:top w:val="single" w:sz="4" w:color="CBD5E1"/><w:left w:val="single" w:sz="4" w:color="CBD5E1"/><w:bottom w:val="single" w:sz="4" w:color="CBD5E1"/><w:right w:val="single" w:sz="4" w:color="CBD5E1"/><w:insideH w:val="single" w:sz="4" w:color="CBD5E1"/><w:insideV w:val="single" w:sz="4" w:color="CBD5E1"/></w:tblBorders></w:tblPr></w:style>
</w:styles>'''


def document_xml():
    content = build_content()
    return f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    {content}
    <w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>
  </w:body>
</w:document>'''


def write_docx():
    content_types = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>
</Types>'''
    rels = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>'''
    doc_rels = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>'''
    settings = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:compat/><w:themeFontLang w:val="en-US" w:eastAsia="zh-CN"/></w:settings>'''
    with zipfile.ZipFile(OUT_PATH, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("[Content_Types].xml", content_types)
        z.writestr("_rels/.rels", rels)
        z.writestr("word/_rels/document.xml.rels", doc_rels)
        z.writestr("word/document.xml", document_xml())
        z.writestr("word/styles.xml", styles_xml())
        z.writestr("word/settings.xml", settings)
    print(OUT_PATH)


if __name__ == "__main__":
    write_docx()
