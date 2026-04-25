import { useTranslation } from 'react-i18next';
import { useSharedAudio } from '../context/AudioContext';

interface AudioControlsProps {
  onPlay?: () => void;
  onStop?: () => void;
  /** Override the internal audio state for custom play/stop handlers */
  isPlaying?: boolean;
  showVolume?: boolean;
  compact?: boolean;
}

export default function AudioControls({
  onPlay,
  onStop,
  isPlaying: isPlayingProp,
  showVolume = true,
  compact = false,
}: AudioControlsProps) {
  const { t } = useTranslation();
  const { isPlaying: isPlayingInternal, volume, setVolume, stop } = useSharedAudio();

  const isPlaying = isPlayingProp !== undefined ? isPlayingProp : isPlayingInternal;

  const handlePlay = () => {
    onPlay?.();
  };

  const handleStop = () => {
    onStop?.();
    stop();
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setVolume(val);
  };

  if (compact) {
    return (
      <div className="inline-flex items-center gap-2">
        <button
          onClick={isPlaying ? handleStop : handlePlay}
          className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-200 dark:hover:bg-indigo-800 transition-colors"
          aria-label={isPlaying ? t('audio.stop') : t('audio.play')}
          title={isPlaying ? t('audio.stop') : t('audio.play')}
        >
          {isPlaying ? (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
      {/* Play button */}
      <button
        onClick={handlePlay}
        disabled={isPlaying}
        className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        aria-label={t('audio.play')}
        title={t('audio.play')}
      >
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M8 5v14l11-7z" />
        </svg>
      </button>

      {/* Stop button */}
      <button
        onClick={handleStop}
        disabled={!isPlaying}
        className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-800/40 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        aria-label={t('audio.stop')}
        title={t('audio.stop')}
      >
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <rect x="6" y="6" width="12" height="12" rx="1" />
        </svg>
      </button>

      {/* Volume control */}
      {showVolume && (
        <div className="flex items-center gap-2 ml-2">
          <svg
            className="w-5 h-5 text-gray-500 dark:text-gray-400 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
            />
          </svg>
          <input
            type="range"
            min={-40}
            max={0}
            step={1}
            value={volume}
            onChange={handleVolumeChange}
            className="w-24 h-1.5 rounded-full appearance-none bg-gray-300 dark:bg-gray-600 cursor-pointer accent-indigo-600"
            aria-label={t('audio.volume')}
            title={`${t('audio.volume')}: ${volume} dB`}
          />
        </div>
      )}
    </div>
  );
}
