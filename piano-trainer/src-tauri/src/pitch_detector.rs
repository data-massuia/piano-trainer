use pitch_detection::detector::mcleod::McLeodDetector;
use pitch_detection::detector::PitchDetector;

const MIN_CONFIDENCE: f32 = 0.85;
const POWER_THRESHOLD: f32 = 5.0;

/// Detect the pitch in a buffer of f32 samples.
/// Returns `Some((frequency_hz, confidence))` or `None` if no clear pitch found.
pub fn detect_pitch(samples: &[f32], sample_rate: u32) -> Option<(f32, f32)> {
    let size = samples.len();
    let padding = size / 2;

    let mut detector = McLeodDetector::new(size, padding);
    let pitch = detector.get_pitch(samples, sample_rate as usize, POWER_THRESHOLD, MIN_CONFIDENCE)?;

    Some((pitch.frequency, pitch.clarity))
}

/// Convert a frequency in Hz to a MIDI note number (A4 = 440 Hz = MIDI 69).
pub fn freq_to_midi(freq: f32) -> u8 {
    let midi = 69.0 + 12.0 * (freq / 440.0).log2();
    midi.round() as u8
}

/// Convert a MIDI note number to a note name string like "C4", "A#3".
pub fn midi_to_name(midi: u8) -> String {
    const NAMES: [&str; 12] = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    let octave = (midi as i32 / 12) - 1;
    let name = NAMES[(midi % 12) as usize];
    format!("{name}{octave}")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_freq_to_midi_a4() {
        assert_eq!(freq_to_midi(440.0), 69);
    }

    #[test]
    fn test_midi_to_name_c4() {
        assert_eq!(midi_to_name(60), "C4");
    }

    #[test]
    fn test_midi_to_name_a4() {
        assert_eq!(midi_to_name(69), "A4");
    }
}
