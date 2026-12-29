"""Make the app's voice clips (BEH-12): tools/voice/gen.sh runs it.

  gen.py LOCALE --show     print how each line is pronounced
  gen.py LOCALE I/N        make share I of N of the missing clips
  gen.py LOCALE OUT.json   make what is still missing, drop unused clips, write the list

pt-PT: kokoro_tts_eu_pt, en-CA: Kokoro-82M voice af_heart (both Apache-2.0).
Writes public/voice/<locale>/*.mp3 and that locale's part of src/assets/voice.json.
A clip is made again only when its text, sounds or voice settings change.
"""
import hashlib, json, os, subprocess, sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
RATE = 24000
SPEED = 0.88
VERSION = 1  # raise it to make every clip again

# letter sounds: held where the sound can be held, a short vowel where it can't
PT_SOUND = dict(a='ˈa', e='ˈɛ', i='ˈi', o='ˈɔ', u='ˈu', m='mːː', n='nːː', l='lːː', f='fːː', s='sːː', z='zːː',
                v='vːː', j='ʒːː', r='ʁːː', p='pɨ', b='bɨ', t='tɨ', d='dɨ', c='kɨ', g='ɡɨ')
EN_SOUND = dict(a='ˈæ', e='ˈɛ', i='ˈɪ', o='ˈɑ', u='ˈʌ', m='mːː', n='nːː', l='lːː', f='fːː', s='sːː', z='zːː',
                v='vːː', r='ɹːː', p='pə', b='bə', t='tə', d='də', c='kə', k='kə', g='ɡə', h='hə', j='ʤə', q='kwə',
                w='wə', x='ks', y='jə', sh='ʃːː', ck='kə', ee='ˈi', ai='ˈA', ow='ˈW', ar='ˈɑɹ')
# pieces of pt-PT words are said open and stressed, as in teaching (bá, bó);
# a ~ marks the soft r inside a word
ACUTE = str.maketrans('aeiou', 'áéíóú')
PT_PIECE = {'~ro': 'ˈɾɔ', '~ru': 'ˈɾu', '~ran': 'ˈɾɐ̃', 'fan': 'ˈfɐ̃', 'gue': 'ˈɡɛ', 'sau': 'ˈsaw'}

# words the pronunciation rules get wrong (open and closed vowels)
PT_FIX = {'ˈdɔzɨ': 'ˈdozɨ', 'ˈeɾvɐ': 'ˈɛɾvɐ', 'kɐˈmɛlu': 'kɐˈmelu', 'ˈzɛbɾɐ': 'ˈzebɾɐ', 'kuˈɾɔɐ': 'kuˈɾoɐ'}


def accent(piece):
    for i, ch in enumerate(piece):
        if ch in 'aeiou':
            return piece[:i] + ch.translate(ACUTE) + piece[i + 1:]
    return piece


# A word, syllable or sound on its own comes out poorly, so it is said at the
# end of a short phrase and cut out at the pause before it. (Speech recognition
# got 22 of 38 pt-PT words that way, 11 when they were said alone.)
PT_LEAD = 'Olha, isto é:'
EN_LEAD = 'Look, this is:'


def cut(audio, durations, lead, vocab):
    before = 1 + sum(ch in vocab for ch in lead.rstrip())  # the start token and the lead's
    return audio[int(durations[:before].sum() * len(audio) / durations.sum()):]


def portuguese():
    import torch
    from loguru import logger
    logger.remove()
    from tts_eu_pt import TTS, g2p
    tts = TTS(device='cpu')

    def phonemes(line):
        if 'sound' in line:
            return PT_SOUND[line['sound']] + '.'
        if 'piece' in line:
            p = line['piece']
            return (PT_PIECE.get(p) or g2p.phonemize(accent(p))) + '.'
        text = line['text']
        ps = g2p.phonemize(text if text[-1] in '.!?' else text + '.')
        for wrong, right in PT_FIX.items():
            ps = ps.replace(wrong, right)
        return ps

    lead = g2p.phonemize(PT_LEAD) + ' '

    def speak(ps, short):
        ps = lead + ps if short else ps
        with torch.no_grad():
            out = tts.km(ps, tts.pack[len(ps) - 1], SPEED, return_output=True)
        return cut(out.audio.numpy(), out.pred_dur.numpy(), lead, tts.km.vocab) if short else out.audio.numpy()

    return phonemes, speak


def english():
    from kokoro import KPipeline
    pipe = KPipeline(lang_code='a', repo_id='hexgrad/Kokoro-82M', device='cpu')

    def phonemes(line):
        key = line.get('sound') or line.get('piece')
        if key:
            return EN_SOUND[key] + '.'
        text = line['text']
        return pipe.g2p(text if text[-1] in '.!?' else text + '.')[0]

    lead = pipe.g2p(EN_LEAD)[0] + ' '

    def speak(ps, short):
        parts = list(pipe.generate_from_tokens(lead + ps if short else ps, voice='af_heart', speed=SPEED))
        if short:
            return cut(parts[0].audio.numpy(), parts[0].pred_dur.numpy(), lead, pipe.model.vocab)
        return np.concatenate([p.audio.numpy() for p in parts])

    return phonemes, speak


def tidy(a):
    """cut the silence around it, same loudness for all, soft edges"""
    loud = np.nonzero(np.abs(a) > 0.03 * np.abs(a).max())[0]
    a = a[max(0, loud[0] - int(0.05 * RATE)):loud[-1] + int(0.09 * RATE)].astype(np.float64)
    voiced = a[np.abs(a) > 0.1 * np.abs(a).max()]
    a *= 0.13 / np.sqrt((voiced ** 2).mean())
    a = np.tanh(a / 0.9) * 0.9
    n = int(0.015 * RATE)
    a[:n] *= np.linspace(0, 1, n)
    a[-n:] *= np.linspace(1, 0, n)
    return a


def main():
    locale, show = sys.argv[1], '--show' in sys.argv
    lines = [x for x in json.load(sys.stdin) if x['locale'] == locale]
    phonemes, speak = portuguese() if locale == 'pt-PT' else english()
    folder = ROOT / 'public/voice' / locale
    folder.mkdir(parents=True, exist_ok=True)
    share = [int(n) for n in sys.argv[2].split('/')] if '/' in sys.argv[2] and sys.argv[2][0].isdigit() else None
    if share:
        import torch
        torch.set_num_threads(1)
        lines = lines[share[0]::share[1]]
    clips, made = {}, 0
    for line in lines:
        ps = phonemes(line)
        if show:
            print(line['key'], '|', ps)
            continue
        short = 'text' not in line or ' ' not in line['text']
        name = hashlib.sha256(f'{VERSION}|{SPEED}|{locale}|{"cut|" if short else ""}{ps}'.encode()).hexdigest()[:10]
        mp3 = folder / f'{name}.mp3'
        if not mp3.exists():
            pcm = (tidy(speak(ps, short)) * 32767).astype(np.int16).tobytes()
            part = folder / f'{name}.{os.getpid()}.tmp'  # two shares may hold lines that sound the same
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', '-',
                            '-b:a', '48k', '-map_metadata', '-1', '-f', 'mp3', str(part)], input=pcm, check=True)
            part.rename(mp3)
            made += 1
        secs = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(mp3)],
                                    capture_output=True, text=True, check=True).stdout)
        clips[line['key']] = [name, round(secs, 2)]
    if show or share:
        return
    used = {c[0] for c in clips.values()}
    for old in folder.glob('*.mp3'):
        if old.stem not in used:
            old.unlink()
    part = Path(sys.argv[2])
    part.write_text(json.dumps(clips, ensure_ascii=False))
    print(f'{locale}: {len(clips)} lines, {len(used)} clips, {made} new')


main()
