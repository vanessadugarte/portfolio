"""Generate localized, selectable CV PDFs from the site's experience content."""

import json
import subprocess
from html import escape
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import HRFlowable, KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "output" / "pdf"
PORTFOLIO_URL = "https://vanessadugarte.github.io/portfolio/"
INK = colors.HexColor("#151515")
BLUE = colors.HexColor("#273E88")
MUTED = colors.HexColor("#4C4C4A")


def normalize(value):
    return escape(value.replace("–", "-").replace("—", "-").replace("‑", "-"))


def get_content():
    source = """
import { translations } from './src/content/translations.js'
import { groupExperienceJobs } from './src/content/experience.js'
console.log(JSON.stringify(Object.fromEntries(
  Object.entries(translations).map(([language, text]) => [language, {
    ...text.experience,
    companies: groupExperienceJobs(text.experience.jobs),
  }]),
)))
"""
    result = subprocess.check_output(
        ["node", "--input-type=module", "-e", source],
        cwd=ROOT,
        text=True,
    )
    return json.loads(result)


def styles():
    return {
        "name": ParagraphStyle("name", fontName="Helvetica-Bold", fontSize=22, leading=24, textColor=BLUE, spaceAfter=4),
        "intro": ParagraphStyle("intro", fontName="Helvetica", fontSize=9.5, leading=13, textColor=INK, spaceAfter=6),
        "link": ParagraphStyle("link", fontName="Helvetica", fontSize=8.5, leading=11, textColor=BLUE, spaceAfter=12),
        "section": ParagraphStyle("section", fontName="Helvetica-Bold", fontSize=10, leading=13, textColor=BLUE, spaceBefore=13, spaceAfter=8),
        "company": ParagraphStyle("company", fontName="Helvetica-Bold", fontSize=10, leading=13, textColor=INK, spaceBefore=5, spaceAfter=3),
        "role": ParagraphStyle("role", fontName="Helvetica-Bold", fontSize=8.7, leading=11, textColor=INK, leftIndent=9, spaceAfter=2),
        "meta": ParagraphStyle("meta", fontName="Helvetica", fontSize=8.2, leading=11, textColor=BLUE, leftIndent=9, spaceAfter=3),
        "bullet": ParagraphStyle("bullet", fontName="Helvetica", fontSize=8.2, leading=11.1, textColor=MUTED, leftIndent=19, firstLineIndent=-8, spaceAfter=2),
        "body": ParagraphStyle("body", fontName="Helvetica", fontSize=8.5, leading=12, textColor=INK, spaceAfter=4),
    }


def footer(canvas, document):
    canvas.saveState()
    width, _ = A4
    canvas.setStrokeColor(colors.HexColor("#B8C1DD"))
    canvas.line(18 * mm, 16 * mm, width - 18 * mm, 16 * mm)
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(MUTED)
    canvas.drawString(18 * mm, 11 * mm, "Vanessa Dugarte")
    canvas.drawRightString(width - 18 * mm, 11 * mm, str(document.page))
    canvas.restoreState()


def generate(language, content):
    OUTPUT.mkdir(parents=True, exist_ok=True)
    path = OUTPUT / f"cv-vanessa-dugarte-{language}.pdf"
    doc = SimpleDocTemplate(
        str(path),
        pagesize=A4,
        rightMargin=18 * mm,
        leftMargin=18 * mm,
        topMargin=17 * mm,
        bottomMargin=22 * mm,
        title=f"Vanessa Dugarte - CV ({language.upper()})",
        author="Vanessa Dugarte",
    )
    style = styles()
    story = [
        Paragraph("Vanessa Dugarte", style["name"]),
        Paragraph(normalize(content["intro"]), style["intro"]),
        Paragraph(f'<link href="{PORTFOLIO_URL}" color="#273E88">{PORTFOLIO_URL}</link>', style["link"]),
        HRFlowable(width="100%", thickness=0.8, color=BLUE),
        Paragraph(normalize(content["employmentLabel"]), style["section"]),
    ]

    for company in content["companies"]:
        story.append(Paragraph(normalize(company["company"]), style["company"]))
        for role in company["roles"]:
            story.append(KeepTogether([
                Paragraph(normalize(role["role"]), style["role"]),
                Paragraph(normalize(role["meta"]), style["meta"]),
            ]))
            for highlight in role["highlights"]:
                story.append(Paragraph("- " + normalize(highlight), style["bullet"]))
            story.append(Spacer(1, 4))

    story.extend([
        PageBreak(),
        Paragraph(normalize(content["educationLabel"]), style["section"]),
        Paragraph("<b>" + normalize(content["education"]["degree"]) + "</b>", style["body"]),
        Paragraph(normalize(content["education"]["school"]), style["body"]),
        Paragraph(normalize(content["education"]["meta"]), style["body"]),
        Paragraph(normalize(content["certificatesLabel"]), style["section"]),
    ])
    for certificate in content["certificates"]:
        story.append(Paragraph("- " + normalize(certificate["title"]) + " (" + normalize(certificate["provider"]) + ")", style["body"]))

    story.append(Paragraph(normalize(content["skillsLabel"]), style["section"]))
    for skill in content["skills"]:
        story.append(Paragraph("<b>" + normalize(skill["title"]) + "</b>: " + normalize(skill["items"]), style["body"]))

    doc.build(story, onFirstPage=footer, onLaterPages=footer)
    print(path)


if __name__ == "__main__":
    for language_code, experience in get_content().items():
        generate(language_code, experience)
