import { useState } from "react";
import { MicOnboarding } from './screens/MicOnboarding';
import { SongLibrary } from './screens/SongLibrary';
import { PlayAlong } from './screens/PlayAlong';
import { ScoreScreen } from './screens/ScoreScreen';
import { Settings } from './screens/Settings';
import { useGameStore } from './stores/gameStore';
import type { SongMeta } from './types/song';
import './App.css';

type AppScreen = 'mic-onboarding' | 'song-library' | 'play-along' | 'score';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('mic-onboarding');
  const [showSettings, setShowSettings] = useState(false);
  const { selectSong, currentSong, currentScore, resetGame } = useGameStore();

  const handleMicReady = () => setScreen('song-library');

  const handleSelectSong = (song: SongMeta) => {
    selectSong(song);
    setScreen('play-along');
  };

  const handlePlayFinished = () => setScreen('score');

  const handlePlayQuit = () => {
    resetGame();
    setScreen('song-library');
  };

  const handlePlayAgain = () => {
    if (currentSong) {
      selectSong(currentSong);
      setScreen('play-along');
    }
  };

  const handleBackToLibrary = () => {
    resetGame();
    setScreen('song-library');
  };

  return (
    <div className="app">
      {screen === 'mic-onboarding' && (
        <MicOnboarding onReady={handleMicReady} />
      )}
      {screen === 'song-library' && (
        <SongLibrary
          onSelectSong={handleSelectSong}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}
      {screen === 'play-along' && (
        <PlayAlong onFinished={handlePlayFinished} onQuit={handlePlayQuit} />
      )}
      {screen === 'score' && currentScore && currentSong && (
        <ScoreScreen
          score={currentScore}
          song={currentSong}
          onPlayAgain={handlePlayAgain}
          onBackToLibrary={handleBackToLibrary}
        />
      )}
      {showSettings && <Settings onClose={() => setShowSettings(false)} />}
    </div>
  );
}
