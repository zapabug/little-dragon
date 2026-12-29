# Voice clips

Every line the app says itself is a clip made on jester (BEH-12). Nothing here runs inside the app.

| File | What |
| --- | --- |
| `lines.mjs` | lists every line, read from the app's own dictionaries and word pools |
| `gen.py` | pt-PT with [kokoro_tts_eu_pt](https://huggingface.co/logus2k/kokoro_tts_eu_pt) (Lisbon), en-CA with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), voice `af_heart` (American; there is no Canadian one). Both Apache-2.0 |
| `gen.sh` | makes the missing clips in `public/voice/` and writes `src/assets/voice.json` |

```bash
tools/voice/gen.sh          # CPU only, ~3 minutes for all; N=2 uses less memory (about 1.5 GB per worker, 2 x N workers)
node tools/voice/lines.mjs | ~/ComfyUI/.venv/bin/python tools/voice/gen.py pt-PT --show   # how each line is pronounced
```

It uses ComfyUI's Python environment, with `tts_eu_pt`, `kokoro`, `misaki[en]` and `soundfile` added.

After changing or adding a line, run `gen.sh` again: only new clips are made and unused ones are removed. A word with
the wrong vowel goes into `PT_FIX`, a new word-builder word goes into `PT_WORDS` with its syllables, a letter into `PT_SOUND` / `EN_SOUND`.
