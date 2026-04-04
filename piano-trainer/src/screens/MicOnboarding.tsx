import { useState, useEffect } from "react";
import { invoke } from '@tauri-apps/api/core';

interface Props {
  onReady: () => void;
}

type Status = 'checking' | 'found' | 'not-found' | 'error';

export function MicOnboarding({ onReady }: Props) {
  const [status, setStatus] = useState<Status>('checking');

  useEffect(() => {
    invoke<boolean>('check_microphone')
      .then((found) => setStatus(found ? 'found' : 'not-found'))
      .catch(() => setStatus('error'));
  }, []);

  const recheck = () => {
    setStatus('checking');
    invoke<boolean>('check_microphone')
      .then((found) => setStatus(found ? 'found' : 'not-found'))
      .catch(() => setStatus('error'));
  };

  return (
    <div className="mic-onboarding">
      <h1 className="mic-onboarding__title">Microphone Setup</h1>

      {status === 'checking' && (
        <p className="mic-onboarding__status">Checking for microphone...</p>
      )}

      {status === 'found' && (
        <>
          <p className="mic-onboarding__status mic-onboarding__status--ok">
            Microphone detected!
          </p>
          <p className="mic-onboarding__hint">
            Play a piano note to make sure your mic picks it up, then continue.
          </p>
          <button className="btn btn--primary" onClick={onReady}>
            Continue
          </button>
        </>
      )}

      {status === 'not-found' && (
        <>
          <p className="mic-onboarding__status mic-onboarding__status--error">
            No microphone found.
          </p>
          <p className="mic-onboarding__hint">
            Please connect a microphone and try again.
          </p>
          <button className="btn btn--secondary" onClick={recheck}>
            Try again
          </button>
        </>
      )}

      {status === 'error' && (
        <>
          <p className="mic-onboarding__status mic-onboarding__status--error">
            Could not check microphone.
          </p>
          <button className="btn btn--secondary" onClick={recheck}>
            Retry
          </button>
        </>
      )}
    </div>
  );
}
