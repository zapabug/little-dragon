# 03 — Games

All numbers are INHERITED from v0.1.0. In every scored game `ok` means right with no wrong tap (BEH-01).

| ID | Game (id) | Pillar · skill | Mechanic | By level |
| --- | --- | --- | --- | --- |
| GAM-01 | Letter sounds (`letter-sounds`) | Reading · `read.letter` | A letter is spoken, and once more 4 s later if the child has not tapped yet; the child taps it among 3 cards. | Pool = the first 6 / 10 / 15 / all letters of the locale's letter list (`letters` in `i18n.js`). en-CA: the alphabet, a–z. pt-PT: a teaching order, vowels and early consonants first: a m e i u o p s t c b d f g r v z (17 letters; h j k l n q w x y are not in it, OPEN-10). |
| GAM-02 | Word builder (`word-builder`) | Reading · `read.word` | A picture and its spoken word; the child taps the pieces in order: syllables in pt-PT, letters in en-CA. Every piece is spoken when tapped, right or wrong, and when a mouse or pen moves over it (the same piece at most once every 4 s), so a child who cannot read yet hears each piece instead of guessing (Zapa, 2026-12-15). A wrong tap still counts as a miss (BEH-01). | Words with word-level ≤ the current level (`content.js`). Takes the companion's `word` tweak. |
| GAM-03 | Feed the dragon (`count-feed`) | Math · `math.count` | The dragon asks for N treats; each tap feeds one and speaks the number. The request and the counting agree with the treat: "Dá uma maçã", "Dá duas maçãs", "Dá dois peixes"; "Feed the dragon one apple". The skill is stopping at exactly N. | N from 1–3 / 1–5 / 2–7 / 4–10. From level 3 the tray holds up to 1 extra treat. Takes the companion's `n` tweak. |
| GAM-04 | More or less (`more-less`) | Math · `math.moreless` | Two groups; the child taps the one with more. | Group sizes from 1–3 / 2–5 / 3–7 / 4–9, never equal |
| GAM-05 | Bead patterns (`pattern-beads`) | Thinking · `think.pattern` | A bead row repeats a unit twice plus one more bead; the child picks the next colour from 3. | Unit AB / AB or AABB or AAB / ABC / ABCD |
| GAM-06 | Odd one out (`odd-one-out`) | Thinking · `think.odd` | 3 items from one category (animals, sky, plants) and 1 from another; the child taps the odd one. | No level effect (OPEN, see planning.md) |
| GAM-07 | Dress the dragon (`dress-dragon`) | Creative · none | The weather is spoken (sun, rain, snow); the child picks glasses, umbrella or scarf. A wrong pick only plays `tryAgain`. | Unscored by design: no attempt is recorded |

## Content pools (`src/lib/content.js`)

- pt-PT words: 9, levels 1–4 (bola, lua, gato … banana, tomate). "pipa" shows a barrel, its pt-PT meaning (kite
  is pt-BR; "papagaio" for kite may come later at a higher level). en-CA words: 8, levels 1–4 (cat, dog … fish, star).
- Countables: apple, star, fish, flower. Pattern colours: red, blue, yellow, green.
- Odd-one-out categories: animals (5), sky (3), plants (4), ride (2; only used as the intruder).
