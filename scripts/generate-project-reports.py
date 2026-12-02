"""Regenerate public/reports with Python, ReportLab, and Node.js 22.6+."""
import json
import subprocess
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Paragraph

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public" / "reports"
INK = HexColor("#182534")
BLUE = HexColor("#174f82")
MUTED = HexColor("#45596c")
RULE = HexColor("#cad8e2")
PALE = HexColor("#ebf2f8")
LEFT, RIGHT = 44, 568
WIDTH = RIGHT - LEFT


def paragraph(canvas, text, x, y, width, font, size, leading, color=INK):
    style = ParagraphStyle("report", fontName=font, fontSize=size, leading=leading, textColor=color)
    block = Paragraph(escape(text), style)
    _, height = block.wrap(width, 740)
    block.drawOn(canvas, x, y - height)
    return y - height


def section(canvas, title, body, y):
    y = paragraph(canvas, title, LEFT, y, WIDTH, "Helvetica-Bold", 14, 18)
    return paragraph(canvas, body, LEFT, y - 5, WIDTH, "Helvetica", 11, 15, MUTED) - 18


def strip(canvas, columns, y, height, metrics=False):
    cell = WIDTH / len(columns)
    canvas.setFillColor(PALE)
    canvas.roundRect(LEFT, y - height, WIDTH, height, 5, fill=1, stroke=0)
    for index, (label, value) in enumerate(columns):
        x = LEFT + cell * index
        if index:
            canvas.setStrokeColor(RULE)
            canvas.line(x, y - height + 8, x, y - 8)
        paragraph(canvas, label, x + 11, y - 8, cell - 22, "Helvetica", 9, 11, MUTED)
        paragraph(canvas, value, x + 11, y - 23, cell - 20,
                  "Helvetica-Bold", 14 if metrics else 10, 16 if metrics else 12, BLUE)
    return y - height - 19


def write_report(project, notes, author):
    slug = project["slug"]
    canvas = Canvas(str(OUTPUT / f"{slug}.pdf"), pagesize=letter, invariant=1, pageCompression=1)
    canvas.setTitle(project["title"] + " | Technical report")
    canvas.setSubject(notes["question"])
    canvas.setAuthor(author)
    canvas.setFillColor(BLUE)
    canvas.rect(0, 780, 612, 12, stroke=0, fill=1)
    paragraph(canvas, "TECHNICAL REPORT   /   " + project["category"].upper(),
              LEFT, 752, WIDTH, "Helvetica-Bold", 10, 12, BLUE)
    y = paragraph(canvas, project["title"], LEFT, 726, WIDTH, "Times-Bold", 32, 34)
    y = paragraph(canvas, notes["question"], LEFT, y - 7, WIDTH, "Times-Italic", 16, 20, BLUE)
    y = paragraph(canvas, project["summary"], LEFT, y - 13, WIDTH, "Helvetica", 11, 15, MUTED)
    stages = zip(("INPUT", "METHOD", "OUTPUT"), notes["stages"])
    y = strip(canvas, list(stages), y - 16, 53)
    y = section(canvas, notes["designTitle"], notes["design"], y)
    y = section(canvas, notes["evidenceTitle"], notes["evidence"], y)
    if notes.get("measures"):
        y = strip(canvas, notes["measures"], y + 4, 48, metrics=True)
    y = paragraph(canvas, "Implementation", LEFT, y, WIDTH, "Helvetica-Bold", 12, 15)
    y = paragraph(canvas, "  /  ".join(project["stack"]), LEFT, y - 4, WIDTH, "Helvetica", 10, 13, MUTED)
    y = paragraph(canvas, "Source material", LEFT, y - 16, WIDTH, "Helvetica-Bold", 12, 15) - 5
    links = [(f["title"], f["url"]) for f in project["resources"] if f["format"] != "PDF"]
    if project.get("source"):
        links.append(("Project source", project["source"]))
    if not links:
        links.append(("Author’s project description on GitHub", "https://github.com/leninathikam#readme"))
    for title, url in links:
        bottom = paragraph(canvas, title, LEFT, y, WIDTH, "Helvetica", 10, 13, BLUE)
        canvas.linkURL(url, (LEFT, bottom, LEFT + canvas.stringWidth(title, "Helvetica", 10), y), relative=0)
        y = bottom - 1
    if y < 42:
        raise ValueError(f"Report content overlaps the footer: {slug}")
    canvas.setStrokeColor(RULE)
    canvas.line(LEFT, 38, RIGHT, 38)
    paragraph(canvas, author, LEFT, 31, 240, "Helvetica-Bold", 9, 12, MUTED)
    canvas.setFillColor(MUTED)
    canvas.setFont("Helvetica", 9)
    canvas.drawRightString(RIGHT, 21, "Engineering portfolio")
    canvas.showPage()
    canvas.save()


def main():
    command = "import {projects,siteConfig} from './src/lib/data.ts'; console.log(JSON.stringify({projects,author:siteConfig.name}));"
    catalog = json.loads(subprocess.check_output(
        ["node", "--experimental-strip-types", "--input-type=module", "-e", command], cwd=ROOT, encoding="utf-8"))
    notes = json.loads((ROOT / "scripts/report-notes.json").read_text(encoding="utf-8"))
    if set(notes) != {project["slug"] for project in catalog["projects"]}:
        raise ValueError("Each project needs one set of report notes.")
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for project in catalog["projects"]:
        write_report(project, notes[project["slug"]], catalog["author"])


if __name__ == "__main__":
    main()
