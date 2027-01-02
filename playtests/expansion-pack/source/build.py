"""Builds the Lauren playtest pack as one print-ready A4 HTML file."""
import base64
import pathlib
import sys

fonts = pathlib.Path(sys.argv[1])
out = pathlib.Path(sys.argv[2])
cinzel = base64.b64encode((fonts / "cinzel-var.woff2").read_bytes()).decode()

CSS = """
@font-face{font-family:Cinzel;src:url(data:font/woff2;base64,%s) format('woff2');font-weight:400 700}
@page{size:A4;margin:0}
*{box-sizing:border-box}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font:10.6pt/1.42 Inter,sans-serif;color:#1d1a26}
.page{width:210mm;height:296.5mm;padding:14mm 16mm 16mm;position:relative;overflow:hidden;break-after:page}
.page:last-child{break-after:auto}
.foot{position:absolute;left:16mm;right:16mm;bottom:7mm;font-size:7.8pt;color:#5d566b;display:flex;justify-content:space-between}
h1,h2,.card h3{font-family:Cinzel,serif;font-weight:600;color:#3d2a78}
h1{font-size:23pt;line-height:1.15;margin:0 0 2mm}
h2{font-size:12.5pt;margin:5mm 0 1.5mm}
p{margin:0 0 2mm}
.lead{font-size:11.6pt;margin-bottom:3mm}
ol,ul{margin:0 0 2mm;padding-left:5.5mm}
li{margin-bottom:1.1mm}
table{border-collapse:collapse;width:100%%;font-size:9.8pt}
th,td{border:.25mm solid #8d86a0;padding:1.3mm 2mm;text-align:left;vertical-align:top}
th{background:#eeebf6;font-weight:600}
td.n,th.n{text-align:center}
.agree{border:.4mm solid #9a7420;padding:3mm 4mm;margin-top:4mm}
.agree h2{margin-top:0;color:#7a5a12}
.agree ul{margin-bottom:0}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:0 8mm}
.cards{width:186mm;margin:9mm auto 0;display:grid;grid-template-columns:repeat(3,62mm);grid-auto-rows:88mm}
.cardpage{padding:0}
.cardpage .foot{left:12mm;right:12mm}
.card{border:.25mm dashed #8d86a0;margin:0 -.25mm -.25mm 0;padding:4.5mm 4.5mm 7mm;position:relative;font-size:9.9pt;line-height:1.36}
.card h3{font-size:11.6pt;line-height:1.15;margin:0 0 2mm;padding-bottom:1.6mm;border-bottom:.35mm solid #b08a35}
.card .k{display:block;font-weight:700;font-size:8.4pt;color:#7a5a12;margin-top:1.8mm}
.card .tag{position:absolute;left:4.5mm;right:4.5mm;bottom:2.6mm;font-size:7pt;color:#5d566b}
.card.ref{background:#f5f3fa;font-size:8.7pt;padding-bottom:3mm}
.card.ref ul{padding-left:3.8mm;margin:0}
.card.ref li{margin-bottom:.9mm}
.q{margin:0 0 2.2mm;break-inside:avoid}
.q b{font-weight:600}
.line{border-bottom:.25mm solid #a49eb5;height:6.1mm}
.zones{display:grid;grid-template-columns:62mm 1fr;gap:5mm;margin-top:4mm}
.zone{border:.4mm solid #6b5aa8;padding:3mm;height:100mm}
.zone h2{margin:0 0 1mm}
.zone p{font-size:9.6pt}
.token{width:44mm;height:44mm;border:.4mm dashed #7a5a12;border-radius:50%%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-size:8.4pt;line-height:1.3;padding:3mm}
.token strong{font-family:Cinzel,serif;font-size:11.5pt;color:#7a5a12}
""" % cinzel

pages = []


def page(body, source, cls=""):
    n = len(pages) + 1
    pages.append(
        f'<section class="page {cls}">{body}<div class="foot"><span>Playtest aid, not final rules. '
        f"{source}</span><span>{n}</span></div></section>"
    )


def questions(items, lines=2):
    return "".join(
        f'<div class="q"><b>{q}</b>' + '<div class="line"></div>' * lines + "</div>" for q in items
    )


def cards(items, tag, ref):
    html = "".join(
        f'<div class="card"><h3>{name}</h3>{body}<div class="tag">{tag}</div></div>' for name, body in items
    )
    title, body = ref
    return f'<div class="cards">{html}<div class="card ref"><h3>{title}</h3>{body}</div></div>'


BASE = "Base game: rulebook v3.3."

# 1 ---------------------------------------------------------------- overview
SCORES = [
    (3, 0, 3, 5, 4), (4, 1, 4, 11, 10), (5, 2, 5, 18, "–"), (6, 3, 7, 24, "–"), (7, 7, 8, 31, "–"),
    (8, 13, 10, 39, "–"), (9, 20, 13, 47, "–"), (10, 29, 16, 56, "–"), (11, 38, 20, 65, "–"),
    (12, 50, 25, 74, "–"), (13, 63, 31, 85, "–"), (14, 79, 38, 97, "–"), (15, 100, 48, 100, "–"),
]
score_rows = "".join("<tr>" + "".join(f'<td class="n">{c}</td>' for c in r) + "</tr>" for r in SCORES)
page(f"""
<h1>Expansion playtest for two</h1>
<p class="lead">Play one plain game first, then add one expansion per game. Never mix two, or you won't know which one caused what you noticed.</p>
<table><tr><th>Game</th><th>Add</th><th>Pages</th><th>Have ready</th></tr>
<tr><td>1</td><td>Nothing (plain game)</td><td>1–2</td><td>The base set</td></tr>
<tr><td>2</td><td>The Schism</td><td>3–5</td><td>The mat and the Severance token</td></tr>
<tr><td>3</td><td>The Last Rites</td><td>6–8</td><td>The 8 Rite cards and about 12 coins</td></tr>
<tr><td>4</td><td>The Schools</td><td>9–11</td><td>The 8 School cards</td></tr></table>
<p style="margin-top:2mm">You don't have to finish all four in one sitting. Print at 100% on A4. The cards are 62 × 88 mm, the same size as the game's cards. The gold boxes are working rules for these games only, not changes to the drafts.</p>
<div class="cols"><div>
<h2>Set up the base game</h2>
<ul><li>From the printed deck, use only values 1–15 in Radiance, Void, Flux and Aether, plus 2 wilds: <b>62 cards</b>. Leave out Echo and everything above 15.</li>
<li>Deal 7 cards each, then 5 face up as the Array.</li>
<li>Take 1 counter each.</li>
<li>Each put 1 card from hand into the Arcane Reserve.</li></ul>
<h2>A turn</h2>
<ol><li><b>Collect</b> 1 card from the Source or the Array.</li>
<li><b>Cast</b> up to one spell per counter.</li>
<li><b>Recall</b> your counters.</li>
<li><b>Learn:</b> 1 counter per action.</li></ol>
<h2>The Drought</h2>
<p>When the Source runs out, shuffle the Array and the Arcane Reserve together. From then on, collect 1 card from that pile and learn, with no casting. Whoever draws the last card finishes their turn, then you score.</p>
</div><div>
<h2>Recognition Points</h2>
<table style="font-size:9pt"><tr><th class="n">Size</th><th class="n">Conj.</th><th class="n">Transf.</th><th class="n">Perfect</th><th class="n">Ench.</th></tr>{score_rows}</table>
</div></div>
""", BASE)

# 2 ---------------------------------------------------------------- plain notes
LOG = ["Start and end time", "Rounds before the Drought", "Rounds in the Drought", "Who emptied the Source",
       "Cards discarded by spells before the Drought", "Final scores", "Number of spells each",
       "Largest spell each (type and size)"]


def log(extra=()):
    rows = "".join(f'<tr><td style="width:88mm">{r}</td><td></td><td></td></tr>' for r in [*LOG, *extra])
    return f"<table><tr><th>What to record</th><th>Sam</th><th>Lauren</th></tr>{rows}</table>"


page(f"""
<h1>Game 1 notes: plain game</h1>
<p class="lead">This is the game you'll compare the others with, so the numbers matter more than the opinions.</p>
{log()}
<h2>Afterwards</h2>
{questions(["What was the best moment?", "When were you just going through the motions?",
"How much did you change your plans because of what the other person was doing?",
"What did you want to do that the game wouldn't let you?",
"How did the Drought feel compared with the rest of the game?"], 3)}
""", BASE)

# 3 ---------------------------------------------------------------- Schism rules
SCHISM = "The Schism v0.1, Tier 1."
page(f"""
<h1>The Schism</h1>
<p class="lead">You no longer collect a card on your own turn. Instead, each round one of you splits a small set of cards and the other picks a share.</p>
<h2>Set up</h2>
<p>Set up the base game as normal. Give the Severance token to one of you at random.</p>
<h2>Start of every round: open a Rift</h2>
<ol><li>Reveal <b>4 cards</b> from the Source.</li>
<li>The player <b>without</b> the Severance puts 1 of them in the Arcane Reserve. This is the Tithe.</li>
<li>The same player splits the other 3 into two shares: <b>2 and 1, or 3 and 0</b>.</li>
<li>The player <b>with</b> the Severance takes one share. The other player gets what's left.</li>
<li>Whoever got <b>fewer cards</b> takes the Severance, or keeps it. If the shares are equal, it stays where it is.</li>
<li>The Severance holder takes the first turn this round, then the other player.</li></ol>
<p>On your turn, skip Collection and start with Casting. The Array is only used for spell exchanges, and refills from the Source as usual.</p>
<h2>When the Source runs low</h2>
<table><tr><th>Cards left to reveal</th><th>What to do</th></tr>
<tr><td>3</td><td>Tithe 1, then split 2 (1 and 1, or 2 and 0)</td></tr>
<tr><td>2</td><td>Tithe 1, then split the last card (1 and 0)</td></tr>
<tr><td>1</td><td>No Tithe. Split it 1 and 0</td></tr></table>
<p style="margin-top:2mm">If the Rift empties the Source, finish the Rift, then the Drought begins. If a spell empties it, the Drought begins after that spell, and you open the first Drought Rift next round.</p>
<h2>During the Drought</h2>
<p>Each round, reveal <b>3 cards</b> from the Released Reserve, or whatever is left. There's no Tithe. Split, choose and move the Severance as before, then each take a Learning phase.</p>
<div class="agree"><h2>Agree for today</h2><ul>
<li><b>The ending:</b> when a Rift takes the last cards, you both take your Learning phase, then score. The draft doesn't say.</li>
<li><b>The Array:</b> use 5 cards, as in the current rulebook. The draft was planned around 3.</li></ul></div>
""", SCHISM)

# 4 ---------------------------------------------------------------- Schism mat
page("""
<h1>The Rift</h1>
<p>Reveal 4, Tithe 1, split 3, choose. In the Drought: reveal 3, no Tithe, split, choose.</p>
<div class="zones">
<div class="zone"><h2>Tithe</h2><p>One card, chosen by the player without the Severance. Then move it to the Arcane Reserve.</p></div>
<div class="zone"><h2>Share one</h2><p>Overlap the cards so both of you can read them.</p></div>
<div style="display:flex;align-items:center;justify-content:center"><div class="token"><strong>Severance</strong>You choose a share. After the split, whoever holds this goes first.</div></div>
<div class="zone"><h2>Share two</h2><p>A share can be empty.</p></div>
</div>
<p style="margin-top:5mm">Cut out the Severance token, or use any object you'll both notice.</p>
""", SCHISM)

# 5 ---------------------------------------------------------------- Schism notes
page(f"""
<h1>Game 2 notes: The Schism</h1>
{log(["Times you held the Severance", "Times you took the bigger share"])}
<h2>Halfway through, before the Drought</h2>
{questions(["What are you trying to do when you split the cards?"], 2)}
<h2>Afterwards</h2>
{questions(["Was splitting and choosing still interesting by the last few rounds?",
"Did your Spellbook feel finished when the Drought arrived, or cut short?",
"Which felt better: more cards, or holding the Severance? Did one always win?",
"Was the Tithe a real decision, or was the card always obvious?",
"Was the Drought exciting or too long?",
"If you could change one rule, what would it be?"], 2)}
""", SCHISM)

# 6 ---------------------------------------------------------------- Rites rules
RITES = "The Last Rites v0.2."
page(f"""
<h1>The Last Rites</h1>
<p class="lead">Eight Rites sit face up from the start, but nobody can use them until the Drought. Plan for the ones you want.</p>
<h2>Set up</h2>
<p>Set up the base game as normal. Lay the 8 Rite cards face up beside the Source. Keep about 12 coins nearby that you aren't using as counters.</p>
<h2>Performing a Rite</h2>
<ul><li>You can perform a Rite only on a turn that <b>started</b> after the Drought began. The turn that empties the Source doesn't count.</li>
<li>Do it after you collect, at any point in your Learning phase.</li>
<li>It costs no counters and isn't a learning action.</li>
<li>You may perform <b>1 Rite per turn and 2 per game</b>.</li>
<li>Each Rite can be performed <b>once per game</b>, by whoever gets there first. Put a coin on it.</li></ul>
<h2>Paying for it</h2>
<ul><li>Cards you pay are <b>banished</b>. Put them in a separate face-up pile, out of the game, not in the Reserve.</li>
<li>A wild can stand for any one card in a cost.</li>
<li>Costs come from your hand, except for Sundering. You may Unlearn first, for 1 counter as usual, and pay with those cards.</li>
<li>Write down points from Binding, Final Pattern, Ash and Sundering as soon as you earn them.</li></ul>
<h2>Example: Transposition</h2>
<p>You have the run 10-11-12-13 and hold two 4s and a Radiance 15. Banish both 4s and turn the 15 into a 14. Then spend 1 counter to Empower the run to 10–14. Put a coin on the changed card.</p>
<div class="agree"><h2>Agree for today</h2><ul>
<li><b>The last turn:</b> whoever draws the last card finishes their turn and may perform a Rite. The draft says they can't, but it was written before rulebook v3.3.</li>
<li><b>Long Dusk:</b> it can't be performed on that last turn, so it can't restart the Drought.</li></ul></div>
""", RITES)

# 7 ---------------------------------------------------------------- Rites cards


def rite(cost, effect):
    return f'<span class="k">Banish</span>{cost}<span class="k">Effect</span>{effect}'


page(cards([
    ("Binding", rite("2 cards of one energy, from hand.",
     "Put a coin on one of your spells and score <b>+2</b> now. That spell can no longer be Empowered, Reshaped, Unlearned or Sundered.")),
    ("Final Pattern", rite("3 cards of one energy, from hand.",
     "Only if you have a spell of <b>6 or more</b> cards. Score <b>+5</b> now. The spell doesn't change.")),
    ("Ash", rite("Your whole hand, at least 3 cards.",
     "Score <b>+1 for every 2 cards</b> banished, rounded down, up to +4.")),
    ("Grave-Song", rite("1 card, from hand.",
     "From your next turn, when you collect, look at the <b>top 3</b> cards of the Released Reserve, or all of them if fewer. Take 1 and put the rest back on top in any order.")),
    ("Transposition", rite("2 cards with the same number, from hand.",
     "Make another non-wild card in your hand <b>1 higher or 1 lower</b>, from 1 to 15. You must Learn or Empower it into a spell this turn. It keeps the new number while it stays in your Spellbook.")),
    ("Sundering", rite("One of your spells with <b>exactly 3</b> cards. It can't be a bound spell.",
     "Score its value <b>+4</b> now: Conjuration 4, Transfiguration 7, Enchantment 8, Perfect Transmutation 9. An Enchantment's counter is lost at once, so you need 1 unused counter to cover it.")),
    ("Silence", rite("3 cards of one energy, from hand.",
     "Choose another Rite that hasn't been performed. <b>Nobody can perform it</b> this game.")),
    ("Long Dusk", rite("2 cards, from hand.",
     "Starting with you, each player <b>may</b> add 1 card from hand, face down, to the Released Reserve. Then shuffle it.")),
], "Last Rites v0.2 playtest", ("Using a Rite", """<ul>
<li>Your turn started after the Drought began.</li>
<li>You've collected, and you're in your Learning phase.</li>
<li>Nobody has performed this Rite.</li>
<li>You've performed none this turn, and fewer than 2 this game.</li></ul>
<span class="k">Then</span><ul><li>Banish the cost.</li><li>Put a coin on the Rite.</li><li>Write down any points.</li></ul>
<span class="k">Today's last turn</span>Whoever draws the last card may still perform a Rite, but not Long Dusk.""")), RITES, "cardpage")

# 8 ---------------------------------------------------------------- Rites notes
page(f"""
<h1>Game 3 notes: The Last Rites</h1>
{log(["Rites performed, and on which Drought turn", "Points from Rites"])}
<h2>Halfway through, before the Drought</h2>
{questions(["Is anything in your hand or Spellbook there because of a Rite? Which card, and which Rite?"], 2)}
<h2>Afterwards</h2>
{questions(["Did the Rites change what you did before the Drought, or only after it began?",
"Which Rites did you never consider, and why?",
"Did Final Pattern (+5) and Sundering (+4) feel worth what they cost?",
"Grave-Song lets you choose what the other player draws next. Fun or annoying?",
"Did Transposition make sense the first time you read it? Would you miss it if it went?",
"Which ending would you rather play again: this one or the plain game's?"], 2)}
""", RITES)

# 9 ---------------------------------------------------------------- Schools rules
SCHOOLS = "The Schools v0.2."
page(f"""
<h1>The Schools</h1>
<p class="lead">You each trained somewhere different. Your School gives you one Talent that works all game and one Lean that scores at the end.</p>
<h2>Set up</h2>
<ol><li>Choose who will take the first turn.</li>
<li>Lay out 4 School cards face up.</li>
<li>The player going <b>second</b> picks a School first. Then the other player picks.</li>
<li>Put the rest away and set up the base game as normal. Schools stay face up all game.</li></ol>
<h2>Which four to offer</h2>
<table><tr><th>First game</th><td>Menders, Gravewrights, Depthseekers, Harmonists</td></tr>
<tr><th>If you play again</th><td>Ashbinders, Archivists, Chronomancers, Lucent Order</td></tr></table>
<p style="margin-top:2mm">The first four carry most of the open design questions. After that, deal four at random, which is how the draft works.</p>
<h2>Rules for every School</h2>
<ul><li>A Talent changes only what it says. All the base rules still apply.</li>
<li>“Conjuration” and “Transfiguration” mean exactly those types. A Perfect Transmutation doesn't count as either.</li>
<li>If the thing a Talent uses is gone, the Talent stops working. In the Drought, only the Lucent Order and the Gravewrights still do anything.</li>
<li>Leans score at the end, on your Spellbook as it stands. Write Lean points separately.</li></ul>
<h2>Details for the first four</h2>
<ul><li><b>Menders:</b> one swap per Unlearn. Unlearn still costs 1 counter, and the Array isn't refilled because you've put a card back.</li>
<li><b>Gravewrights:</b> look only through the Arcane Reserve, before the Array is shuffled in. If the Drought starts on your own turn, you get the card next turn.</li>
<li><b>Depthseekers:</b> you can draw 3 only if the Source has 3 cards left.</li>
<li><b>Harmonists:</b> this works when you refill a slot you emptied, whether by collecting or by casting.</li></ul>
""", SCHOOLS)

# 10 --------------------------------------------------------------- Schools cards


def school(talent, lean):
    return f'<span class="k">Talent</span>{talent}<span class="k">Lean, at the end</span>{lean}'


page(cards([
    ("The Menders", school("When you <b>Unlearn</b>, you may swap one returned card for one card in the Array. Yours goes into the Array.",
     "<b>+1</b> for each different spell type in your Spellbook, up to +4.")),
    ("The Gravewrights", school("When the Drought begins, <b>before the shuffle</b>, look through the Arcane Reserve and set one card aside face down. Take it as your next Collection instead of drawing.",
     "<b>+2</b> if your largest spell is bigger than the other player's. No points for a tie.")),
    ("The Depthseekers", school("When you cast a <b>Conjuration of 6 or more</b> cards, you may draw 3 instead of 2.",
     "<b>+2</b> for each Conjuration of 6 or more cards.")),
    ("The Harmonists", school("When you refill an Array slot <b>you emptied</b>, look at the top 2 cards of the Source. Put one in the slot and the other back on top. With 1 card left, refill as normal.",
     "<b>+1</b> for each different energy in your Spellbook. Wilds don't count.")),
    ("The Ashbinders", school("When you cast a <b>3-card Transfiguration</b>, discard 1 card instead of 2 to take 1 from the Array.",
     "<b>+1</b> for each Transfiguration in your Spellbook.")),
    ("The Archivists", school("When you collect from the <b>Source</b>, draw 2 and keep 1. Put the other on the top or bottom of the Source. With 1 card left, draw as normal.",
     "<b>+2</b> if you have 4 or more spells.")),
    ("The Chronomancers", school("At the start of your turn, you may say you're <b>delaying your Collection</b> until after all your casting, before Recall. If the Source runs out first, draw 1 from the Released Reserve instead.",
     "<b>+2</b> if you have a spell of 5 or more cards.")),
    ("The Lucent Order", school("When you <b>Empower</b> a spell and it's a sequence afterwards, you may choose its wilds' numbers again. It must still be a valid spell.",
     "<b>+2</b> for each wild in your Spellbook, up to +4.")),
], "Schools v0.2 playtest", ("Choosing Schools", """<ul>
<li>Lay out 4 cards.</li><li>Whoever goes second picks first.</li><li>Put the rest away.</li><li>Keep your School face up.</li></ul>
<span class="k">In the Drought</span>Only the Lucent Order and Gravewrights still do anything. Leans score as normal.
<span class="k">First game</span>Menders, Gravewrights, Depthseekers, Harmonists.""")), SCHOOLS, "cardpage")

# 11 --------------------------------------------------------------- Schools notes
page(f"""
<h1>Game 4 notes: The Schools</h1>
{log(["School", "Times you used your Talent", "Points from your Lean"])}
<h2>Halfway through, before the Drought</h2>
{questions(["Without looking: what's your School, and what has it changed about how you're playing?"], 2)}
<h2>Afterwards</h2>
{questions(["Which mattered more to you, the Talent or the Lean?",
"Did picking first from four Schools feel like an advantage?",
"Did either Lean score without you trying?",
"If you had a Mender or Gravewright: did the Talent and the Lean feel like one idea?",
"Did your School still matter in the Drought?",
"Next time, would you want the same School or a different one? Why?"], 2)}
""", SCHOOLS)

out.write_text(
    '<!doctype html><html lang="en"><meta charset="utf-8"><title>Archmage Ascension: two-player expansion playtest pack</title>'
    f"<style>{CSS}</style>{''.join(pages)}</html>"
)
