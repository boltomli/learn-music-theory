"""Verify the generated JSON data files."""
import json
import sys

errors = []

# Verify all 5 JSON files are valid
files = ["notes.json", "scales.json", "chords.json", "keys.json", "intervals.json"]
for f in files:
    path = f"frontend/src/data/{f}"
    try:
        with open(path, "r", encoding="utf-8") as fh:
            data = json.load(fh)
        print(f"{f}: count={data['count']}, keys={list(data.keys())}")
    except Exception as e:
        errors.append(f"FAIL {f}: {e}")
        print(f"FAIL {f}: {e}")

print()

# Spot-check: notes.json - A4 with frequency 440, MIDI 69
with open("frontend/src/data/notes.json", "r", encoding="utf-8") as fh:
    notes = json.load(fh)

a4_found = False
for note in notes["data"]:
    if note["fullName"] == "A4":
        a4_found = True
        print(f"Spot-check A4: freq={note['frequency']}, midi={note['midi']}, solfege={note['solfege']}")
        if note["frequency"] != 440.0:
            errors.append(f"FAIL: A4 frequency expected 440.0, got {note['frequency']}")
        if note["midi"] != 69:
            errors.append(f"FAIL: A4 MIDI expected 69, got {note['midi']}")
        if note["solfege"] != "La":
            errors.append(f"FAIL: A4 solfege expected La, got {note['solfege']}")
        print("  A4 spot-check PASSED")
        break
if not a4_found:
    errors.append("FAIL: A4 not found in notes.json")

# Check all 8 octaves
octaves = set(n["octave"] for n in notes["data"])
print(f"Octaves covered: {sorted(octaves)}")
if octaves != set(range(0, 8)):
    errors.append(f"FAIL: Expected octaves 0-7, got {sorted(octaves)}")

# Check 96 notes
if notes["count"] != 96:
    errors.append(f"FAIL: Expected 96 notes, got {notes['count']}")
print(f"Notes per octave: {len([n for n in notes['data'] if n['octave'] == 4])}")

# Check enharmonic examples
for n in notes["data"]:
    if n["fullName"] == "C#4":
        print(f"C#4 enharmonic: {n['enharmonic']}")
        if n["enharmonic"] != "Db":
            errors.append(f"FAIL: C#4 enharmonic expected Db, got {n['enharmonic']}")
    if n["fullName"] == "A4":
        if n["enharmonic"] is not None:
            errors.append(f"FAIL: A4 enharmonic expected None, got {n['enharmonic']}")

print()

# Spot-check: scales.json - C major should contain C D E F G A B
with open("frontend/src/data/scales.json", "r", encoding="utf-8") as fh:
    scales = json.load(fh)

# Check scale count
expected_scales = 12 * 10  # 12 tonics x 10 scale types
if scales["count"] != expected_scales:
    errors.append(f"FAIL: Expected {expected_scales} scales, got {scales['count']}")

c_major_found = False
for scale in scales["data"]:
    if scale["tonic"] == "C" and scale["type"] == "major":
        c_major_found = True
        print(f"Spot-check C major: notes={scale['notes']}")
        if scale["notes"] != ["C", "D", "E", "F", "G", "A", "B"]:
            errors.append(f"FAIL: C major notes expected C D E F G A B, got {scale['notes']}")
        print(f"  Pattern: {scale['pattern']}")
        if scale["pattern"] != [2, 2, 1, 2, 2, 2, 1]:
            errors.append(f"FAIL: C major pattern expected [2,2,1,2,2,2,1], got {scale['pattern']}")
        print(f"  Degrees: {len(scale['degrees'])}")
        print("  C major scale spot-check PASSED")
        break
if not c_major_found:
    errors.append("FAIL: C major scale not found in scales.json")

# Check all scale types exist
scale_types_found = set(s["type"] for s in scales["data"])
print(f"Scale types found: {sorted(scale_types_found)}")
expected_types = {"major", "minor", "harmonic minor", "ionian", "dorian", "phrygian", "lydian", "mixolydian", "aeolian", "locrian"}
if scale_types_found != expected_types:
    errors.append(f"FAIL: Expected scale types {expected_types}, got {scale_types_found}")

# Check all 12 tonics
tonics_found = set(s["tonic"] for s in scales["data"])
print(f"Tonics found: {sorted(tonics_found)}")

print()

# Spot-check: chords.json
with open("frontend/src/data/chords.json", "r", encoding="utf-8") as fh:
    chords = json.load(fh)

expected_chords = 12 * 9  # 12 roots x 9 chord types
if chords["count"] != expected_chords:
    errors.append(f"FAIL: Expected {expected_chords} chords, got {chords['count']}")

# Check C major triad
for c in chords["data"]:
    if c["root"] == "C" and c["type"] == "major":
        print(f"Spot-check C major chord: notes={c['notes']}, intervals={c['intervals']}")
        if c["notes"] != ["C", "E", "G"]:
            errors.append(f"FAIL: C major chord notes expected C E G, got {c['notes']}")
        if c["intervals"] != [4, 3]:
            errors.append(f"FAIL: C major chord intervals expected [4,3], got {c['intervals']}")
        print("  C major chord spot-check PASSED")
        break

# Check chord types
chord_types_found = set(c["type"] for c in chords["data"])
print(f"Chord types found: {sorted(chord_types_found)}")
expected_chord_types = {"major", "minor", "diminished", "augmented", "major 7th", "minor 7th", "dominant 7th", "diminished 7th", "half-diminished 7th"}
if chord_types_found != expected_chord_types:
    errors.append(f"FAIL: Expected chord types {expected_chord_types}, got {chord_types_found}")

print()

# Spot-check: keys.json
with open("frontend/src/data/keys.json", "r", encoding="utf-8") as fh:
    keys = json.load(fh)

if keys["count"] != 24:
    errors.append(f"FAIL: Expected 24 keys, got {keys['count']}")

# Check C major key
for k in keys["data"]:
    if k["tonic"] == "C" and k["mode"] == "major":
        print(f"Spot-check C major key: signature={k['signature']}")
        print(f"  Notes: {k['notes']}")
        print(f"  Diatonic chords: {len(k['diatonicChords'])}")
        print(f"  Relative: {k['relative']}")
        print(f"  Progressions: {list(k['commonProgressions'].keys())}")
        if k["signature"]["sharps"] != 0 or k["signature"]["flats"] != 0:
            errors.append(f"FAIL: C major signature expected 0 sharps/flats")
        if k["relative"] != "A minor":
            errors.append(f"FAIL: C major relative expected A minor, got {k['relative']}")
        print("  C major key spot-check PASSED")
        break

# Check G major key (1 sharp)
for k in keys["data"]:
    if k["tonic"] == "G" and k["mode"] == "major":
        print(f"Spot-check G major key: signature={k['signature']}")
        if k["signature"]["sharps"] != 1:
            errors.append(f"FAIL: G major expected 1 sharp, got {k['signature']['sharps']}")
        print("  G major key spot-check PASSED")
        break

# Check F major key (1 flat)
for k in keys["data"]:
    if k["tonic"] == "F" and k["mode"] == "major":
        print(f"Spot-check F major key: signature={k['signature']}")
        if k["signature"]["flats"] != 1:
            errors.append(f"FAIL: F major expected 1 flat, got {k['signature']['flats']}")
        print("  F major key spot-check PASSED")
        break

# Check major and minor modes
modes_found = set(k["mode"] for k in keys["data"])
print(f"Modes found: {sorted(modes_found)}")
if modes_found != {"major", "minor"}:
    errors.append(f"FAIL: Expected modes major/minor, got {modes_found}")

print()

# Spot-check: intervals.json
with open("frontend/src/data/intervals.json", "r", encoding="utf-8") as fh:
    intervals = json.load(fh)

if intervals["count"] != 13:
    errors.append(f"FAIL: Expected 13 intervals, got {intervals['count']}")

# Check specific intervals
for iv in intervals["data"]:
    if iv["semitones"] == 0:
        print(f"Unison: {iv['name']}, consonance={iv['consonance']}")
        if iv["name"] != "Unison":
            errors.append(f"FAIL: Expected Unison, got {iv['name']}")
    if iv["semitones"] == 7:
        print(f"Perfect Fifth: {iv['name']}, consonance={iv['consonance']}")
        if iv["name"] != "Perfect Fifth":
            errors.append(f"FAIL: Expected Perfect Fifth, got {iv['name']}")
        if iv["consonance"] != "perfect":
            errors.append(f"FAIL: Expected perfect consonance for P5, got {iv['consonance']}")
    if iv["semitones"] == 12:
        print(f"Octave: {iv['name']}, consonance={iv['consonance']}")
        if iv["name"] != "Octave":
            errors.append(f"FAIL: Expected Octave, got {iv['name']}")

# Check all 13 semitone values
semitones_found = set(iv["semitones"] for iv in intervals["data"])
print(f"Semitones covered: {sorted(semitones_found)}")
if semitones_found != set(range(0, 13)):
    errors.append(f"FAIL: Expected semitones 0-12, got {sorted(semitones_found)}")

print()

# Summary
if errors:
    print(f"VERIFICATION FAILED: {len(errors)} error(s)")
    for e in errors:
        print(f"  {e}")
    sys.exit(1)
else:
    print("ALL VERIFICATION CHECKS PASSED!")
    sys.exit(0)
