# One melody, many notes

Study XXXV · Reading XIV of XIV · A portable exercise for the Melopoetics project

Which eight notes would you keep? In XI, a player gives us 78 notes over eight bars. Keep one from each bar and let it sound for the whole bar with the opening note of the bass. You can sing your own line against the result.

## Run the exercise

Use Node.js 24. Start in ground/ with examples/ beside it. The tool has no package dependencies and does not use the network. The first column of the menu is the bar, the second the bass and the third the upper notes with their positions. Count from one on the command line.

    node test.cjs
    node try.cjs V11 menu
    node try.cjs V11 pitches 2,2,1,2,1,1,2,1
    node try.cjs V11 midi 2,2,1,2,1,1,2,1 > my-line.mid
    node try.cjs V11 wav 2,2,1,2,1,1,2,1 > my-line.wav
    node try.cjs V11 whole > decorated.wav
    node try.cjs V11 wav first > first.wav
    node try.cjs V12 wav first > changed.wav
    node try.cjs V11 wav last > last.wav

The whole command plays the full excerpt into a stereo WAV file. The other WAV and MIDI options give the eight-bar reading. Compare V11 with V12. The first high pitches in XI give the opening Aria's eight starting pitches. In XII none of those eight upper pitches is the same. The starting bass notes in both are identical. Depending on how you listen, a piece can survive much more change than its tune can.

## Use in a workshop

Listen to V00 and V15. Between those listen to V01–V14 in order. For the smaller tests choose A–O or X, Y and Z with the whole option. The five records in examples/figures-85-89.json give the prompts, letters, readings and cautions. X, Y and Z are the two entries and the two-voice opening from Bach's Variation 27. Compare M, N and O for the distinction between decorating a melody and keeping its bass.

The kit exposes Shore35 on globalThis or window. Use pool(score) to recover eight rows, read(rows, positions) for pitch pairs, derive(rows, positions, bpm) for a playable excerpt and midi(excerpt) for a format 1 byte array. Positions in the JavaScript API count from zero. keys(pitches) produces a relative handoff to the matching Breath.html classroom synthesizer. When embedding elsewhere, use the four MIDI values in the fragment and supply your own destination. The standalone CLI is complete without the synthesizer.

voice.js uses the same pitches and timing as the private instrument. It is packaged here independently. Keep this version local to ground/ until it is compared with the earlier instrument. The included examples omit book scans, other rooms, private links and listener histories. SOURCE.md gives the credits for the school edition. The user’s choices belong to the user.

Made-by: Codex (AI)
