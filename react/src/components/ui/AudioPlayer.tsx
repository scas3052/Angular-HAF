import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { site } from '../../content/site';
import { cn } from '../../lib/cn';
import { useLang } from '../../lib/lang';

const players = new Set<HTMLAudioElement>();
const START_TIMEOUT_MS = 20_000;

/** Pauses every mounted player except `keep`, so only one recording plays at a time. */
export function stopAllAudio(keep?: HTMLAudioElement): void {
  players.forEach((audio) => {
    if (audio !== keep && !audio.paused) audio.pause();
  });
}

type Status = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`;
}

export function AudioPlayer({ src }: { src: string }) {
  const copy = site[useLang()].audio;
  const audioRef = useRef<HTMLAudioElement>(null);
  const startTimer = useRef<number | undefined>(undefined);
  const [status, setStatus] = useState<Status>('idle');
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    players.add(audio);
    return () => {
      players.delete(audio);
      audio.pause();
      window.clearTimeout(startTimer.current);
    };
  }, []);

  const clearStartTimer = () => window.clearTimeout(startTimer.current);

  const play = () => {
    const audio = audioRef.current;
    if (!audio) return;
    stopAllAudio(audio);
    if (status === 'error') audio.load();
    audio.preload = 'auto';
    setStatus('loading');
    clearStartTimer();
    startTimer.current = window.setTimeout(() => {
      if (audio.paused || audio.readyState < 3) {
        audio.pause();
        setStatus('error');
      }
    }, START_TIMEOUT_MS);
    audio.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      clearStartTimer();
      setStatus('error');
    });
  };

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (status === 'playing' || status === 'loading') {
      clearStartTimer();
      audio.pause();
      setStatus('paused');
    } else {
      play();
    }
  };

  const seekTo = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration)) return;
    audio.currentTime = Math.min(Math.max(seconds, 0), audio.duration);
    setTime(audio.currentTime);
  };

  const onBarClick = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    seekTo(((event.clientX - rect.left) / rect.width) * duration);
  };

  const onBarKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const steps: Record<string, number> = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 };
    if (event.key in steps) seekTo(time + steps[event.key]);
    else if (event.key === 'Home') seekTo(0);
    else if (event.key === 'End') seekTo(duration);
    else return;
    event.preventDefault();
  };

  const percent = duration > 0 ? Math.min(100, (time / duration) * 100) : 0;
  const busy = status === 'loading';
  const playing = status === 'playing';
  const icon = busy ? 'fa-circle-notch fa-spin' : playing ? 'fa-pause' : status === 'error' ? 'fa-redo' : 'fa-play';
  const label = playing || busy ? copy.pause : status === 'error' ? copy.retry : copy.play;
  const message = busy ? copy.loading : status === 'error' ? copy.error : '';

  return (
    <div className={cn('audio-player', `is-${status}`)}>
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onPlaying={() => {
          clearStartTimer();
          setStatus('playing');
        }}
        onWaiting={() => setStatus((current) => (current === 'playing' ? 'loading' : current))}
        onPause={() => setStatus((current) => (current === 'error' ? current : 'paused'))}
        onEnded={() => {
          setStatus('idle');
          setTime(0);
        }}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onDurationChange={(event) => setDuration(event.currentTarget.duration)}
        onError={() => {
          clearStartTimer();
          setStatus((current) => (current === 'idle' ? current : 'error'));
        }}
      />
      <button type="button" className="audio-toggle" aria-label={label} aria-busy={busy} onClick={toggle}>
        <i className={`fas ${icon}`} aria-hidden="true" />
      </button>
      <div className="audio-body">
        <div
          className="audio-bar"
          role="slider"
          tabIndex={0}
          aria-label={copy.position}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(percent)}
          aria-valuetext={`${formatTime(time)} / ${formatTime(duration)}`}
          onClick={onBarClick}
          onKeyDown={onBarKey}
        >
          <span className="audio-fill" style={{ width: `${percent}%` }} />
          <span className="audio-knob" style={{ left: `${percent}%` }} />
        </div>
        <div className="audio-meta">
          <span className="audio-eq" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className="audio-status">{message || `${formatTime(time)} / ${formatTime(duration)}`}</span>
        </div>
        <span className="sr-only" role="status">
          {message}
        </span>
      </div>
    </div>
  );
}
