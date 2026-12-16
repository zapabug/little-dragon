# 05 — Dragon companion (experimental, off by default)

An optional on-device language model gives the dragon a livelier voice and picks small variations for
rounds. Code: `src/lib/dragonBrain.js`. Everything here is INHERITED; HARD FLAG HF-02 in planning.md is still
open.

| ID | Rule |
| --- | --- |
| CMP-01 | Off by default. A parent turns it on in the Parent Zone. The choice is saved: while it is on, the app loads the model again each time it starts (a failure keeps the choice and shows as "could not activate"). Switching it on in the Parent Zone and failing there clears the choice again and shows "could not activate"; switching it off while the model is still loading is not a failure. With it off, the app makes no model or network calls; the Parent Zone only checks, on the device, what it could run (Chrome's built-in AI, WebGPU) for its status line (PAR-06). |
| CMP-02 | Providers, auto-detected: Chrome's built-in `LanguageModel` if available, otherwise WebLLM when WebGPU is present. Without either, the dragon stays scripted. |
| CMP-03 | WebLLM is imported at runtime from `https://esm.run/@mlc-ai/web-llm` (version not pinned). It tries these models in order: Qwen2.5-0.5B, Qwen2-0.5B, SmolLM2-360M, Llama-3.2-1B (all q4f16 MLC builds). |
| CMP-04 | The model may only return JSON `{ "cheer": "...", "tweak": {...} }`, and the reply must be that object alone (surrounding whitespace is fine); prose or code fences around it count as no reply (CMP-06). A cheer is sanitized and kept only if it is 50 characters or less with no links or braces. |
| CMP-05 | Tweaks are allowlisted per game and checked twice (brain and game). `word-builder`: `word` must come from the current pool. `count-feed`: integer `n` must fall within the level range. Other games take no tweak. |
| CMP-06 | Each request times out after 2.5 s (WebLLM: max 60 tokens). A timeout, bad JSON or an invalid value gives `null`, and the scripted path continues. |
| CMP-07 | The request is sent when a round starts. A cheer that arrived is spoken on success. The tweak is applied to the *next* round. Requests use the app's current language: a language change applies from the next request. |
| CMP-08 | The model never builds challenges. The app builds every round. |
