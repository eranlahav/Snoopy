// Note frequencies in Hz (standard tuning)
export const NOTE_FREQUENCIES: Record<string, number> = {
  'C3': 130.81, 'D3': 146.83, 'E3': 164.81, 'F3': 174.61,
  'G3': 196.00, 'Ab3': 207.65, 'A3': 220.00, 'B3': 246.94,
  'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23,
  'G4': 392.00, 'A4': 440.00, 'B4': 493.88, 'C5': 523.25
};

// "The Entertainer" melody - [noteName, durationInSeconds]
// Extended version for decent loop length (~4 seconds)
export const ENTERTAINER_MELODY: [string, number][] = [
  // Opening phrase
  ['D4', 0.15], ['E4', 0.15], ['C4', 0.15], ['A3', 0.3],
  ['B3', 0.15], ['G3', 0.15],
  // Repeat with variation
  ['D4', 0.15], ['E4', 0.15], ['C4', 0.15], ['A3', 0.3],
  ['B3', 0.15], ['G3', 0.15],
  // Rising phrase
  ['D4', 0.15], ['E4', 0.15], ['C4', 0.15], ['A3', 0.3],
  ['B3', 0.15], ['A3', 0.15], ['Ab3', 0.15], ['G3', 0.4],
  // Bridge phrase
  ['G3', 0.15], ['A3', 0.15], ['B3', 0.15], ['C4', 0.3],
  ['E4', 0.15], ['D4', 0.15], ['C4', 0.15], ['G3', 0.4]
];
