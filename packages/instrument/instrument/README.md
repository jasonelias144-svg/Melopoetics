# At the keys

Play four notes. Their shape returns three times. First you hear your line alone, then with another line underneath. In the third bar the answering line rises an octave. What happens to the identity of your line when another singer takes the upper part?

Open **index.html** with keys.css, voice.js, reply.js and keys.js beside it. These five files work locally in a browser with Web Audio. No account, server, external font, sample bank or build step is needed. Use a browser instead of a file preview. Tap a key to start the sound.

1. **Try the wave.** Tap Hear the reply. The solid line is D–F–A–G. The dotted answer begins below it. Choose New reply. The four pitches in the call remain fixed.
2. **Write over it.** Play four notes. Select one of the four slots to correct it. Lock lets you improvise over a reply without changing it. On a keyboard, use A W S E D F T G Y H U J K from C to C. Escape stops the sound.
3. **Listen to a rest.** Choose Pipe and compare the two release buttons. The same eighth rest occupies 400 ms. A 30 ms release leaves most of it empty. A 900 ms release crosses the next attack. The little graph shows the envelope for one note at a fixed 400 ms lift.
4. **Keep an answer.** WAV preserves the synthesized performance. MIDI gives two separate channels on one track. Settings preserve the actual answer, including which of the possible replies was chosen. Open ../examples/pair-1.json in the instrument to recall the first study. Exports cover the three-bar exchange. Live extra notes played over it are outside the take.

## How it works

Each pitch in the call is a MIDI number from 48 to 84. Each possible partner sits 3, 4, 8 or 9 semitones below the call. Moving the answer up twelve semitones therefore exchanges thirds and sixths. The engine enumerates 256 partners and sorts them by a heuristic for key membership, short steps and contrasting motion. It samples from the leading sixteen, excluding the previous answer when present. A four-note opening is weak evidence for a key. The ranking is a compositional aid and does not enforce all the rules of counterpoint.

The rendering engine supports individually timed voices, attack, decay, sustain, release, stereo positions, and a three-member vowel stop. With the default Quill patch the envelope is 2 ms, 104 ms, 26%, 30 ms. This is the same rendering engine as the full study. The two JavaScript files voice.js and reply.js also run under Node. The educational references and data format are in [SOURCE.md](SOURCE.md).

## Reproduce the examples

Run these commands from the repository root. The first four require only Node. They have been tested with Node 24. Each command that writes audio creates a new folder.

```sh
node instrument/test.cjs
node instrument/test.cjs --render
node instrument/perform.cjs --list
node instrument/perform.cjs W
```

The first command checks the figures, tuning, timing, note counts, 1,280 possible replies and identical versus distinguishable audio. The second also saves the first reply. The last command renders the four-part setting at 48 kHz. Replace W with another track letter, or use --all for all 24 examples. These are uncompressed local WAV files.

The optional control test uses jsdom 27.4.0 and a virtual audio device. Run `node instrument/test-ui.cjs` with jsdom available. This exercises chords, cancellation, changing octave, call locking, playback, graceful rejection of malformed settings and export/import. It does not measure how a particular phone, operating system or speaker behaves.

Made-by: Codex (AI)
