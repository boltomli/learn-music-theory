# Music Theory Curriculum / 音乐理论课程大纲

A bilingual (Chinese + English) music theory curriculum designed for progressive learning.
5 groups, each with 3 pages: Introduction → Demonstration → Quiz.

---

## Group 1: Foundations of Sound — 声音基础 (Beginner)

### 1.1 Introduction Page — 介绍

**Key Topics / 核心主题:**
- What is a note/tone? What is pitch? / 什么是音符/音高？
- The musical alphabet: C D E F G A B / 音名字母表
- Octaves and note naming (C4 vs C5) / 八度与音名标注
- Frequency (Hz) and how pitch relates to vibration frequency / 频率（赫兹）与音高的关系
- MIDI numbers: the universal numbering system for notes / MIDI编号：通用音符编号体系
- Solfege system: Do Re Mi Fa Sol La Ti / 唱名体系
- Enharmonic equivalents (e.g., C# = Db) / 等音（如 C# = Db）
- Brief intro to equal temperament (12-TET) / 十二平均律简介

**pytheory Features to Use:**
- `pytheory.Tone("C4")` — create tones
- `Tone.frequency` — display frequency in Hz
- `Tone.midi` — display MIDI number
- `Tone.solfege` — show solfege name
- `Tone.enharmonic` — show enharmonic equivalent
- `pytheory.TET(60)` — demonstrate equal temperament mapping
- `pytheory.SYSTEMS` — show available tuning systems

**Interactive Elements:**
- **Note picker**: User selects a note name and octave → displays frequency, MIDI, solfege, enharmonic
- **Frequency slider**: User adjusts frequency → shows nearest note and how far off it is
- **Piano keyboard visual**: Clickable keys that show note info on hover/click
- **Audio playback**: Play each note using `pytheory.play()` with different synth presets
- **Comparison table**: Side-by-side display of note properties across octaves

---

### 1.2 Demonstration Page — 演示

**Key Topics / 演示主题:**
- Hearing different notes and their frequencies / 听辨不同音符及其频率
- Exploring the full chromatic range across octaves / 探索不同八度的半音阶全范围
- Comparing enharmonic notes (do they sound the same?) / 比较等音（它们听起来一样吗？）
- Understanding MIDI numbering from low to high / 理解从低到高的MIDI编号

**pytheory Features to Use:**
- `pytheory.play()` with various `pytheory.Synth` presets (PIANO, SINE, SAW)
- `pytheory.Tone()` for all 12 chromatic notes across multiple octaves
- `Tone.frequency` and `Tone.midi` for comparative display
- `pytheory.TET()` to map between semitones and frequencies
- `pytheory.Envelope` presets for different sound qualities

**Interactive Elements:**
- **Octave explorer**: Play all 12 notes in an octave, then jump to different octaves — hear the doubling/halving of frequency
- **Enharmonic comparator**: Play C# and Db side by side, display that they share the same MIDI/frequency
- **MIDI keyboard**: Visual keyboard where user clicks keys, sees MIDI number, hears the tone
- **Synth selector**: Choose different instrument presets from 83 available in `pytheory.INSTRUMENTS` to hear same note with different timbres
- **Spectrum visualizer**: Show frequency values as a bar chart for all notes in an octave

---

### 1.3 Quiz Page — 提问

**Example Quiz Questions:**

1. **Multiple Choice / 选择题:**
   "What is the frequency of A4 (La4) in standard tuning?"
   - A) 220 Hz
   - B) 440 Hz ✓
   - C) 880 Hz
   - D) 261.6 Hz
   *Uses: `pytheory.Tone("A4").frequency` to generate/verify answer*

2. **Fill-in-the-blank / 填空题:**
   "The MIDI number for middle C (C4/Do4) is _____."
   Answer: 60
   *Uses: `pytheory.Tone("C4").midi`*

3. **Matching / 匹配题:**
   "Match each note to its solfege name: C→Do, D→Re, E→Mi, F→Fa, G→Sol, A→La, B→Ti"
   *Uses: `pytheory.Tone("C4").solfege` through `pytheory.Tone("B4").solfege`*

4. **True/False / 判断题:**
   "C# and Db are enharmonic equivalents — they produce the same frequency in equal temperament."
   Answer: True
   *Uses: `pytheory.Tone("C#4").enharmonic` and frequency comparison*

5. **Multiple Choice / 选择题:**
   "If C4 has MIDI number 60, what is the MIDI number of C5?"
   - A) 61
   - B) 72 ✓
   - C) 48
   - D) 67
   *Uses: `pytheory.Tone("C5").midi` — demonstrates the +12 per octave pattern*

---

## Group 2: Scales & Modes — 音阶与调式 (Elementary)

### 2.1 Introduction Page — 介绍

**Key Topics / 核心主题:**
- What is a scale? Why do scales matter? / 什么是音阶？为什么音阶很重要？
- The major scale: whole and half step pattern (W-W-H-W-W-W-H) / 大调音阶：全音与半音模式
- The natural minor scale: (W-H-W-W-H-W-W) / 自然小调音阶
- The harmonic minor scale / 和声小调音阶
- The chromatic scale (all 12 notes) / 半音阶（全部12个音）
- Scale degrees and their names (tonic, supertonic, mediant, subdominant, dominant, submediant, leading tone) / 音阶级数与名称
- The 7 church modes: Ionian, Dorian, Phrygian, Lydian, Mixolydian, Aeolian, Locrian / 七种教会调式
- Parallel modes (same tonic, different patterns) / 平行调式（相同主音，不同模式）

**pytheory Features to Use:**
- `pytheory.Scale(tonic="C4")` — create a scale container
- `Scale.scales` — list available scale types
- `.get("major")` / `.get("minor")` / `.get("harmonic minor")` — get specific scales
- `.get("ionian")` through `.get("locrian")` — get all 7 modes
- Scale `.tones` — display the notes in the scale
- Scale `.note_names` — display note names
- Scale `.degree(n)` — get the nth degree tone
- Scale `.degree_name(n)` — get degree names (tonic, supertonic, etc.)
- Scale `.parallel_modes()` — show all parallel modes from same tonic
- Scale `.fitness()` — fitness score for a set of notes against the scale

**Interactive Elements:**
- **Scale builder**: User selects a tonic note and scale type → shows all notes, highlights whole/half steps on a piano visual
- **Mode comparison table**: Side-by-side display of all 7 modes with their tones and interval patterns
- **Degree explorer**: Click on each degree of a scale → hear the note, see its name and number
- **Audio playback**: Play each scale ascending and descending with `pytheory.play()`
- **Pattern visualizer**: Show W-W-H-W-W-W-H pattern as blocks on a timeline

---

### 2.2 Demonstration Page — 演示

**Key Topics / 演示主题:**
- Hearing the difference between major and minor scales / 听辨大调与小调的区别
- Exploring modes: how changing one note creates a completely different mood / 探索调式：改变一个音如何创造完全不同的氛围
- The chromatic scale: all 12 semitones / 半音阶：全部12个半音
- Comparing parallel modes (all starting on C4) / 比较平行调式（都从C4开始）
- Scale fitness: how well do a set of notes fit a scale? / 音阶适合度：一组音符与音阶的匹配程度

**pytheory Features to Use:**
- `Scale.get("major").tones` vs `Scale.get("minor").tones` — side by side comparison
- All 7 modes via `Scale.get(mode)` — play each one
- `Scale.parallel_modes()` — show all modes from same tonic
- `Scale.fitness()` — score how well random note sets fit a scale
- `pytheory.play()` — play scales in sequence
- `pytheory.Synth` presets — demonstrate scales with different instrument sounds

**Interactive Elements:**
- **Mode carousel**: Cycle through all 7 modes, hear each one, see the notes change
- **Scale fitness game**: Given a melody of notes, predict which scale it belongs to — verify with `.fitness()`
- **Parallel mode explorer**: Fix tonic to C, toggle between modes, see/hear the difference
- **Transpose tool**: Change the tonic of a scale (e.g., C major → G major) and hear how the pattern shifts
- **Scale recognition ear training**: Play a scale, user guesses major/minor/mode

---

### 2.3 Quiz Page — 提问

**Example Quiz Questions:**

1. **Multiple Choice / 选择题:**
   "Which notes are in the C major scale?"
   - A) C, D, E, F, G, A, B ✓
   - B) C, D, Eb, F, G, Ab, Bb
   - C) C, D, E, F#, G, A, B
   - D) C, Db, Eb, F, Gb, Ab, Bb
   *Uses: `pytheory.Scale(tonic="C4").get("major").tones`*

2. **Fill-in-the-blank / 填空题:**
   "The 5th degree of the C major scale is _____, and its degree name is _____."
   Answers: G4, dominant
   *Uses: `Scale.get("major").degree(5)` and `.degree_name(5)`*

3. **True/False / 判断题:**
   "The Dorian mode has a flat 3rd and flat 7th compared to the major (Ionian) scale."
   Answer: True
   *Uses: Compare `Scale.get("ionian").tones` vs `Scale.get("dorian").tones`*

4. **Matching / 匹配题:**
   "Match each mode to its characteristic interval from Ionian: Dorian→♭3♭7, Phrygian→♭2♭3♭6♭7, Lydian→#4, Mixolydian→♭7, Aeolian→♭3♭6♭7, Locrian→♭2♭3♭5♭6♭7"
   *Uses: All 7 modes via `Scale.get(mode).tones`*

5. **Multiple Choice / 选择题:**
   "What type of scale has the pattern W-H-W-W-H-W-W (whole-half pattern)?"
   - A) Major
   - B) Natural minor ✓
   - C) Harmonic minor
   - D) Chromatic
   *Uses: Compare `Scale.get("minor").tones` and its interval pattern*

---

## Group 3: Intervals & Chords — 音程与和弦 (Intermediate)

### 3.1 Introduction Page — 介绍

**Key Topics / 核心主题:**
- What is an interval? Semitones and interval names / 什么是音程？半音与音程名称
- Perfect, major, minor, augmented, diminished intervals / 完全、大、小、增、减音程
- Consonance vs dissonance / 协和与不协和
- What is a chord? Building chords from intervals / 什么是和弦？用音程构建和弦
- Triads: major, minor, diminished, augmented / 三和弦：大、小、减、增
- Seventh chords: maj7, m7, dom7, dim7, m7♭5 / 七和弦
- Chord inversions (root, 1st, 2nd, 3rd) / 和弦转位
- Voicings: close, open, drop2, drop3 / 排列法：密集、开放、drop2、drop3
- Chord symbols and figured bass notation / 和弦标记与数字低音标记
- Chord identification and quality / 和弦识别与性质

**pytheory Features to Use:**
- `pytheory.Interval()` — interval constants (UNISON through OCTAVE)
- `Interval.UNISON`, `.MINOR_SECOND`, `.MAJOR_SECOND`, `.MINOR_THIRD`, `.MAJOR_THIRD`, `.PERFECT_FOURTH`, `.TRITONE`, `.PERFECT_FIFTH`, `.MINOR_SIXTH`, `.MAJOR_SIXTH`, `.MINOR_SEVENTH`, `.MAJOR_SEVENTH`, `.OCTAVE`
- `pytheory.Chord.from_symbol("Cmaj")` — create chords from symbols
- Chord `.tones` — display chord tones
- Chord `.intervals` — semitone intervals between chord tones
- Chord `.quality` — chord quality (major, minor, etc.)
- Chord `.symbol` — chord symbol
- Chord `.figured_bass` — figured bass number
- Chord `.inversion(n)` — get nth inversion
- Chord `.close_voicing()` / `.open_voicing()` / `.drop2()` / `.drop3()` — voicing variants
- Chord `.extensions()` — extension tones (9th, 11th, 13th)
- Chord `.tension` — tension analysis
- Chord `.forte_number` — Forte number (set theory)
- Chord `.normal_form` / `.prime_form` — set theory forms
- `Chord.identify()` / `Chord.from_tones()` — identify chords from notes
- `Chord.fingering()` — get fretboard fingering

**Interactive Elements:**
- **Interval calculator**: Select two notes → shows interval name, semitones, consonance
- **Chord builder**: Select root + chord type → shows all tones, intervals, symbol
- **Inversion explorer**: Toggle through inversions of a chord, see tone order change
- **Voicing comparator**: See/hear close, open, drop2, drop3 voicings of the same chord
- **Chord identifier**: User inputs notes → system identifies the chord
- **Piano/guitar chord diagrams**: Visual chord shapes on piano keyboard and guitar fretboard

---

### 3.2 Demonstration Page — 演示

**Key Topics / 演示主题:**
- Hearing intervals: from unison to octave / 听辨音程：从同度到八度
- Consonance spectrum: perfect consonance → dissonance / 协和度谱：完全协和→不协和
- Building and hearing triads in all qualities / 构建并听辨所有类型的三和弦
- Hearing the difference between chord types / 听辨不同和弦类型的区别
- Inversions: same chord, different bass notes / 转位：相同和弦，不同低音
- Voicings: how the same chord sounds different in different arrangements / 排列法

**pytheory Features to Use:**
- `pytheory.play()` — play intervals and chords
- All interval constants — demonstrate each interval by playing two notes
- `Chord.from_symbol()` for all triad and seventh chord types — play each
- `Chord.inversion(0)` through `Chord.inversion(3)` — play each inversion
- `Chord.close_voicing()` / `.open_voicing()` / `.drop2()` / `.drop3()` — play each voicing
- `Chord.fingering()` — display on fretboard
- `pytheory.Fretboard.guitar().chord()` — guitar chord diagram
- `Chord.tension` — display tension analysis
- `Chord.dissonance` — display dissonance value
- `Chord.identify()` — identify mystery chords

**Interactive Elements:**
- **Interval ear training**: Play two notes, user guesses the interval name
- **Chord type ear training**: Play a chord, user guesses major/minor/diminished/augmented/7th
- **Inversion carousel**: Cycle through inversions, hear the bass note change
- **Voicing A/B comparison**: Play two voicings of the same chord back to back
- **Mystery chord game**: System plays a chord, user identifies it via `Chord.identify()`
- **Tension meter**: Visual gauge showing tension score as chords are played

---

### 3.3 Quiz Page — 提问

**Example Quiz Questions:**

1. **Multiple Choice / 选择题:**
   "How many semitones are in a perfect fifth?"
   - A) 5
   - B) 6
   - C) 7 ✓
   - D) 8
   *Uses: `pytheory.Interval().PERFECT_FIFTH` (= 7)*

2. **Fill-in-the-blank / 填空题:**
   "A C major triad consists of the notes _____, _____, and _____."
   Answers: C, E, G
   *Uses: `pytheory.Chord.from_symbol("Cmaj").tones`*

3. **Multiple Choice / 选择题:**
   "What type of seventh chord has the intervals [4, 3, 4] (major third, minor third, major third)?"
   - A) Dominant 7th
   - B) Minor 7th
   - C) Major 7th ✓
   - D) Diminished 7th
   *Uses: `pytheory.Chord.from_symbol("Cmaj7").intervals`*

4. **True/False / 判断题:**
   "The tritone interval (6 semitones) is considered the most dissonant interval in Western music."
   Answer: True
   *Uses: `pytheory.Interval().TRITONE` (= 6)*

5. **Matching / 匹配题:**
   "Match each chord type to its quality: Cmaj→major, Cm→minor, Cdim→diminished, Caug→augmented, C7→dominant 7th, Cmaj7→major 7th"
   *Uses: `Chord.from_symbol(sym).quality` for each*

---

## Group 4: Keys & Progressions — 调性与进行 (Upper Intermediate)

### 4.1 Introduction Page — 介绍

**Key Topics / 核心主题:**
- What is a key? Major and minor keys / 什么是调？大调与小调
- Key signatures: sharps and flats / 调号：升号与降号
- Diatonic chords in a key (I ii iii IV V vi vii°) / 调内和弦
- Roman numeral analysis / 罗马数字分析
- Nashville number system / 纳什维尔数字系统
- Common chord progressions (I-IV-V-I, I-V-vi-IV, ii-V-I, 12-bar blues, etc.) / 常见和弦进行
- Secondary dominants / 副属和弦
- Borrowed chords (modal interchange) / 借用和弦
- Relative and parallel keys / 关系调与同主音调
- Modulation: pivot chords and modulation paths / 转调：共同和弦与转调路径
- Chord suggestions: what chords naturally follow? / 和弦建议：哪些和弦自然跟随？

**pytheory Features to Use:**
- `pytheory.Key("C", "major")` — create a key
- `Key.signature` — show key signature (sharps, flats, accidentals)
- `Key.note_names` — notes in the key
- `Key.chords` — diatonic triads
- `Key.seventh_chords` — diatonic seventh chords
- `Key.nashville()` — Nashville number system
- `Key.common_progressions()` — built-in progression library
- `Key.secondary_dominant(degree)` — secondary dominants for each degree
- `Key.borrowed_chords` — borrowed chords from parallel key
- `Key.relative` / `Key.parallel` — related keys
- `Key.pivot_chords(target_key)` — pivot chords for modulation
- `Key.modulation_path(target_key)` — path to modulate between keys
- `Key.detect(tones)` — detect key from a set of notes
- `Key.suggest_next(chord)` — suggest next chord
- `Key.random_progression()` — generate random progression
- `Key.progression(pattern)` — play a Roman numeral progression
- `Key.triad(degree)` / `Key.seventh(degree)` — chord at specific degree
- `pytheory.PROGRESSIONS` — named progression patterns
- `pytheory.analyze_progression()` — analyze a chord progression
- `pytheory.play_progression()` — play a progression

**Interactive Elements:**
- **Key explorer**: Select any major/minor key → see signature, diatonic chords, seventh chords
- **Progression player**: Select a common progression → hear it in any key with different synth presets
- **Roman numeral builder**: User drags Roman numerals to build a progression → hear the result
- **Secondary dominant finder**: Show which chords can have secondary dominants, play them
- **Modulation path visualizer**: Select source and target key → see/hear the modulation path
- **Borrowed chord explorer**: Toggle between major and parallel minor → see what chords are borrowed
- **Chord suggestion engine**: Given a current chord, show what chords commonly follow (with `.suggest_next()`)

---

### 4.2 Demonstration Page — 演示

**Key Topics / 演示主题:**
- The sound of different keys / 不同调的听感
- Diatonic chord progressions in action / 调内和弦进行实例
- Famous progressions: I-V-vi-IV (pop), ii-V-I (jazz), 12-bar blues / 著名和弦进行
- Secondary dominants adding color to progressions / 副属和弦为进行增添色彩
- Borrowed chords: major key borrowing from minor / 借用和弦
- Modulation in real music: how keys change / 转调实例
- Chord suggestion: AI-assisted songwriting / 和弦建议：AI辅助作曲

**pytheory Features to Use:**
- `Key.common_progressions()` — play all named progressions
- `Key.secondary_dominant(degree)` — demonstrate secondary dominants
- `Key.borrowed_chords` — demonstrate borrowed chords
- `Key.modulation_path(target)` — demonstrate modulation
- `Key.suggest_next(chord)` — show chord suggestions
- `Key.random_progression()` — generate and play random progressions
- `Key.detect()` — identify key from melody
- `pytheory.play_progression()` — play progressions with audio
- `pytheory.Synth` presets — different instrument sounds for progressions
- `Chord.voice_leading()` — demonstrate smooth voice leading between chords

**Interactive Elements:**
- **Progression jukebox**: Browse and play all common progressions in any key
- **Secondary dominant insert**: Start with a diatonic progression, insert secondary dominants, hear the added color
- **Borrowed chord toggle**: Start in C major, toggle chords to their borrowed minor equivalents
- **Modulation demo**: Play in C major → modulate to G major → hear the pivot chords in action
- **AI songwriting assistant**: Type a starting chord, get suggestions, click to add and hear
- **Voice leading visualizer**: Show how each voice moves between chords in a progression
- **Key detection game**: Play a set of notes/chords, user guesses the key → verify with `Key.detect()`

---

### 4.3 Quiz Page — 提问

**Example Quiz Questions:**

1. **Multiple Choice / 选择题:**
   "What are the diatonic chords in the key of C major?"
   - A) C, Dm, Em, F, G, Am, Bdim ✓
   - B) C, D, E, F, G, A, B
   - C) Cm, Dm, Eb, Fm, Gm, Ab, Bb
   - D) C, Dm, Em, F, G7, Am, Bm7b5
   *Uses: `pytheory.Key("C", "major").chords`*

2. **Fill-in-the-blank / 填空题:**
   "The most common chord progression in pop music is I-V-vi-IV, which in C major is: _____ → _____ → _____ → _____."
   Answers: C major, G major, A minor, F major
   *Uses: `pytheory.Key("C", "major").common_progressions()["I-V-vi-IV"]`*

3. **Multiple Choice / 选择题:**
   "What is the secondary dominant of the ii chord (Dm) in C major?"
   - A) D major
   - B) A7 ✓
   - C) E7
   - D) G7
   *Uses: `pytheory.Key("C", "major").secondary_dominant(2)`*

4. **True/False / 判断题:**
   "The relative minor of C major is A minor."
   Answer: True
   *Uses: `pytheory.Key("C", "major").relative`*

5. **Multiple Choice / 选择题:**
   "In a ii-V-I progression in C major, the ii chord is:"
   - A) C major
   - B) D minor ✓
   - C) E minor
   - D) G7
   *Uses: `pytheory.Key("C", "major").chords` — the 2nd diatonic chord*

---

## Group 5: Composition & Rhythm — 作曲与节奏 (Advanced)

### 5.1 Introduction Page — 介绍

**Key Topics / 核心主题:**
- Rhythm fundamentals: beats, tempo, time signatures / 节奏基础：拍子、速度、拍号
- Note durations: whole, half, quarter, eighth, sixteenth / 音符时值：全音符、二分、四分、八分、十六分
- Dotted notes and triplets / 附点音符与三连音
- Rests and silence in music / 休止符与音乐中的沉默
- Time signatures: 4/4, 3/4, 6/8, and others / 拍号
- Drum patterns and percussion / 鼓点模式与打击乐
- Building a musical score: parts, sections, measures / 构建乐谱：声部、乐段、小节
- Instruments: fretboard instruments and sound presets / 乐器：指板乐器与音色预设
- Synthesis: waveforms and envelopes / 合成：波形与包络
- Export: MIDI and audio file generation / 导出：MIDI与音频文件

**pytheory Features to Use:**
- `pytheory.Duration` — WHOLE, HALF, QUARTER, EIGHTH, SIXTEENTH, DOTTED_HALF, DOTTED_QUARTER, TRIPLET_QUARTER
- `pytheory.TimeSignature("4/4")` — create time signatures
- `TimeSignature.beats_per_measure` — beats per measure
- `pytheory.RhythmNote` — note with `.beats`, `.articulation`, `.velocity`, `.bend`
- `pytheory.Rest` — rest/hold
- `pytheory.Score` — build a full musical score
  - `.set_tempo()` — set tempo
  - `.part()` — create parts
  - `.section()` — create sections
  - `.add_pattern()` — add drum patterns
  - `.add()` — add notes
  - `.repeat()` — repeat sections
  - `.fill()` — add fills
  - `.drums()` — add drum track
  - `.to_abc()` / `.to_lilypond()` / `.to_musicxml()` / `.to_tab()` — export formats
  - `.save_midi()` — export MIDI
  - `.list_instruments()` — available instruments
- `pytheory.Part` — musical part
  - `.add()` — add notes
  - `.arpeggio()` — arpeggiate
  - `.strum()` — strum pattern
  - `.crescendo()` / `.decrescendo()` — dynamics
  - `.roll()` / `.flam()` / `.diddle()` — techniques
  - `.dynamics()` — set dynamics
- `pytheory.Pattern` — drum patterns
  - `.list_presets()` — 60+ drum presets
  - `.preset()` — load a preset
  - `.list_fills()` — available fills
  - `.fill()` — add fill
  - `.to_score()` — convert to score
- `pytheory.DrumSound` — 70+ drum sounds (KICK, SNARE, CLOSED_HAT, CRASH, etc.)
- `pytheory.Fretboard` — instrument fretboards
  - `.guitar()` / `.bass()` / `.ukulele()` / `.violin()` / `.cello()` / `.mandolin()` / `.banjo()` etc.
  - `.chord()` — chord diagrams
  - `.scale_diagram()` — scale diagrams
  - `.tab()` — tablature
  - `.chart()` — fretboard chart
  - `.capo()` — capo transposition
- `pytheory.Synth` — 55+ synthesis presets (PIANO, SINE, SAW, SQUARE, etc.)
- `pytheory.Envelope` — ADSR envelopes (BELL, BOWED, MALLET, ORGAN, PAD, PIANO, PLUCK, STACCATO, STRINGS)
- `pytheory.play()` / `pytheory.play_pattern()` / `pytheory.play_progression()` / `pytheory.play_score()` — audio playback
- `pytheory.save()` / `pytheory.save_midi()` — file export
- `pytheory.render_score()` — render score to audio
- `pytheory.INSTRUMENTS` — 83 instrument sound presets

**Interactive Elements:**
- **Time signature selector**: Choose 4/4, 3/4, 6/8 → see beat grid, hear click track
- **Rhythm builder**: Drag and drop note durations onto a timeline → hear the rhythm
- **Drum pattern browser**: Browse 60+ presets, play each, customize with fills
- **Score editor**: Build a multi-part score with melody, chords, and drums
- **Fretboard explorer**: Select an instrument → see chord/scale diagrams, play notes
- **Synth lab**: Mix waveforms and envelopes to create custom sounds
- **Export tool**: Save compositions as MIDI or audio files

---

### 5.2 Demonstration Page — 演示

**Key Topics / 演示主题:**
- Time signatures: feeling 4/4 vs 3/4 vs 6/8 / 拍号体验
- Drum patterns: from basic rock to complex world rhythms / 鼓点模式
- Building a complete song from scratch / 从零开始构建完整歌曲
- Instrument sounds: comparing 83 presets / 乐器音色比较
- Fretboard visualization: chords and scales on guitar, bass, ukulele / 指板可视化
- Synthesis: creating sounds from waveforms / 合成：从波形创造声音
- Exporting music: MIDI and audio / 导出音乐

**pytheory Features to Use:**
- `pytheory.Score` — full score construction demo
- `pytheory.Part` — multi-part arrangement
- `pytheory.Pattern` with `.list_presets()` and `.preset()` — drum pattern demos
- `pytheory.DrumSound` — individual drum sounds
- `pytheory.Fretboard.guitar()` / `.bass()` / `.ukulele()` etc. — instrument fretboards
- `pytheory.Synth` — all synth presets for comparison
- `pytheory.Envelope` — envelope shaping
- `pytheory.INSTRUMENTS` — instrument presets
- `pytheory.play_score()` — play complete scores
- `pytheory.save_midi()` — export demo
- `pytheory.render_score()` — render to audio
- `Chord.fingering()` — chord fingerings on instruments
- `Scale.get()` with `Fretboard.scale_diagram()` — scale on fretboard

**Interactive Elements:**
- **Song builder workshop**: Step-by-step guided song construction (drums → bass → chords → melody)
- **Drum pattern jam**: Mix and match drum presets with fills in real-time
- **Instrument showcase**: Play the same melody on all available instruments
- **Fretboard game**: Given a chord name, find it on the guitar fretboard
- **Synth playground**: Adjust waveform, envelope, and effects to design custom sounds
- **Full composition demo**: Watch/hear a complete piece being built measure by measure
- **Export walkthrough**: Export a composition to MIDI and audio, download the file

---

### 5.3 Quiz Page — 提问

**Example Quiz Questions:**

1. **Multiple Choice / 选择题:**
   "In 4/4 time, how many beats does a dotted half note receive?"
   - A) 2 beats
   - B) 3 beats ✓
   - C) 4 beats
   - D) 1.5 beats
   *Uses: `pytheory.Duration.DOTTED_HALF` — dotted half = 3 quarter beats*

2. **Fill-in-the-blank / 填空题:**
   "A 12-bar blues in C major follows the pattern: 4 bars of _____, 2 bars of _____, 2 bars of _____, then _____ / _____ / _____."
   Answers: I (C), IV (F), I (C), V (G), IV (F), I (C)
   *Uses: `pytheory.Key("C", "major").common_progressions()["12-bar blues"]`*

3. **Multiple Choice / 选择题:**
   "Which time signature has 3 beats per measure?"
   - A) 4/4
   - B) 6/8
   - C) 3/4 ✓
   - D) 2/4
   *Uses: `pytheory.TimeSignature("3/4").beats_per_measure`*

4. **True/False / 判断题:**
   "A drum pattern preset can be converted to a musical score using `.to_score()`."
   Answer: True
   *Uses: `pytheory.Pattern.preset("rock_basic").to_score()`*

5. **Multiple Choice / 选择题:**
   "Which synthesis preset would you use to create a warm pad sound?"
   - A) PIANO
   - B) SAW
   - C) SINE
   - D) STRINGS ✓ (or PAD)
   *Uses: `pytheory.Synth.STRINGS` / `pytheory.Envelope.PAD`*

---

## Curriculum Progression Summary

| Group | Level | Theme | Key pytheory Modules |
|-------|-------|-------|---------------------|
| 1 | Beginner | Foundations of Sound / 声音基础 | Tone, TET, SYSTEMS, play, Synth, INSTRUMENTS |
| 2 | Elementary | Scales & Modes / 音阶与调式 | Scale, TonedScale, scales, play |
| 3 | Intermediate | Intervals & Chords / 音程与和弦 | Interval, Chord, Fretboard, play |
| 4 | Upper Intermediate | Keys & Progressions / 调性与进行 | Key, PROGRESSIONS, analyze_progression, play_progression |
| 5 | Advanced | Composition & Rhythm / 作曲与节奏 | Score, Part, Pattern, DrumSound, Duration, TimeSignature, Fretboard, Synth, Envelope, save_midi, render_score |

## Technical Notes

### Bilingual UI Strategy
- All page titles, headings, and navigation: bilingual (Chinese primary, English secondary)
- Theory explanations: Chinese with English terms in parentheses
- Quiz questions: Chinese text with English music terminology
- Interactive element labels: bilingual tooltips

### pytheory API Patterns Discovered
- **Scale creation**: `pytheory.Scale(tonic="C4")` creates a TonedScale; then `.get("major")` returns a Scale instance
- **Chord creation**: `pytheory.Chord.from_symbol("Cmaj7")` is the primary method; `.from_tones()` and `.identify()` for reverse lookup
- **Key creation**: `pytheory.Key("C", "major")` — all analysis methods are instance methods
- **Progression playback**: `pytheory.play_progression()` and `Key.common_progressions()` for built-in progressions
- **Fretboard**: `pytheory.Fretboard.guitar()` returns a fretboard; `.chord()` and `.scale_diagram()` for visualizations
- **Audio**: `pytheory.play()` for single tones, `pytheory.play_score()` for full scores, `pytheory.save_midi()` for export
