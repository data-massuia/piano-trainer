use cpal::traits::{DeviceTrait, HostTrait, StreamTrait};
use cpal::{SampleFormat, Stream};
use std::sync::{Arc, Mutex};

pub struct AudioCapture {
    _stream: Stream,
}

// cpal::Stream holds a CoreAudio-internal PhantomData<*mut ()> that marks it !Send,
// but the stream itself is safe to own (and drop) from another thread.
unsafe impl Send for AudioCapture {}
unsafe impl Sync for AudioCapture {}

impl AudioCapture {
    /// Start capturing audio from the default input device.
    /// Calls `on_samples` with each buffer of f32 samples and the sample rate.
    pub fn start<F>(on_samples: F) -> Result<Self, String>
    where
        F: Fn(Vec<f32>, u32) + Send + 'static,
    {
        let host = cpal::default_host();

        let device = host
            .default_input_device()
            .ok_or_else(|| "No input device available".to_string())?;

        let config = device
            .default_input_config()
            .map_err(|e| format!("Failed to get input config: {e}"))?;

        let sample_rate = config.sample_rate().0;
        let err_fn = |err| eprintln!("[audio] stream error: {err}");

        let callback = Arc::new(Mutex::new(on_samples));

        let stream = match config.sample_format() {
            SampleFormat::F32 => {
                let cb = Arc::clone(&callback);
                device.build_input_stream(
                    &config.into(),
                    move |data: &[f32], _| {
                        if let Ok(f) = cb.lock() {
                            f(data.to_vec(), sample_rate);
                        }
                    },
                    err_fn,
                    None,
                )
            }
            SampleFormat::I16 => {
                let cb = Arc::clone(&callback);
                device.build_input_stream(
                    &config.into(),
                    move |data: &[i16], _| {
                        let samples: Vec<f32> =
                            data.iter().map(|&s| s as f32 / i16::MAX as f32).collect();
                        if let Ok(f) = cb.lock() {
                            f(samples, sample_rate);
                        }
                    },
                    err_fn,
                    None,
                )
            }
            SampleFormat::U16 => {
                let cb = Arc::clone(&callback);
                device.build_input_stream(
                    &config.into(),
                    move |data: &[u16], _| {
                        let samples: Vec<f32> = data
                            .iter()
                            .map(|&s| (s as f32 / u16::MAX as f32) * 2.0 - 1.0)
                            .collect();
                        if let Ok(f) = cb.lock() {
                            f(samples, sample_rate);
                        }
                    },
                    err_fn,
                    None,
                )
            }
            fmt => return Err(format!("Unsupported sample format: {fmt:?}")),
        }
        .map_err(|e| format!("Failed to build input stream: {e}"))?;

        stream.play().map_err(|e| format!("Failed to play stream: {e}"))?;

        Ok(AudioCapture { _stream: stream })
    }
}
