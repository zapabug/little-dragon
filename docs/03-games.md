# 03 — Games

Numbers without a date or a note come from v0.1.0. In every scored game `ok` means right with no wrong tap (BEH-01).

**GAM-00 (all games): no repeats.** A game never asks again what it asked in the round before. Each game
draws its target (letter, word, treat and count, weather, odd-one-out category and intruder) from a shuffled
bag that goes through the whole pool before anything comes back; a new bag never starts with the last item,
also across a level change. The dragon companion's tweak (a word, a count) goes through the same bag: one equal to the item
before is refused and a normal draw is made instead. Rounds built from random parts (bead pattern, the two groups) are built again if
they match the round before (Zapa, 2026-12-16: "it repeats a lot, sometimes the last request").

| ID | Game (id) | Pillar · skill | Mechanic | By level |
| --- | --- | --- | --- | --- |
| GAM-01 | Letter sounds (`letter-sounds`) | Reading · `read.letter` | A letter is spoken, and once more 4 s later if the child has not tapped yet; the child taps it among 3 cards. | Pool = the first 6 / 10 / 15 / all letters of the locale's letter list (`letters` in `i18n.js`). en-CA: the alphabet, a–z. pt-PT: a teaching order, vowels and m first, then steady sounds: a m e i u o · p l t s · n c b d f · g r v z j (20 letters; x is left out because its sound changes from word to word, h because it is silent, and k q w y; agent's choice with Zapa's free rein, 2026-12-16). |
| GAM-02 | Word builder (`word-builder`) | Reading · `read.word` | A picture and its spoken word; the child taps the pieces in order: syllables in pt-PT, letters in en-CA. Every piece is spoken when tapped, right or wrong, and when a mouse or pen moves over it (the same piece at most once every 4 s), so a child who cannot read yet hears each piece instead of guessing (Zapa, 2026-12-15). A wrong tap still counts as a miss (BEH-01). When the last piece is placed, the dragon sounds the word out: each piece on its own, 0.25 s apart, with its slot lit, then the whole word with the whole row lit ("ba… na… na… banana"); the round ends after that, or 1.5 s per part at the latest if the engine never reports the end. Leaving during the sound-out records nothing. | Words with word-level ≤ the current level (`content.js`). Takes the companion's `word` tweak. |
| GAM-03 | Feed the dragon (`count-feed`) | Math · `math.count` | The dragon asks for N treats: a card shows the numeral N and the treat's picture, and the request is spoken with how to finish ("Dá quatro maçãs ao dragão. Toca no dragão quando acabares."). The tray holds N plus extra treats. Each tap moves a treat onto the dragon's plate and speaks the count (pt-PT agrees with the treat: "uma, duas" maçãs, "um, dois" peixes; en-CA says the number only: "one, two"); tapping a treat on the plate takes it back and speaks the new count (nothing when the plate is empty). While the plate holds treats, the dragon nudges gently to show it is the button to tap. The child taps the dragon when done: exactly N ends the round; any other number plays `tryAgain` and the dragon asks again ("Vamos contar outra vez!" + the request). `ok` only when the first try at the dragon was right. Tapping the dragon with an empty plate repeats the request and is not a try. The skill is stopping at exactly N. | N from 1–3 / 1–5 / 2–7 / 4–10; extra treats 1–2 (levels 1–2) or 2–3 (levels 3–4). Takes the companion's `n` tweak. |
| GAM-04 | More or less (`more-less`) | Math · `math.moreless` | Two groups; the child taps the one with more. | Group sizes from 1–3 / 2–5 / 3–7 / 4–9, never equal |
| GAM-05 | Bead patterns (`pattern-beads`) | Thinking · `think.pattern` | A bead row repeats a unit twice and goes on; the child picks the colour of the next bead. Wrong choices include the unit's own colours, so the order matters. | 1: AB, 3 choices · 2: AB, AAB, ABB or AABB, 3 choices · 3: ABC, AABC or ABCC, the row may stop anywhere inside the unit, 4 choices · 4: ABCD, AABCD or ABCDE, stops anywhere, 5 choices (Zapa, 2026-12-16: harder with more colours) |
| GAM-06 | Odd one out (`odd-one-out`) | Thinking · `think.odd` | Cards show pictures that belong together and 1 that doesn't; the child taps the odd one. A tap says the picture's name, right or wrong. | 1: three times the same picture and 1 from another category · 2: 3 from one category (animals, sky, plants, ride) and 1 from another · 3: 4 from one category (animals, plants, ride) and 1 from another · 4: close groups, 3 and 1: land animals and sea animals, road vehicles and a jet or ship, fruit and a carrot |
| GAM-07 | Dress the dragon (`dress-dragon`) | Creative · none | The weather is spoken (sun, rain, snow), and again from the speaker button; the child picks glasses, umbrella or scarf. A wrong pick plays `tryAgain` and shakes; the right one dresses the dragon, which says "Muito bem! Fica-te bem." / "Well done! That looks great." (`dressGood`). | Unscored by design: no attempt is recorded |

## Content pools (`src/lib/content.js`)

Every word, treat and item has a generated picture of the same name (`src/assets/pics`, `tools/pics`).

- pt-PT words: 25. Levels 1–3 are two open syllables (level 1: bola, lua, gato, uva, vaca, cama; 2: casa, sapo,
  pipa, mesa, dado, sopa; 3: pato, foca, bolo, rato, lobo), level 4 three (banana, tomate, macaco, sapato,
  boneca, pipoca, janela, camelo). "pipa" shows a barrel, its pt-PT meaning (kite is pt-BR; "papagaio" for
  kite may come later at a higher level).
- en-CA words: 21. Levels 1–3 are three-letter CVC words (1: cat, dog, sun, hat, fox; 2: pig, cup, hen, bug, van;
  3: bus, box, jet, bed), level 4 has digraphs and blends (fish, star, frog, duck, ship, crab, drum).
- Treats (feed the dragon, more or less): apple, star, fish, flower, carrot, cookie, egg. Pattern colours (7):
  red, blue, yellow, green, purple, orange, pink.
- Odd-one-out categories: animals (15), sky (3), plants (6), ride (5). Every category can be the main one at level 2; no item
  is in two categories. Close groups (level 4): land animals (cat, dog, cow, mouse, pig, fox, monkey, wolf, camel) and sea
  animals (fish, crab, seal), either way round; car, bus, van with jet or ship; apple, banana, grapes with carrot. Frog,
  duck and hen are left out there, because they fit both or neither.
