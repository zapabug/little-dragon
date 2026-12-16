# 03 — Games

All numbers are INHERITED from v0.1.0. In every scored game `ok` means right with no wrong tap (BEH-01).

**GAM-00 (all games): no repeats.** A game never asks again what it asked in the round before. Each game
draws its target (letter, word, treat and count, weather, odd-one-out category and intruder) from a shuffled
bag that goes through the whole pool before anything comes back; a new bag never starts with the last item,
also across a level change. The dragon companion's tweak (a word, a count) goes through the same bag: one equal to the item
before is refused and a normal draw is made instead. Rounds built from random parts (bead pattern, the two groups) are built again if
they match the round before (Zapa, 2026-12-16: "it repeats a lot, sometimes the last request").

| ID | Game (id) | Pillar · skill | Mechanic | By level |
| --- | --- | --- | --- | --- |
| GAM-01 | Letter sounds (`letter-sounds`) | Reading · `read.letter` | A letter is spoken, and once more 4 s later if the child has not tapped yet; the child taps it among 3 cards. | Pool = the first 6 / 10 / 15 / all letters of the locale's letter list (`letters` in `i18n.js`). en-CA: the alphabet, a–z. pt-PT: a teaching order, vowels and early consonants first: a m e i u o p s t c b d f g r v z (17 letters; h j k l n q w x y are not in it, OPEN-10). |
| GAM-02 | Word builder (`word-builder`) | Reading · `read.word` | A picture and its spoken word; the child taps the pieces in order: syllables in pt-PT, letters in en-CA. Every piece is spoken when tapped, right or wrong, and when a mouse or pen moves over it (the same piece at most once every 4 s), so a child who cannot read yet hears each piece instead of guessing (Zapa, 2026-12-15). A wrong tap still counts as a miss (BEH-01). When the last piece is placed, the dragon sounds the word out: each piece on its own, 0.25 s apart, with its slot lit, then the whole word with the whole row lit ("ba… na… na… banana"); the round ends after that, or 1.5 s per part at the latest if the engine never reports the end. Leaving during the sound-out records nothing. | Words with word-level ≤ the current level (`content.js`). Takes the companion's `word` tweak. |
| GAM-03 | Feed the dragon (`count-feed`) | Math · `math.count` | The dragon asks for N treats: a card shows the numeral N and the treat's picture, and the request is spoken with how to finish ("Dá quatro maçãs ao dragão. Toca no dragão quando acabares."). The tray holds N plus extra treats. Each tap moves a treat onto the dragon's plate and speaks the count (pt-PT agrees with the treat: "uma, duas" maçãs, "um, dois" peixes; en-CA says the number only: "one, two"); tapping a treat on the plate takes it back and speaks the new count (nothing when the plate is empty). While the plate holds treats, the dragon nudges gently to show it is the button to tap. The child taps the dragon when done: exactly N ends the round; any other number plays `tryAgain` and the dragon asks again ("Vamos contar outra vez!" + the request). `ok` only when the first try at the dragon was right. Tapping the dragon with an empty plate repeats the request and is not a try. The skill is stopping at exactly N. | N from 1–3 / 1–5 / 2–7 / 4–10; extra treats 1–2 (levels 1–2) or 2–3 (levels 3–4). Takes the companion's `n` tweak. |
| GAM-04 | More or less (`more-less`) | Math · `math.moreless` | Two groups; the child taps the one with more. | Group sizes from 1–3 / 2–5 / 3–7 / 4–9, never equal |
| GAM-05 | Bead patterns (`pattern-beads`) | Thinking · `think.pattern` | A bead row repeats a unit twice and goes on; the child picks the colour of the next bead. Wrong choices include the unit's own colours, so the order matters. | 1: AB, 3 choices · 2: AB, AAB, ABB or AABB, 3 choices · 3: ABC, AABC or ABCC, the row may stop anywhere inside the unit, 4 choices · 4: ABCD, AABCD or ABCDE, stops anywhere, 5 choices (Zapa, 2026-12-16: harder with more colours) |
| GAM-06 | Odd one out (`odd-one-out`) | Thinking · `think.odd` | 3 items from one category (animals, sky, plants) and 1 from another; the child taps the odd one. | No level effect (OPEN, see planning.md) |
| GAM-07 | Dress the dragon (`dress-dragon`) | Creative · none | The weather is spoken (sun, rain, snow); the child picks glasses, umbrella or scarf. A wrong pick only plays `tryAgain`; the right one dresses the dragon, which says "Muito bem! Fica-te bem." / "Well done! That looks great." (`dressGood`). | Unscored by design: no attempt is recorded |

## Content pools (`src/lib/content.js`)

- pt-PT words: 9, levels 1–4 (bola, lua, gato … banana, tomate). "pipa" shows a barrel, its pt-PT meaning (kite
  is pt-BR; "papagaio" for kite may come later at a higher level). en-CA words: 8, levels 1–4 (cat, dog … fish, star).
- Countables: apple, star, fish, flower. Pattern colours (7): red, blue, yellow, green, purple, orange, pink.
- Odd-one-out categories: animals (5), sky (3), plants (4), ride (2; only used as the intruder).
