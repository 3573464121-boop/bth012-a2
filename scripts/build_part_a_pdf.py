from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    KeepTogether,
    PageBreak,
    PageTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'output' / 'pdf' / 'lumen-keep-part-a.pdf'
OUTPUT.parent.mkdir(parents=True, exist_ok=True)

PAGE_WIDTH, PAGE_HEIGHT = A4
INK = colors.HexColor('#17202A')
MUTED = colors.HexColor('#5E6872')
GOLD = colors.HexColor('#B28A35')
PALE = colors.HexColor('#F6F2E7')
NIGHT = colors.HexColor('#101720')
LINE = colors.HexColor('#D8D0BC')


class NumberedDocTemplate(BaseDocTemplate):
    def __init__(self, filename):
        super().__init__(
            filename,
            pagesize=A4,
            leftMargin=18 * mm,
            rightMargin=18 * mm,
            topMargin=19 * mm,
            bottomMargin=18 * mm,
            title='Lumen Keep: The Last Lantern - Assignment 2 Part A',
            author='BTH012 student',
        )
        frame = Frame(
            self.leftMargin,
            self.bottomMargin,
            self.width,
            self.height,
            id='content',
        )
        self.addPageTemplates([PageTemplate(id='main', frames=frame, onPage=self.decorate_page)])

    @staticmethod
    def decorate_page(canvas, doc):
        canvas.saveState()
        canvas.setFillColor(NIGHT)
        canvas.rect(0, PAGE_HEIGHT - 9 * mm, PAGE_WIDTH, 9 * mm, fill=1, stroke=0)
        canvas.setStrokeColor(GOLD)
        canvas.setLineWidth(0.7)
        canvas.line(18 * mm, 13 * mm, PAGE_WIDTH - 18 * mm, 13 * mm)
        canvas.setFont('Helvetica', 8)
        canvas.setFillColor(MUTED)
        canvas.drawString(18 * mm, 8.8 * mm, 'BTH012 - Assignment 2 Part A')
        canvas.drawRightString(PAGE_WIDTH - 18 * mm, 8.8 * mm, f'{doc.page} / 4')
        canvas.restoreState()


styles = getSampleStyleSheet()
styles.add(ParagraphStyle(
    name='CoverKicker',
    parent=styles['Normal'],
    fontName='Helvetica-Bold',
    fontSize=9,
    leading=12,
    textColor=GOLD,
    alignment=TA_CENTER,
    spaceAfter=7 * mm,
    uppercase=True,
))
styles.add(ParagraphStyle(
    name='CoverTitle',
    parent=styles['Title'],
    fontName='Times-Bold',
    fontSize=31,
    leading=34,
    textColor=NIGHT,
    alignment=TA_CENTER,
    spaceAfter=3 * mm,
))
styles.add(ParagraphStyle(
    name='CoverSubtitle',
    parent=styles['Normal'],
    fontName='Helvetica',
    fontSize=13,
    leading=17,
    textColor=MUTED,
    alignment=TA_CENTER,
    spaceAfter=13 * mm,
))
styles.add(ParagraphStyle(
    name='SectionTitle',
    parent=styles['Heading1'],
    fontName='Times-Bold',
    fontSize=20,
    leading=23,
    textColor=NIGHT,
    spaceBefore=1 * mm,
    spaceAfter=5 * mm,
))
styles.add(ParagraphStyle(
    name='Subheading',
    parent=styles['Heading2'],
    fontName='Helvetica-Bold',
    fontSize=10,
    leading=13,
    textColor=GOLD,
    spaceBefore=3 * mm,
    spaceAfter=2 * mm,
))
styles.add(ParagraphStyle(
    name='BodyCopy',
    parent=styles['BodyText'],
    fontName='Helvetica',
    fontSize=9.1,
    leading=13,
    textColor=INK,
    spaceAfter=3.2 * mm,
))
styles.add(ParagraphStyle(
    name='SmallCopy',
    parent=styles['BodyText'],
    fontName='Helvetica',
    fontSize=7.5,
    leading=10,
    textColor=INK,
))
styles.add(ParagraphStyle(
    name='CodeBlock',
    parent=styles['Code'],
    fontName='Courier',
    fontSize=6.6,
    leading=8.4,
    leftIndent=3 * mm,
    rightIndent=3 * mm,
    textColor=colors.HexColor('#263645'),
    backColor=colors.HexColor('#F2F4F5'),
    borderColor=colors.HexColor('#DCE1E5'),
    borderWidth=0.5,
    borderPadding=5,
    spaceAfter=2.5 * mm,
))
styles.add(ParagraphStyle(
    name='Callout',
    parent=styles['BodyText'],
    fontName='Helvetica-Bold',
    fontSize=10.2,
    leading=14,
    textColor=NIGHT,
    backColor=PALE,
    borderColor=GOLD,
    borderWidth=1,
    borderPadding=9,
    spaceBefore=3 * mm,
    spaceAfter=5 * mm,
))


def body(text):
    return Paragraph(text, styles['BodyCopy'])


def small(text):
    return Paragraph(text, styles['SmallCopy'])


def table_header(text):
    return Paragraph(text, ParagraphStyle(
        name=f'TableHeader{text}',
        parent=styles['SmallCopy'],
        fontName='Helvetica-Bold',
        textColor=colors.white,
    ))


def bullet(text):
    return Paragraph(f'&bull; {text}', ParagraphStyle(
        name='InlineBullet',
        parent=styles['BodyCopy'],
        leftIndent=4 * mm,
        firstLineIndent=-3 * mm,
        spaceAfter=1.7 * mm,
    ))


story = []

# Page 1 - concept
story.extend([
    Spacer(1, 10 * mm),
    Paragraph('BTH012 / ASSIGNMENT 2 / PART A', styles['CoverKicker']),
    Paragraph('Lumen Keep', styles['CoverTitle']),
    Paragraph('The Last Lantern', styles['CoverSubtitle']),
    Paragraph(
        'A compact keyboard adventure about restoring light to a ruined keep. '
        'The design emphasizes clear object responsibilities, deterministic rules, '
        'and Web APIs that can be mocked in unit tests.',
        styles['Callout'],
    ),
    Paragraph('Game concept', styles['Subheading']),
    body(
        'The player is the final lantern bearer. Across three connected 7 by 7 regions, they must '
        'recover nine light shards and survive living-shadow hazards. Each portal opens after its '
        'three local shards are collected; the first two lead deeper into the keep and the final '
        'portal completes the campaign.'
    ),
    Paragraph('How it plays', styles['Subheading']),
    bullet('<b>Start:</b> the welcome screen explains the story, objective and controls.'),
    bullet('<b>Move:</b> Arrow keys or WASD move one tile; touch controls offer the same actions.'),
    bullet('<b>Explore:</b> each hand-authored region has unique paths; walls reject movement, items collect once, and hazards cost one light.'),
    bullet('<b>Progress:</b> each portal needs three local shards; entering it restores light and resets the local shard count for the next region.'),
    bullet('<b>Finish:</b> zero light loses; the third completed portal wins; restart creates a clean campaign.'),
    Paragraph('Player feedback', styles['Subheading']),
    body(
        'The game screen shows light, local shard count, area progress, step count and a narrative status message. '
        'A pulsing portal, floating shards, drifting shadows, a breathing player lantern, '
        'damage shake and screen/result transitions provide more than the required three CSS animations. '
        'All presentation lives in an external stylesheet; JavaScript only changes semantic classes and DOM content.'
    ),
])

# Page 2 - architecture
story.extend([
    PageBreak(),
    Paragraph('Architecture and responsibilities', styles['SectionTitle']),
    body(
        'The model has no DOM dependency. Game rules publish state snapshots; a renderer turns those '
        'snapshots into semantic elements; a controller translates browser events into game actions. '
        'This boundary keeps behavior independently testable.'
    ),
])

table_data = [
    [table_header('Class'), table_header('Responsibility'), table_header('Methods: parameters -&gt; return')],
    [small('<b>Game</b>'), small('Own campaign state, turns and end rules.'), small('start() -&gt; void<br/>move(direction) -&gt; boolean<br/>resolveLocation(location) -&gt; void<br/>advanceArea() -&gt; void<br/>subscribe(listener) -&gt; Function<br/>getState() -&gt; object')],
    [small('<b>World</b>'), small('Own and expose one campaign map.'), small('createLumenKeep(levelIndex) -&gt; World<br/>levelCount -&gt; number<br/>key(x, y) -&gt; string<br/>get(x, y) -&gt; Location/null<br/>canEnter(x, y) -&gt; boolean<br/>*[Symbol.iterator]() -&gt; Iterator')],
    [small('<b>Location</b>'), small('Represent one tile and contents.'), small('placeItem(item) -&gt; Location<br/>placeHazard(hazard) -&gt; Location<br/>removeItem() -&gt; Item/null')],
    [small('<b>Item</b>'), small('One collectible plus injected action.'), small('collect(player) -&gt; boolean')],
    [small('<b>Hazard</b>'), small('Single-use damaging obstacle.'), small('trigger(player) -&gt; number')],
    [small('<b>Player</b>'), small('Coordinates, light and local shards.'), small('moveTo(x, y) -&gt; void<br/>prepareForArea(x, y) -&gt; void<br/>takeDamage(amount) -&gt; number<br/>collectShard() -&gt; number<br/>isAlive -&gt; boolean')],
    [small('<b>DomRenderer</b>'), small('Build and incrementally update semantic DOM screens.'), small('render(state, handlers) -&gt; void<br/>renderWelcome(handlers) -&gt; void<br/>renderGame(state, handlers) -&gt; void<br/>createBoard(state) -&gt; HTMLElement')],
    [small('<b>GameController</b>'), small('Connect input/fullscreen APIs.'), small('mount() -&gt; void<br/>unmount() -&gt; void<br/>toggleFullscreen() -&gt; Promise&lt;void&gt;')],
]

architecture_table = Table(table_data, colWidths=[27 * mm, 55 * mm, 92 * mm], repeatRows=1)
architecture_table.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, 0), NIGHT),
    ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
    ('VALIGN', (0, 0), (-1, -1), 'TOP'),
    ('GRID', (0, 0), (-1, -1), 0.45, LINE),
    ('BACKGROUND', (0, 1), (-1, -1), colors.white),
    ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, PALE]),
    ('LEFTPADDING', (0, 0), (-1, -1), 6),
    ('RIGHTPADDING', (0, 0), (-1, -1), 6),
    ('TOPPADDING', (0, 0), (-1, -1), 5),
    ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
]))
story.append(architecture_table)
story.extend([
    Spacer(1, 4 * mm),
    Paragraph('Required JavaScript features', styles['Subheading']),
    bullet('<b>ES6 modules/classes:</b> each responsibility is independently importable.'),
    bullet('<b>Generator:</b> World implements <font name="Courier">*[Symbol.iterator]()</font> for storage-independent rendering.'),
    bullet('<b>Arrow functions:</b> event handlers preserve controller context and create item/touch actions.'),
    bullet('<b>Closure:</b> Game.subscribe returns a function capturing the exact listener to remove.'),
])

# Page 3 - test plan and specs
story.extend([
    PageBreak(),
    Paragraph('Test plan', styles['SectionTitle']),
    body(
        'Vitest runs in Node. Hand-written document and element doubles provide only the DOM behavior '
        'the application consumes. This makes Web API tests explicit and avoids an unapproved runtime dependency.'
    ),
    Paragraph('Planned test files', styles['Subheading']),
])

tests_left = [
    '<b>Item.test.js</b> - data, one-time action.',
    '<b>Hazard.test.js</b> - damage, deactivation.',
    '<b>Player.test.js</b> - movement, health, local reset.',
    '<b>Location.test.js</b> - tile contents.',
]
tests_right = [
    '<b>World.test.js</b> - maps, paths, generator.',
    '<b>Game.test.js</b> - campaign transitions and rules.',
    '<b>DomRenderer.test.js</b> - mocked semantic DOM.',
    '<b>GameController.test.js</b> - input/fullscreen mocks.',
]
test_file_table = Table([
    [small('<br/>'.join(tests_left)), small('<br/>'.join(tests_right))],
], colWidths=[87 * mm, 87 * mm])
test_file_table.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, -1), PALE),
    ('BOX', (0, 0), (-1, -1), 0.6, LINE),
    ('INNERGRID', (0, 0), (-1, -1), 0.6, LINE),
    ('VALIGN', (0, 0), (-1, -1), 'TOP'),
    ('LEFTPADDING', (0, 0), (-1, -1), 8),
    ('RIGHTPADDING', (0, 0), (-1, -1), 8),
    ('TOPPADDING', (0, 0), (-1, -1), 7),
    ('BOTTOMPADDING', (0, 0), (-1, -1), 7),
]))
story.extend([
    test_file_table,
    Spacer(1, 3 * mm),
    Paragraph('Planned describe/it specifications - model', styles['Subheading']),
    Paragraph(
        "describe('Item'): stores descriptive data; applies collection once.<br/>"
        "describe('Hazard'): damages on first trigger; cannot trigger twice.<br/>"
        "describe('Player'): starts with full health; moves; collects shards; resets for a new area; health never drops below zero.<br/>"
        "describe('Location'): has floor defaults; places/removes item; places hazard.<br/>"
        "describe('World'): creates three distinct 7x7 maps; generator iterates in order; rejects walls/bounds; "
        "all passable tiles connect; every objective has a hazard-free route; invalid levels are rejected.",
        styles['CodeBlock'],
    ),
    Paragraph('Planned describe/it specifications - orchestration and Web APIs', styles['Subheading']),
    Paragraph(
        "describe('Game'): creates fresh session; unsubscribe closure; rejects blocked movement; collects/removes item; "
        "hazard loss; locked portal; area transition; final portal win.<br/>"
        "describe('DomRenderer'): welcome handler; 49 map cells; retained screen across area changes; touch closure; no inline styles.<br/>"
        "describe('GameController'): mounts/subscribes; maps Arrow/WASD; toggles mocked Fullscreen API; unmounts cleanly.",
        styles['CodeBlock'],
    ),
    Paragraph('Testing boundaries', styles['Subheading']),
    body(
        'Model tests use real class instances and small deterministic worlds, including campaign-wide connectivity and '
        'safe-route checks. Renderer tests use injected MockDocument '
        'and MockElement instances to inspect structure and dispatch clicks. Controller tests mock game/renderer collaborators '
        'and document fullscreen methods. No test requires a real browser, network access or timing-sensitive animation.'
    ),
])

# Page 4 - loop and definition of done
story.extend([
    PageBreak(),
    Paragraph('Gameplay loop and completion criteria', styles['SectionTitle']),
    Paragraph('Runtime loop', styles['Subheading']),
])

loop_rows = [
    ('01', 'Welcome', 'Render story, objective, controls and start action.'),
    ('02', 'Initialize', 'Construct area one and a fresh Player; publish initial state.'),
    ('03', 'Input', 'Wait for Arrow/WASD, touch control or fullscreen command.'),
    ('04', 'Move', 'Reject walls/bounds or update coordinates and turn count.'),
    ('05', 'Resolve', 'Apply item, hazard and portal rules at the destination.'),
    ('06', 'Render', 'Publish state and update changed map cells, statistics and message DOM.'),
    ('07', 'Continue', 'Advance to the next area, repeat input, or show the final result and restart.'),
]
loop_data = [[table_header('Step'), table_header('Phase'), table_header('Behavior')]] + [
    [small(f'<b>{number}</b>'), small(f'<b>{phase}</b>'), small(description)]
    for number, phase, description in loop_rows
]
loop_table = Table(loop_data, colWidths=[19 * mm, 34 * mm, 121 * mm], repeatRows=1)
loop_table.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, 0), NIGHT),
    ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
    ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, PALE]),
    ('GRID', (0, 0), (-1, -1), 0.45, LINE),
    ('VALIGN', (0, 0), (-1, -1), 'TOP'),
    ('LEFTPADDING', (0, 0), (-1, -1), 7),
    ('RIGHTPADDING', (0, 0), (-1, -1), 7),
    ('TOPPADDING', (0, 0), (-1, -1), 6),
    ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
]))
story.extend([
    loop_table,
    Spacer(1, 5 * mm),
    Paragraph('Definition of done', styles['Subheading']),
    bullet('Welcome, three-map campaign and result flow work with keyboard and touch.'),
    bullet('Fullscreen can be toggled with F or the on-screen action.'),
    bullet('All styling is external CSS and at least three animations are visible.'),
    bullet('Game, World, Location, Item, Hazard and Player classes are used in the live application.'),
    bullet('Modules, classes, generator/iterator, arrow functions and a closure are demonstrable in code.'),
    bullet('Vitest covers models plus mocked DOM and Fullscreen APIs; ESLint has zero errors and warnings.'),
    bullet('The tested static site deploys from the public repository through GitHub Actions to GitHub Pages.'),
    Paragraph('Design intent', styles['Subheading']),
    body(
        'Lumen Keep is deliberately small enough to explain clearly in a 10-20 minute walkthrough, but complete '
        'enough to demonstrate a full event-driven application. The deterministic maps and isolated rules make tests '
        'readable, while dependency injection keeps browser behavior testable without weakening the player experience.'
    ),
    Paragraph(
        '<b>Expected deliverables:</b> this 4-page design PDF; public source repository; playable GitHub Pages URL; '
        'exact final commit URL; and a structured Canvas Studio walkthrough.',
        styles['Callout'],
    ),
])

doc = NumberedDocTemplate(str(OUTPUT))
doc.build(story)
print(OUTPUT)
