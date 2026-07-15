// Note frequencies in Hz (standard tuning)
export const NOTE_FREQUENCIES: Record<string, number> = {
  'G2': 98.00, 'A2': 110.00, 'B2': 123.47,
  'C3': 130.81, 'D3': 146.83, 'Eb3': 155.56, 'E3': 164.81, 'F3': 174.61,
  'F#3': 185.00, 'G3': 196.00, 'Ab3': 207.65, 'A3': 220.00, 'Bb3': 233.08, 'B3': 246.94,
  'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'Eb4': 311.13, 'E4': 329.63,
  'F4': 349.23, 'F#4': 369.99, 'G4': 392.00, 'Ab4': 415.30, 'A4': 440.00,
  'Bb4': 466.16, 'B4': 493.88,
  'C5': 523.25, 'C#5': 554.37, 'D5': 587.33, 'Eb5': 622.25, 'E5': 659.26,
  'F5': 698.46, 'G5': 783.99
};

/**
 * "The Entertainer" (Scott Joplin, 1902 - public domain)
 * A-strain arranged tracker-style as two voices on a 16th-note grid.
 *
 * Cell values:
 *   note name  = start that note on this step
 *   '.'        = sustain the previous note
 *   'R'        = rest (silence)
 *
 * Both tracks MUST be the same length (voices loop together).
 * Structure: 4-step pickup + 8 bars of 8 sixteenths = 68 steps.
 */
export const STEP_DURATION = 0.105; // seconds per 16th step (medium-fast ragtime)

// Lead voice (square wave) - the famous melody
export const MELODY_TRACK: string[] = [
  // Pickup
  'R', 'D4', 'Eb4', 'E4',
  // Bar 1: c'-e-c'-e syncopation
  'C5', '.', 'E4', '.', 'C5', '.', 'E4', '.',
  // Bar 2: c' held, then rising run c'-d'-d#'
  'C5', '.', '.', '.', 'C5', 'D5', 'Eb5', '.',
  // Bar 3: e'-c'-d'-e'
  'E5', '.', 'C5', '.', 'D5', '.', 'E5', '.',
  // Bar 4: b-d'-c' (held)
  'B4', '.', 'D5', '.', 'C5', '.', '.', '.',
  // Bar 5: repeat of bar 1
  'C5', '.', 'E4', '.', 'C5', '.', 'E4', '.',
  // Bar 6: c' held, then falling run a-g-f#
  'C5', '.', '.', '.', 'A4', 'G4', 'F#4', '.',
  // Bar 7: a-c'-e'-d'-c'
  'A4', '.', 'C5', '.', 'E5', '.', 'D5', 'C5',
  // Bar 8: a-d' (held), breath before loop pickup
  'A4', '.', 'D5', '.', '.', '.', 'R', '.'
];

// Bass voice (triangle wave) - ragtime oom-pah stride
export const BASS_TRACK: string[] = [
  // Pickup (no bass)
  'R', '.', '.', '.',
  // Bar 1 (C)
  'C3', '.', 'G3', '.', 'E3', '.', 'G3', '.',
  // Bar 2 (C)
  'C3', '.', 'G3', '.', 'E3', '.', 'G3', '.',
  // Bar 3 (G7)
  'G2', '.', 'F3', '.', 'B2', '.', 'F3', '.',
  // Bar 4 (C)
  'C3', '.', 'G3', '.', 'E3', '.', 'G3', '.',
  // Bar 5 (C)
  'C3', '.', 'G3', '.', 'E3', '.', 'G3', '.',
  // Bar 6 (D7)
  'D3', '.', 'F#3', '.', 'D3', '.', 'F#3', '.',
  // Bar 7 (C -> G)
  'C3', '.', 'E3', '.', 'G2', '.', 'B2', '.',
  // Bar 8 (G7)
  'G2', '.', 'F3', '.', 'G2', '.', 'F3', '.'
];
