# Pictures (word, treat and odd-one-out pictures)

Generated on jester with FLUX.2 Klein 4B (fp8, Apache-2.0: outputs may be shipped) through ComfyUI,
using Zapa's `confyctl` (it parks the local LLM while ComfyUI holds the GPU). Not the sticker style
(Zapa, 2026-12-16: that node is for another purpose). Each picture is one subject on a plain white
background, 768×768, 4 steps, `euler_ancestral_cfg_pp`; the seed is the cksum of its name, so a re-run
gives the same picture.

| File | What |
| --- | --- |
| `subjects.tsv` | name (the `Icon` name in the app) and what to draw |
| `wf-api.json` | the ComfyUI graph (API format) |
| `gen.sh` | renders every subject not rendered yet into `~/Pictures/ComfyUI/little-dragon/` (`FORCE=1` redoes all) |
| `process.py` | white background → transparent, trim, square, 320 px WebP into `src/assets/pics/` |

```bash
tools/pics/gen.sh                                   # needs the GPU free: check `confyctl status`
~/ComfyUI/.venv/bin/python -I tools/pics/process.py ~/Pictures/ComfyUI/little-dragon src/assets/pics 320
```

A new picture: add a line to `subjects.tsv` with the same name the code uses for the icon, run both
commands, and `Icon` picks the WebP up by its name (docs/01).
