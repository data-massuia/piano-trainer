mod audio_capture;
mod pitch_detector;

use audio_capture::AudioCapture;
use pitch_detector::{detect_pitch, freq_to_midi, midi_to_name};
use std::sync::{Arc, Mutex};
use tauri::{AppHandle, Emitter, State};

struct AudioState(Arc<Mutex<Option<AudioCapture>>>);

/// Start microphone capture. Emits `note-detected` events to the frontend.
/// Payload: `{ note: string, confidence: number, timestamp: number }`
#[tauri::command]
fn start_listening(app: AppHandle, state: State<'_, AudioState>) -> Result<(), String> {
    let app_handle = app.clone();

    let capture = AudioCapture::start(move |samples, sample_rate| {
        // Compute RMS amplitude and emit as audio-level event
        if !samples.is_empty() {
            let rms = (samples.iter().map(|s| s * s).sum::<f32>() / samples.len() as f32).sqrt();
            let _ = app_handle.emit("audio-level", serde_json::json!({ "level": rms }));
        }

        if let Some((freq, confidence)) = detect_pitch(&samples, sample_rate) {
            let midi = freq_to_midi(freq);
            let note = midi_to_name(midi);
            let timestamp = std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap_or_default()
                .as_secs_f64();

            let _ = app_handle.emit(
                "note-detected",
                serde_json::json!({
                    "note": note,
                    "confidence": confidence,
                    "timestamp": timestamp,
                }),
            );
        }
    })?;

    *state.0.lock().unwrap() = Some(capture);
    Ok(())
}

/// Stop microphone capture.
#[tauri::command]
fn stop_listening(state: State<'_, AudioState>) {
    *state.0.lock().unwrap() = None;
}

/// Check if a microphone is available.
#[tauri::command]
fn check_microphone() -> bool {
    use cpal::traits::HostTrait;
    let host = cpal::default_host();
    host.default_input_device().is_some()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(AudioState(Arc::new(Mutex::new(None))))
        .invoke_handler(tauri::generate_handler![
            start_listening,
            stop_listening,
            check_microphone,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
