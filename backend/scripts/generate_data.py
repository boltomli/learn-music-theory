"""
Generate pre-computed music theory data using pytheory.

Outputs 5 JSON files to frontend/src/data/:
  - notes.json: 96 notes across 8 octaves (0-7) with frequency, MIDI, solfege, enharmonic
  - scales.json: All scale types for all 12 tonics with notes, degrees, patterns
  - chords.json: Common chord types for all 12 roots with tones, intervals, symbols, quality
  - keys.json: All 24 major/minor keys with signatures, diatonic chords, common progressions
  - intervals.json: All 13 intervals (unison through octave) with consonance data
"""

import json
import os
import sys
from datetime import datetime, timezone

import pytheory


# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------

# 12 chromatic note names (sharp notation)
CHROMATIC_SHARP = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]

# 12 tonic names used for scales/keys (includes flats for proper scale rendering)
TONICS = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"]

# Octaves to generate notes for
OCTAVES = list(range(0, 8))  # 0 through 7

# Scale types available in pytheory
SCALE_TYPES = [
    "major",
    "minor",
    "harmonic minor",
    "ionian",
    "dorian",
    "phrygian",
    "lydian",
    "mixolydian",
    "aeolian",
    "locrian",
]

# Chord type suffixes and their quality names
CHORD_TYPES = {
    "": "major",
    "m": "minor",
    "dim": "diminished",
    "aug": "augmented",
    "maj7": "major 7th",
    "m7": "minor 7th",
    "7": "dominant 7th",
    "dim7": "diminished 7th",
    "m7b5": "half-diminished 7th",
}

# Standard scale degree names (1-indexed)
DEGREE_NAMES = {
    1: "Tonic",
    2: "Supertonic",
    3: "Mediant",
    4: "Subdominant",
    5: "Dominant",
    6: "Submediant",
    7: "Leading Tone",
}

# Interval data: semitones -> (name, shortName, quality, consonance)
INTERVAL_DATA = {
    0: ("Unison", "P1", "perfect", "perfect"),
    1: ("Minor Second", "m2", "minor", "dissonant"),
    2: ("Major Second", "M2", "major", "dissonant"),
    3: ("Minor Third", "m3", "minor", "imperfect"),
    4: ("Major Third", "M3", "major", "imperfect"),
    5: ("Perfect Fourth", "P4", "perfect", "perfect"),
    6: ("Tritone", "TT", "augmented/diminished", "dissonant"),
    7: ("Perfect Fifth", "P5", "perfect", "perfect"),
    8: ("Minor Sixth", "m6", "minor", "imperfect"),
    9: ("Major Sixth", "M6", "major", "imperfect"),
    10: ("Minor Seventh", "m7", "minor", "dissonant"),
    11: ("Major Seventh", "M7", "major", "dissonant"),
    12: ("Octave", "P8", "perfect", "perfect"),
}

# Consonance rank (lower = more consonant)
CONSONANCE_RANK = {
    "perfect": 1,
    "imperfect": 2,
    "dissonant": 3,
}

# Roman numeral mapping for diatonic chords in major keys
# (degree index -> roman numeral for major/minor/diminished)
ROMAN_NUMERALS_MAJOR = {
    0: ("I", "major"),
    1: ("ii", "minor"),
    2: ("iii", "minor"),
    3: ("IV", "major"),
    4: ("V", "major"),
    5: ("vi", "minor"),
    6: ("vii\u00b0", "diminished"),
}

ROMAN_NUMERALS_MINOR = {
    0: ("i", "minor"),
    1: ("ii\u00b0", "diminished"),
    2: ("III", "major"),
    3: ("iv", "minor"),
    4: ("v", "minor"),
    5: ("VI", "major"),
    6: ("VII", "major"),
}

# Common progressions (roman numeral sequences)
COMMON_PROGRESSIONS = {
    "I-IV-V-I": "The most fundamental progression in Western music",
    "I-V-vi-IV": "The 'pop' progression used in countless hits",
    "I-vi-IV-V": "The '50s progression (doo-wop)",
    "ii-V-I": "The most common jazz progression",
    "12-bar blues": "The foundation of blues and rock music",
    "I-IV-vi-V": "A common pop/rock variant",
    "vi-IV-I-V": "The 'sensitive' pop progression",
    "I-vi-ii-V": "Circle of fifths pop progression",
    "Pachelbel": "Canon in D progression",
}


# ---------------------------------------------------------------------------
# Helper functions
# ---------------------------------------------------------------------------

def tone_to_dict(tone):
    """Convert a pytheory Tone to a dictionary."""
    name = str(tone)
    # Extract note name and octave from the string representation
    # Format is like "C4", "C#4", "Eb4"
    octave_str = ""
    note_name = ""
    for i, ch in enumerate(name):
        if ch.isdigit() or (ch == '-' and i > 0):
            note_name = name[:i]
            octave_str = name[i:]
            break
    if not note_name:
        note_name = name
        octave_str = "4"

    try:
        octave = int(octave_str)
    except ValueError:
        octave = 4

    # Determine if sharp, flat, or natural
    is_sharp = "#" in note_name
    is_flat = "b" in note_name
    is_natural = not is_sharp and not is_flat

    return {
        "name": note_name,
        "octave": octave,
        "fullName": f"{note_name}{octave}",
        "frequency": round(tone.frequency, 4),
        "midi": tone.midi,
        "solfege": tone.solfege,
        "enharmonic": tone.enharmonic,
        "isSharp": is_sharp,
        "isFlat": is_flat,
        "isNatural": is_natural,
    }


def compute_pattern(note_names, octave=4):
    """Compute semitone pattern between consecutive scale notes.

    Includes the wrap-around interval from the last note back to the root
    (one octave up), producing len(note_names) intervals for len(note_names) notes.
    For example, C major [C,D,E,F,G,A,B] produces [2,2,1,2,2,2,1].
    """
    midi_values = []
    for name in note_names:
        try:
            tone = pytheory.Tone(f"{name}{octave}")
            midi_values.append(tone.midi)
        except Exception:
            return []
    pattern = []
    n = len(midi_values)
    for i in range(n):
        diff = midi_values[(i + 1) % n] - midi_values[i]
        if diff <= 0:
            diff += 12
        pattern.append(diff)
    return pattern


def compute_semitones_from_root(note_names, octave=4):
    """Compute semitone offsets from the root note."""
    if not note_names:
        return []
    try:
        root_midi = pytheory.Tone(f"{note_names[0]}{octave}").midi
    except Exception:
        return []
    result = []
    for name in note_names:
        try:
            tone = pytheory.Tone(f"{name}{octave}")
            semitones = tone.midi - root_midi
            if semitones < 0:
                semitones += 12
            result.append(semitones)
        except Exception:
            result.append(0)
    return result


def chord_display_name(root, quality):
    """Generate a display name for a chord."""
    quality_display = {
        "major": "Major",
        "minor": "Minor",
        "diminished": "Diminished",
        "augmented": "Augmented",
        "major 7th": "Major 7th",
        "minor 7th": "Minor 7th",
        "dominant 7th": "Dominant 7th",
        "diminished 7th": "Diminished 7th",
        "half-diminished 7th": "Half-Diminished 7th",
    }
    return f"{root} {quality_display.get(quality, quality)}"


def scale_display_name(tonic, scale_type):
    """Generate a display name for a scale."""
    type_display = {
        "major": "Major",
        "minor": "Natural Minor",
        "harmonic minor": "Harmonic Minor",
        "ionian": "Ionian",
        "dorian": "Dorian",
        "phrygian": "Phrygian",
        "lydian": "Lydian",
        "mixolydian": "Mixolydian",
        "aeolian": "Aeolian",
        "locrian": "Locrian",
    }
    return f"{tonic} {type_display.get(scale_type, scale_type.title())}"


# ---------------------------------------------------------------------------
# Data generators
# ---------------------------------------------------------------------------

def generate_notes():
    """Generate note data for all 12 chromatic notes across 8 octaves."""
    notes = []
    for octave in OCTAVES:
        for note_name in CHROMATIC_SHARP:
            full_name = f"{note_name}{octave}"
            try:
                tone = pytheory.Tone(full_name)
                note_data = tone_to_dict(tone)
                notes.append(note_data)
            except Exception as e:
                print(f"  Warning: Could not create tone {full_name}: {e}")

    print(f"  Generated {len(notes)} notes")
    return notes


def generate_scales():
    """Generate scale data for all scale types across all 12 tonics."""
    scales = []
    for tonic in TONICS:
        tonic_with_octave = f"{tonic}4"
        try:
            ts = pytheory.TonedScale(tonic=tonic_with_octave)
        except Exception as e:
            print(f"  Warning: Could not create TonedScale for {tonic}: {e}")
            continue

        available = ts.scales
        for scale_type in SCALE_TYPES:
            if scale_type not in available:
                continue
            try:
                scale = ts.get(scale_type)
                note_names = scale.note_names
                # Remove the octave note (last note repeats the first)
                if len(note_names) > 1 and note_names[0] == note_names[-1]:
                    note_names_no_octave = note_names[:-1]
                else:
                    note_names_no_octave = note_names

                # Compute pattern from MIDI values
                pattern = compute_pattern(note_names_no_octave)

                # Build notes with octave for playback
                notes_with_octave = [f"{n}4" for n in note_names_no_octave]

                # Build degree information
                degrees = []
                for i, name in enumerate(note_names_no_octave):
                    degree_num = i + 1
                    degrees.append({
                        "degree": degree_num,
                        "name": DEGREE_NAMES.get(degree_num, f"Degree {degree_num}"),
                        "note": name,
                    })

                scale_data = {
                    "tonic": tonic,
                    "type": scale_type,
                    "displayName": scale_display_name(tonic, scale_type),
                    "notes": note_names_no_octave,
                    "notesWithOctave": notes_with_octave,
                    "pattern": pattern,
                    "degrees": degrees,
                }
                scales.append(scale_data)
            except Exception as e:
                print(f"  Warning: Could not generate {tonic} {scale_type}: {e}")

    print(f"  Generated {len(scales)} scales")
    return scales


def generate_chords():
    """Generate chord data for all chord types across all 12 roots."""
    chords = []
    for root in TONICS:
        for suffix, quality in CHORD_TYPES.items():
            symbol = f"{root}{suffix}" if suffix else root
            try:
                chord = pytheory.Chord.from_symbol(symbol)
                tone_names = [str(t) for t in chord.tones]

                # Extract note names without octave
                notes = []
                notes_with_octave = []
                for tn in tone_names:
                    # Parse "C4", "D#4", etc.
                    note_name = ""
                    for i, ch in enumerate(tn):
                        if ch.isdigit() or (ch == '-' and i > 0):
                            note_name = tn[:i]
                            break
                    if not note_name:
                        note_name = tn
                    notes.append(note_name)
                    notes_with_octave.append(f"{note_name}4")

                # Compute semitone offsets from root
                semitones_from_root = compute_semitones_from_root(notes)

                chord_data = {
                    "root": root,
                    "type": quality,
                    "displayName": chord_display_name(root, quality),
                    "symbol": chord.symbol,
                    "quality": chord.quality,
                    "notes": notes,
                    "notesWithOctave": notes_with_octave,
                    "intervals": chord.intervals,
                    "semitonesFromRoot": semitones_from_root,
                }
                chords.append(chord_data)
            except Exception as e:
                print(f"  Warning: Could not generate chord {symbol}: {e}")

    print(f"  Generated {len(chords)} chords")
    return chords


def generate_keys():
    """Generate key data for all 24 major and minor keys."""
    keys = []
    modes = [("major", "Major"), ("minor", "Minor")]

    for tonic in TONICS:
        for mode, mode_display in modes:
            try:
                key = pytheory.Key(tonic, mode)

                # Get diatonic chords with roman numerals
                roman_map = ROMAN_NUMERALS_MAJOR if mode == "major" else ROMAN_NUMERALS_MINOR
                diatonic_chords = []
                for i, chord_str in enumerate(key.chords):
                    roman, quality = roman_map.get(i, (f"degree{i+1}", "unknown"))
                    # Parse chord name from the string "C major", "D minor", etc.
                    parts = chord_str.split(" ", 1)
                    chord_root = parts[0] if parts else chord_str
                    chord_quality = parts[1] if len(parts) > 1 else quality
                    diatonic_chords.append({
                        "degree": roman,
                        "chord": chord_root,
                        "quality": chord_quality,
                        "fullName": chord_str,
                    })

                # Get seventh chords
                seventh_chords = []
                for i, chord_str in enumerate(key.seventh_chords):
                    roman, quality = roman_map.get(i, (f"degree{i+1}", "unknown"))
                    parts = chord_str.split(" ", 1)
                    chord_root = parts[0] if parts else chord_str
                    seventh_chords.append({
                        "degree": roman,
                        "chord": chord_root,
                        "quality": parts[1] if len(parts) > 1 else quality,
                        "fullName": chord_str,
                    })

                # Get common progressions with note names
                progressions = {}
                try:
                    raw_progs = key.common_progressions()
                    for prog_name, prog_chords in raw_progs.items():
                        if prog_name in COMMON_PROGRESSIONS:
                            prog_notes = []
                            for c in prog_chords:
                                # Extract root from chord string "C major" -> "C"
                                root = str(c).split(" ")[0]
                                prog_notes.append(root)
                            progressions[prog_name] = {
                                "chords": prog_notes,
                                "description": COMMON_PROGRESSIONS[prog_name],
                            }
                except Exception as e:
                    print(f"    Warning: Could not get progressions for {tonic} {mode}: {e}")

                key_data = {
                    "tonic": tonic,
                    "mode": mode,
                    "name": f"{tonic} {mode_display}",
                    "signature": key.signature,
                    "notes": key.note_names[:-1] if key.note_names[0] == key.note_names[-1] else key.note_names,
                    "diatonicChords": diatonic_chords,
                    "seventhChords": seventh_chords,
                    "relative": str(key.relative),
                    "parallel": str(key.parallel),
                    "commonProgressions": progressions,
                }
                keys.append(key_data)
            except Exception as e:
                print(f"  Warning: Could not generate key {tonic} {mode}: {e}")

    print(f"  Generated {len(keys)} keys")
    return keys


def generate_intervals():
    """Generate interval data for all 13 intervals (unison through octave)."""
    intervals = []
    I = pytheory.Interval()

    for semitones in range(0, 13):
        name, short_name, quality, consonance = INTERVAL_DATA[semitones]
        consonance_rank = CONSONANCE_RANK[consonance]

        # Generate an example: play C and the interval above C
        try:
            root = pytheory.Tone("C4")
            # Compute the target MIDI
            target_midi = root.midi + semitones
            target_tone = pytheory.Tone.from_midi(target_midi)
            example_note = str(target_tone)
        except Exception:
            example_note = f"C4 + {semitones} semitones"

        interval_data = {
            "semitones": semitones,
            "name": name,
            "shortName": short_name,
            "quality": quality,
            "consonance": consonance,
            "consonanceRank": consonance_rank,
            "example": f"C4 to {example_note}",
        }
        intervals.append(interval_data)

    print(f"  Generated {len(intervals)} intervals")
    return intervals


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main():
    """Generate all data files and write to frontend/src/data/."""
    timestamp = datetime.now(timezone.utc).isoformat()

    # Determine output directory
    script_dir = os.path.dirname(os.path.abspath(__file__))
    project_root = os.path.dirname(os.path.dirname(script_dir))
    output_dir = os.path.join(project_root, "frontend", "src", "data")

    # Ensure output directory exists
    os.makedirs(output_dir, exist_ok=True)

    print("Generating music theory data using pytheory...")
    print(f"Output directory: {output_dir}")
    print()

    # Generate all data
    generators = [
        ("notes.json", generate_notes),
        ("scales.json", generate_scales),
        ("chords.json", generate_chords),
        ("keys.json", generate_keys),
        ("intervals.json", generate_intervals),
    ]

    for filename, generator in generators:
        print(f"Generating {filename}...")
        try:
            data = generator()
            output = {
                "generated": timestamp,
                "count": len(data),
                "data": data,
            }
            filepath = os.path.join(output_dir, filename)
            with open(filepath, "w", encoding="utf-8") as f:
                json.dump(output, f, indent=2, ensure_ascii=False)
            print(f"  Written to {filepath}")
        except Exception as e:
            print(f"  ERROR generating {filename}: {e}")
            raise
        print()

    print("All data files generated successfully!")
    return 0


if __name__ == "__main__":
    sys.exit(main())
