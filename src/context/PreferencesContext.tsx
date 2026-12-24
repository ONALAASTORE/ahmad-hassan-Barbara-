import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

const SOUND_STORAGE_KEY = "ahmad_hassan_sound_enabled_v1";
const HAPTICS_STORAGE_KEY = "ahmad_hassan_haptics_enabled_v1";
const MOTION_STORAGE_KEY = "ahmad_hassan_motion_enabled_v1";

interface PreferencesContextValue {
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  toggleSound: () => void;
  hapticsEnabled: boolean;
  setHapticsEnabled: (enabled: boolean) => void;
  toggleHaptics: () => void;
  supportsHaptics: boolean;
  motionEnabled: boolean;
  setMotionEnabled: (enabled: boolean) => void;
  toggleMotion: () => void;
  /** True when either the visitor toggled off 3D motion OR the OS requests reduced motion */
  prefersCalmMotion: boolean;
  playClick: () => void;
  playToggle: (enabled: boolean) => void;
  playDoorSlide: () => void;
  playChime: () => void;
  triggerHaptic: (pattern?: number | number[]) => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function readStoredBoolean(key: string, fallback: boolean): boolean {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === "true") return true;
    if (raw === "false") return false;
  } catch {
    // Ignore storage access errors
  }
  return fallback;
}

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [osReducedMotion, setOsReducedMotion] = useState<boolean>(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() =>
    readStoredBoolean(SOUND_STORAGE_KEY, false)
  );
  const [hapticsEnabled, setHapticsEnabledState] = useState<boolean>(() =>
    readStoredBoolean(HAPTICS_STORAGE_KEY, true)
  );
  const [motionEnabled, setMotionEnabledState] = useState<boolean>(() =>
    readStoredBoolean(MOTION_STORAGE_KEY, true)
  );
  const supportsHaptics =
    typeof navigator !== "undefined" && typeof navigator.vibrate === "function";

  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e: MediaQueryListEvent) => setOsReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;
    try {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtor();
      }
      if (audioCtxRef.current.state === "suspended") {
        audioCtxRef.current.resume().catch(() => {});
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  }, []);

  const playTone = useCallback(
    (
      freqStart: number,
      freqEnd: number,
      durationSec: number,
      gainPeak: number,
      type: OscillatorType = "sine"
    ) => {
      const ctx = ensureAudioContext();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freqStart, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durationSec);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + durationSec + 0.02);
      } catch {
        // Ignore audio scheduling errors
      }
    },
    [ensureAudioContext]
  );

  const playClick = useCallback(() => {
    if (!soundEnabled) return;
    playTone(540, 290, 0.055, 0.032, "triangle");
  }, [soundEnabled, playTone]);

  const playToggle = useCallback(
    (enabled: boolean) => {
      if (!soundEnabled) return;
      if (enabled) {
        playTone(480, 760, 0.09, 0.03, "sine");
      } else {
        playTone(420, 260, 0.08, 0.025, "triangle");
      }
    },
    [soundEnabled, playTone]
  );

  const playChime = useCallback(() => {
    if (!soundEnabled) return;
    playTone(620, 880, 0.16, 0.028, "sine");
  }, [soundEnabled, playTone]);

  const playDoorSlide = useCallback(() => {
    if (!soundEnabled) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // Subtle airy glass-door slide noise burst
      const duration = 0.28;
      const sampleCount = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const channel = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        channel[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(680, now);
      filter.frequency.exponentialRampToValueAtTime(220, now + duration);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);

      // Soft brass accent chime
      playTone(523.25, 783.99, 0.24, 0.026, "sine");
    } catch {
      // Ignore audio errors
    }
  }, [soundEnabled, ensureAudioContext, playTone]);

  const triggerRawVibrate = useCallback((pattern: number | number[]) => {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore unsupported vibrate errors
      }
    }
  }, []);

  const triggerHaptic = useCallback(
    (pattern: number | number[] = 10) => {
      if (!hapticsEnabled) return;
      triggerRawVibrate(pattern);
    },
    [hapticsEnabled, triggerRawVibrate]
  );

  const setSoundEnabled = useCallback((enabled: boolean) => {
    setSoundEnabledState(enabled);
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabledState((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SOUND_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      if (next) {
        // Play immediate confirmation chime when turning sound on
        setTimeout(() => {
          playTone(587.33, 880, 0.14, 0.03, "sine");
        }, 10);
      }
      return next;
    });
  }, [playTone]);

  const setHapticsEnabled = useCallback((enabled: boolean) => {
    setHapticsEnabledState(enabled);
    try {
      window.localStorage.setItem(HAPTICS_STORAGE_KEY, String(enabled));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleHaptics = useCallback(() => {
    setHapticsEnabledState((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(HAPTICS_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      if (next) {
        // Immediate tactile confirmation double-pulse when turning haptics on
        triggerRawVibrate([10, 28, 16]);
      }
      return next;
    });
  }, [triggerRawVibrate]);

  const setMotionEnabled = useCallback((enabled: boolean) => {
    setMotionEnabledState(enabled);
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, String(enabled));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleMotion = useCallback(() => {
    setMotionEnabledState((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(MOTION_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const prefersCalmMotion = !motionEnabled || osReducedMotion;

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("calm-motion", prefersCalmMotion);
  }, [prefersCalmMotion]);

  return (
    <PreferencesContext.Provider
      value={{
        soundEnabled,
        setSoundEnabled,
        toggleSound,
        hapticsEnabled,
        setHapticsEnabled,
        toggleHaptics,
        supportsHaptics,
        motionEnabled,
        setMotionEnabled,
        toggleMotion,
        prefersCalmMotion,
        playClick,
        playToggle,
        playDoorSlide,
        playChime,
        triggerHaptic,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used inside PreferencesProvider");
  }
  return ctx;
}
