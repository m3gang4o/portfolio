import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import './ClickFeedback.css';

const SoundContext = createContext(null);
const preferenceKey = 'megan-os.click-sound';

function readPreference() {
  try {
    return window.localStorage.getItem(preferenceKey) !== 'off';
  } catch {
    return true;
  }
}

async function playTick(contextRef) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  try {
    const audio = contextRef.current || (contextRef.current = new Audio());
    if (audio.state !== 'running') await audio.resume();
    if (audio.state !== 'running') return;

    const start = audio.currentTime;
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    tone.type = 'sine';
    tone.frequency.setValueAtTime(1120, start);
    tone.frequency.exponentialRampToValueAtTime(540, start + 0.032);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.065, start + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.045);
    tone.connect(gain);
    gain.connect(audio.destination);
    tone.onended = () => {
      tone.disconnect();
      gain.disconnect();
    };
    tone.start(start);
    tone.stop(start + 0.048);
  } catch {
    // The interface still works if audio output is unavailable.
  }
}

export function ClickSoundButton() {
  const { soundOn, toggleSound } = useContext(SoundContext);
  return (
    <button type="button" className="click-sound-button" aria-label="Click sounds"
      aria-pressed={soundOn} onClick={toggleSound}>
      Sound {soundOn ? 'on' : 'off'}
    </button>
  );
}

export default function ClickFeedback({ active, children }) {
  const [soundOn, setSoundOn] = useState(readPreference);
  const soundEnabled = useRef(soundOn);
  const audioRef = useRef(null);

  function toggleSound() {
    const next = !soundOn;
    soundEnabled.current = next;
    setSoundOn(next);
    try {
      window.localStorage.setItem(preferenceKey, next ? 'on' : 'off');
    } catch {
      // Retain the selection for this visit.
    }
    if (next) playTick(audioRef);
  }

  useEffect(() => () => {
    const audio = audioRef.current;
    audioRef.current = null;
    if (audio && audio.state !== 'closed') audio.close().catch(() => {});
  }, []);

  useEffect(() => {
    if (!active) return;
    let press = null;

    function pointerDown(event) {
      if (event.isPrimary && event.button === 0) {
        press = { id: event.pointerId, x: event.clientX, y: event.clientY, dragged: false };
      }
    }

    function pointerMove(event) {
      if (press && event.pointerId === press.id && event.buttons &&
          Math.hypot(event.clientX - press.x, event.clientY - press.y) > 8) {
        press.dragged = true;
      }
    }

    function pointerCancel() {
      press = null;
    }

    function click(event) {
      const dragged = event.detail > 0 && press?.dragged;
      press = null;
      if (!event.isTrusted || event.button !== 0 || dragged ||
          event.target.closest('video[controls], audio, .video-loading-screen')) return;

      if (soundEnabled.current && !event.target.closest('.click-sound-button')) playTick(audioRef);
    }

    // Capture clicks before menus, links, or dialogs remove their targets.
    document.addEventListener('pointerdown', pointerDown, true);
    document.addEventListener('pointermove', pointerMove, true);
    document.addEventListener('pointercancel', pointerCancel, true);
    document.addEventListener('click', click, true);
    return () => {
      document.removeEventListener('pointerdown', pointerDown, true);
      document.removeEventListener('pointermove', pointerMove, true);
      document.removeEventListener('pointercancel', pointerCancel, true);
      document.removeEventListener('click', click, true);
    };
  }, [active]);

  return (
    <SoundContext.Provider value={{ soundOn, toggleSound }}>
      {children}
    </SoundContext.Provider>
  );
}
