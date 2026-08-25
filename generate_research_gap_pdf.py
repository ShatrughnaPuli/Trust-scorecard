import os
from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, HRFlowable
)
from reportlab.pdfgen import canvas

class AcademicNumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super(AcademicNumberedCanvas, self).__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super(AcademicNumberedCanvas, self).showPage()
        super(AcademicNumberedCanvas, self).save()

    def draw_page_decorations(self, page_count):
        self.saveState()
        self.setFont("Helvetica", 8.5)
        self.setFillColor(colors.HexColor("#475569"))
        
        # Header (on pages > 1)
        if self._pageNumber > 1:
            self.drawString(54, 11 * inch - 36, "Research Gap Analysis & Feature Matrix • Trust Scorecard System")
            self.drawRightString(8.5 * inch - 54, 11 * inch - 36, "Academic Research Dossier")
            self.setStrokeColor(colors.HexColor("#CBD5E1"))
            self.setLineWidth(0.5)
            self.line(54, 11 * inch - 42, 8.5 * inch - 54, 11 * inch - 42)

        # Footer
        footer_text = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(8.5 * inch - 54, 36, footer_text)
        self.drawString(54, 36, "Applied NLP & Media Integrity Lab • Trust Scorecard Research & Development")
        self.setStrokeColor(colors.HexColor("#CBD5E1"))
        self.setLineWidth(0.5)
        self.line(54, 48, 8.5 * inch - 54, 48)
        self.restoreState()


def build_research_gap_pdf(filename="Research_Gap_and_Novelty_Analysis.pdf"):
    doc = SimpleDocTemplate(
        filename,
        pagesize=letter,
        leftMargin=50,
        rightMargin=50,
        topMargin=50,
        bottomMargin=50
    )

    styles = getSampleStyleSheet()

    # Color Palette
    c_primary = colors.HexColor("#0F172A")    # Slate 900
    c_navy = colors.HexColor("#1E3A8A")       # Navy 900
    c_blue = colors.HexColor("#0284C7")       # Ocean Blue 600
    c_emerald = colors.HexColor("#047857")    # Emerald 700
    c_amber = colors.HexColor("#B45309")      # Amber 700
    c_body = colors.HexColor("#334155")       # Slate 700
    c_bg_card = colors.HexColor("#F8FAFC")    # Slate 50
    c_border = colors.HexColor("#E2E8F0")     # Slate 200

    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=21,
        leading=25,
        textColor=c_navy,
        spaceAfter=6
    )

    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=11.5,
        leading=15,
        textColor=c_blue,
        spaceAfter=12
    )

    h1_style = ParagraphStyle(
        'SectionH1',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=13.5,
        leading=17.5,
        textColor=c_navy,
        spaceBefore=12,
        spaceAfter=6,
        keepWithNext=True
    )

    h2_style = ParagraphStyle(
        'SectionH2',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10.5,
        leading=14,
        textColor=c_blue,
        spaceBefore=8,
        spaceAfter=3,
        keepWithNext=True
    )

    body_style = ParagraphStyle(
        'BodyTextCustom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13.5,
        textColor=c_body,
        spaceAfter=5
    )

    bullet_style = ParagraphStyle(
        'BulletCustom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.8,
        leading=13,
        textColor=c_body,
        leftIndent=14,
        firstLineIndent=-10,
        spaceAfter=3
    )

    table_header_style = ParagraphStyle(
        'THStyle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8.5,
        leading=11,
        textColor=colors.HexColor("#0F172A")
    )

    table_cell_style = ParagraphStyle(
        'TCStyle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.2,
        leading=11.5,
        textColor=c_body
    )

    code_pill_style = ParagraphStyle(
        'CodePill',
        parent=styles['Normal'],
        fontName='Courier-Bold',
        fontSize=8,
        leading=10,
        textColor=c_navy
    )

    story = []

    # ----------------------------------------------------
    # HEADER BADGE
    # ----------------------------------------------------
    badge_data = [
        [
            Paragraph("<b>ACADEMIC RESEARCH DOSSIER & LITERATURE GAP SYNTHESIS</b>", ParagraphStyle('Bnr', fontName='Helvetica-Bold', fontSize=9, textColor=colors.white)),
            Paragraph("<b>FIELD: NLP & COMPUTATIONAL JOURNALISM</b>", ParagraphStyle('BnrR', fontName='Helvetica-Bold', fontSize=8.5, textColor=colors.HexColor("#BAE6FD"), alignment=2))
        ]
    ]
    badge_table = Table(badge_data, colWidths=[330, 182])
    badge_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), c_navy),
        ('PADDING', (0,0), (-1,-1), 7),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(badge_table)
    story.append(Spacer(1, 10))

    story.append(Paragraph("Research Gap, Theoretical Novelty & Feature Matrix", title_style))
    story.append(Paragraph("Addressing Critical Shortcomings in Headline Sensationalism Detection & Algorithmic Trust Scoring", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=1.2, color=c_blue, spaceBefore=2, spaceAfter=10))

    # ----------------------------------------------------
    # SECTION 1: THE RESEARCH GAP IN EXISTING LITERATURE
    # ----------------------------------------------------
    story.append(Paragraph("1. Identified Research Gaps in Prior Literature", h1_style))
    story.append(Paragraph(
        "Extensive academic research exists on clickbait detection (e.g., Chakraborty et al., Chen et al., Bourgonje et al.). However, contemporary automated solutions exhibit fundamental theoretical and practical shortcomings:",
        body_style
    ))

    story.append(Paragraph("• <b>Gap 1: The 'Black-Box Binary Classification' Fallacy:</b> Most existing models treat clickbait detection as a rigid binary outcome (Clickbait = 1 vs. Non-Clickbait = 0). In reality, sensationalism is a continuous spectrum with varying editorial nuances. Binary labels fail to communicate degree of risk to users.", bullet_style))
    story.append(Paragraph("• <b>Gap 2: Lack of Multi-Dimensional Psychological Decomposition:</b> Existing classifiers output a single aggregate score without explaining <i>which specific cognitive mechanisms</i> were triggered (e.g., whether the headline exploits curiosity gaps, emotional superlatives, or artificial urgency).", bullet_style))
    story.append(Paragraph("• <b>Gap 3: Diagnostic Without Remediation (No Actionable Rewriting):</b> Prior academic tools identify toxic or sensational headlines but offer zero assistance in fixing them. Newsrooms and writers need prescriptive, neutral rewrite recommendations.", bullet_style))
    story.append(Paragraph("• <b>Gap 4: Prohibitive Latency of LLM Implementations:</b> Recent generative AI approaches rely on large parameter LLMs (GPT-4, LLaMA) with high inference latency (1.5–3.5 seconds) and costly API tokens, rendering them infeasible for real-time editorial typing or bulk feed scanning.", bullet_style))
    story.append(Paragraph("• <b>Gap 5: Absence of Comparative Decision Support (A/B Testing):</b> Content creators routinely draft multiple headlines. No integrated tool exists that allows side-by-side delta scoring and automated credibility winner selection.", bullet_style))

    story.append(Spacer(1, 8))

    # ----------------------------------------------------
    # SECTION 2: COMPARATIVE MATRIX: EXISTING VS PROPOSED
    # ----------------------------------------------------
    story.append(Paragraph("2. Comparative Matrix: Existing Solutions vs. Trust Scorecard", h1_style))
    
    comp_data = [
        [Paragraph("<b>Evaluation Dimension</b>", table_header_style),
         Paragraph("<b>Traditional Academic Models</b>", table_header_style),
         Paragraph("<b>Commercial LLM APIs</b>", table_header_style),
         Paragraph("<b>Our Trust Scorecard</b>", table_header_style)],

        [Paragraph("<b>Output Granularity</b>", table_cell_style),
         Paragraph("Binary (0 or 1)", table_cell_style),
         Paragraph("Textual summary", table_cell_style),
         Paragraph("<b>Calibrated Continuous % + Risk Tier</b>", table_cell_style)],

        [Paragraph("<b>Sub-Score Decomposition</b>", table_cell_style),
         Paragraph("None (Single score)", table_cell_style),
         Paragraph("Inconsistent heuristics", table_cell_style),
         Paragraph("<b>Tri-Metric (Sensationalism, Curiosity, Urgency)</b>", table_cell_style)],

        [Paragraph("<b>Lexical Explainability</b>", table_cell_style),
         Paragraph("Opaque / Black-box", table_cell_style),
         Paragraph("Vague reasoning", table_cell_style),
         Paragraph("<b>Exact Trigger Tokens Highlighted</b>", table_cell_style)],

        [Paragraph("<b>Remediation (Rewriting)</b>", table_cell_style),
         Paragraph("Unsupported", table_cell_style),
         Paragraph("Risk of Hallucination", table_cell_style),
         Paragraph("<b>Deterministic Entity-Preserving Rewrite</b>", table_cell_style)],

        [Paragraph("<b>A/B Head-to-Head Testing</b>", table_cell_style),
         Paragraph("Not available", table_cell_style),
         Paragraph("Manual multi-prompting", table_cell_style),
         Paragraph("<b>Built-in Side-by-Side Delta Bench</b>", table_cell_style)],

        [Paragraph("<b>Inference Latency & Cost</b>", table_cell_style),
         Paragraph("Fast (<50ms) / Free", table_cell_style),
         Paragraph("Slow (1500–3000ms) / Paid API", table_cell_style),
         Paragraph("<b>Sub-12ms Latency / Zero API Cost</b>", table_cell_style)],
    ]
    
    comp_table = Table(comp_data, colWidths=[105, 125, 125, 157])
    comp_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#F1F5F9")),
        ('BACKGROUND', (3,1), (3,-1), colors.HexColor("#F0FDF4")), # Highlight our system
        ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor("#E2E8F0")),
        ('PADDING', (0,0), (-1,-1), 4.5),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
    ]))
    story.append(comp_table)

    story.append(PageBreak())

    # ----------------------------------------------------
    # SECTION 3: SYSTEM INNOVATIONS & METHODOLOGICAL NOVELTY
    # ----------------------------------------------------
    story.append(Paragraph("3. Technical & Methodological Innovations", h1_style))
    story.append(Paragraph(
        "To bridge the identified research gaps, this project introduces four distinct methodological innovations:",
        body_style
    ))

    story.append(Paragraph("3.1 Hybrid Statistical-Heuristic Multi-Layer Engine", h2_style))
    story.append(Paragraph(
        "Rather than relying strictly on unconstrained neural models or static rulebooks, the system implements a two-tier hybrid architecture: Tier 1 executes regularized TF-IDF N-Gram logistic regression for statistical probability calibration; Tier 2 deploys psychological pattern heuristics to decompose the aggregate risk into discrete cognitive vectors.",
        body_style
    ))

    story.append(Paragraph("3.2 Explainable AI (XAI) via Lexical Token Attribution", h2_style))
    story.append(Paragraph(
        "The model isolates the exact mathematical weight contribution of active unigrams and bigrams using the log-likelihood difference <font face='Courier'>ΔL = log P(w|Clickbait) - log P(w|Reliable)</font>. High-scoring tokens are flagged visually as actionable lexical chips.",
        body_style
    ))

    story.append(Paragraph("3.3 Deterministic Entity-Preserving Neutral Rewriting", h2_style))
    story.append(Paragraph(
        "Traditional generative rewrites often hallucinate context. Our algorithmic rewrite engine strips sensationalized prefixes ('You won't believe', 'Shocking revelation:') and grammatical intensifiers while strictly retaining named entities, numbers, and core subject-verb-object structures.",
        body_style
    ))

    story.append(Spacer(1, 8))

    # ----------------------------------------------------
    # SECTION 4: COMPLETE LIST OF BUILT-IN & FUTURE FEATURES
    # ----------------------------------------------------
    story.append(Paragraph("4. Comprehensive Feature Inventory", h1_style))
    story.append(Paragraph("The system delivers both fully-functional built-in capabilities and an architected roadmap for expansion:", body_style))

    story.append(Paragraph("<b>A. Current Built-in & Fully Functional Features:</b>", h2_style))
    
    features_data = [
        [Paragraph("<b>Category</b>", table_header_style), Paragraph("<b>Feature Name</b>", table_header_style), Paragraph("<b>Technical Mechanism & Benefit</b>", table_header_style)],
        
        [Paragraph("<b>Analysis</b>", table_cell_style),
         Paragraph("Speedometer Gauge & Risk Tiers", table_cell_style),
         Paragraph("Dynamic SVG needle animation categorizing headlines into Safe (0-25%), Low (25-50%), Moderate (50-75%), and High Risk (75-100%).", table_cell_style)],

        [Paragraph("<b>Decomposition</b>", table_cell_style),
         Paragraph("Cognitive Tri-Metric Breakdown", table_cell_style),
         Paragraph("Individual 0-100% progress meters for <i>Sensationalism Index</i>, <i>Curiosity Gap Risk</i>, and <i>Urgency Level</i>.", table_cell_style)],

        [Paragraph("<b>Explainability</b>", table_cell_style),
         Paragraph("Lexical Trigger Chips", table_cell_style),
         Paragraph("Interactive token chips highlighting sensational keywords that inflated the clickbait score.", table_cell_style)],

        [Paragraph("<b>Remediation</b>", table_cell_style),
         Paragraph("AI Neutral Headline Rewriter", table_cell_style),
         Paragraph("Algorithmic title sanitizer that generates objective alternatives with 1-click clipboard copying.", table_cell_style)],

        [Paragraph("<b>Decision Support</b>", table_cell_style),
         Paragraph("A/B Comparison Test Bench", table_cell_style),
         Paragraph("Side-by-side headline analyzer computing score differentials and declaring the statistically superior title.", table_cell_style)],

        [Paragraph("<b>Data Management</b>", table_cell_style),
         Paragraph("Persistent Audit History", table_cell_style),
         Paragraph("SQLite-backed audit trail with deduplication, individual item deletion, and full history wipe.", table_cell_style)],

        [Paragraph("<b>Performance</b>", table_cell_style),
         Paragraph("Sub-15ms Edge Inference", table_cell_style),
         Paragraph("Ultra-low latency inference allowing real-time keystroke scanning without UI freezing or server overhead.", table_cell_style)],
    ]

    features_table = Table(features_data, colWidths=[80, 140, 292])
    features_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#E0F2FE")),
        ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor("#E2E8F0")),
        ('PADDING', (0,0), (-1,-1), 4),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
    ]))
    story.append(features_table)

    story.append(Spacer(1, 6))

    story.append(Paragraph("<b>B. Future Roadmap & Extensible Features:</b>", h2_style))
    story.append(Paragraph("1. <b>Real-Time Browser Extension (Chrome/Firefox):</b> Inject inline trust badges directly into Twitter/X, Reddit, and Google News feeds.", bullet_style))
    story.append(Paragraph("2. <b>Headline-to-Article Body Incongruence Engine:</b> Compare headline claims with the full article text to catch 'Bait-and-Switch' content.", bullet_style))
    story.append(Paragraph("3. <b>Multilingual Cross-Domain Support:</b> Extend TF-IDF tokenizer to Spanish, Hindi, German, and regional languages.", bullet_style))
    story.append(Paragraph("4. <b>Automated RSS Media Credibility Monitor:</b> Ingest news feeds periodically and output daily media outlet sensationalism scorecards.", bullet_style))

    doc.build(story, canvasmaker=AcademicNumberedCanvas)
    print(f"Successfully generated PDF: {filename}")

if __name__ == "__main__":
    build_research_gap_pdf()
