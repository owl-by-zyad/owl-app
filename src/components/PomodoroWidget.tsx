import { useCallback, useEffect, useRef, useState } from "react";

const DURATIONS = [1500, 300, 900];
const LABELS = ["وقت التركيز", "راحة قصيرة", "راحة طويلة"];
const BUTTON_LABELS = ["تركيز 25", "راحة 5", "راحة 15"];

interface PomodoroState {
  m: number;
  end: number;
  left: number;
  n: number;
  day: string;
}

interface PomodoroWidgetProps {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  hasViewerOpen: boolean;
}

function getInitialState(): PomodoroState {
  const today = new Date().toDateString();
  let state: PomodoroState = { m: 0, end: 0, left: 1500, n: 0, day: today };

  try {
    const raw = localStorage.getItem("pomo");
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PomodoroState>;
      if (
        typeof parsed.m === "number" &&
        DURATIONS[parsed.m] !== undefined &&
        typeof parsed.left === "number" &&
        Number.isFinite(parsed.left)
      ) {
        state = {
          m: parsed.m,
          end: typeof parsed.end === "number" ? parsed.end : 0,
          left: parsed.left,
          n: typeof parsed.n === "number" ? parsed.n : 0,
          day: typeof parsed.day === "string" ? parsed.day : today,
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }

  if (state.day !== today) {
    state = { ...state, day: today, n: 0 };
  }

  if (state.end > 0 && state.end <= Date.now()) {
    const completedFocus = state.m === 0;
    const nextSessions = completedFocus ? state.n + 1 : state.n;
    const nextMode = completedFocus ? (nextSessions % 4 === 0 ? 2 : 1) : 0;
    state = {
      ...state,
      m: nextMode,
      end: 0,
      left: DURATIONS[nextMode],
      n: nextSessions,
    };
  }

  return state;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function PomodoroWidget({
  isOpen,
  onToggle,
  hasViewerOpen,
}: PomodoroWidgetProps) {
  const [timer, setTimer] = useState<PomodoroState>(getInitialState);
  const [now, setNow] = useState<number>(() => Date.now());
  const audioCtxRef = useRef<AudioContext | null>(null);
  const triggerBtnRef = useRef<HTMLButtonElement | null>(null);

  const persist = useCallback((next: PomodoroState) => {
    try {
      localStorage.setItem("pomo", JSON.stringify(next));
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const updateTimer = useCallback(
    (updater: (prev: PomodoroState) => PomodoroState) => {
      setTimer((prev) => {
        const next = updater(prev);
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const playBeep = useCallback(() => {
    const ac = audioCtxRef.current;
    if (!ac) return;
    try {
      [0, 0.3, 0.6].forEach((offset) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.frequency.value = 880;
        osc.connect(gain);
        gain.connect(ac.destination);
        gain.gain.setValueAtTime(0.2, ac.currentTime + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + offset + 0.25);
        osc.start(ac.currentTime + offset);
        osc.stop(ac.currentTime + offset + 0.25);
      });
    } catch {
      // Ignore audio errors
    }
  }, []);

  const switchMode = useCallback(
    (mode: number) => {
      updateTimer((prev) => ({
        ...prev,
        m: mode,
        end: 0,
        left: DURATIONS[mode],
      }));
    },
    [updateTimer]
  );

  const advanceMode = useCallback(
    (done: boolean) => {
      updateTimer((prev) => {
        if (prev.m === 0) {
          const nextSessions = done ? prev.n + 1 : prev.n;
          const nextMode = done && nextSessions % 4 === 0 ? 2 : 1;
          return {
            ...prev,
            m: nextMode,
            end: 0,
            left: DURATIONS[nextMode],
            n: nextSessions,
          };
        }
        return {
          ...prev,
          m: 0,
          end: 0,
          left: DURATIONS[0],
        };
      });
    },
    [updateTimer]
  );

  useEffect(() => {
    if (!timer.end) return;
    const interval = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= timer.end) {
        playBeep();
        advanceMode(true);
        onToggle(true);
      }
    }, 250);
    return () => window.clearInterval(interval);
  }, [timer.end, playBeep, advanceMode, onToggle]);

  const remaining = timer.end
    ? Math.max(0, Math.ceil((timer.end - now) / 1000))
    : timer.left;
  const formatted = formatTime(remaining);
  const progressOffset = 100 - (remaining / DURATIONS[timer.m]) * 100;

  useEffect(() => {
    document.title = timer.end ? `${formatted} · OWL` : "OWL";
  }, [timer.end, formatted]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !hasViewerOpen) {
        onToggle(false);
        triggerBtnRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, hasViewerOpen, onToggle]);

  const handleStartPause = () => {
    try {
      const AudioCtx = window.AudioContext;
      if (AudioCtx) {
        audioCtxRef.current = audioCtxRef.current || new AudioCtx();
        void audioCtxRef.current.resume();
      }
    } catch {
      // Ignore audio init errors
    }

    const current = Date.now();
    setNow(current);

    updateTimer((prev) => {
      if (prev.end) {
        return {
          ...prev,
          left: Math.max(1, Math.ceil((prev.end - current) / 1000)),
          end: 0,
        };
      }
      return {
        ...prev,
        end: current + prev.left * 1000,
      };
    });
  };

  return (
    <>
      {isOpen && (
        <div
          className="owl-pc"
          role="dialog"
          aria-label="مؤقت بومودورو"
        >
          <div className="phead">
            <span>مؤقت بومودورو</span>
            <button
              type="button"
              className="owl-btn"
              aria-label="إغلاق المؤقت"
              onClick={() => {
                onToggle(false);
                triggerBtnRef.current?.focus();
              }}
            >
              ✕
            </button>
          </div>
          <div className="pmodes">
            {BUTTON_LABELS.map((label, idx) => (
              <button
                key={label}
                type="button"
                className="owl-btn"
                aria-pressed={timer.m === idx}
                onClick={() => switchMode(idx)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="pring">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="54" stroke="var(--line)" />
              <circle
                className="owl-pr"
                cx="60"
                cy="60"
                r="54"
                pathLength="100"
                style={{ strokeDashoffset: progressOffset }}
              />
            </svg>
            <div className="ptime">
              <div className="owl-pt" dir="ltr">
                {formatted}
              </div>
              <small className="owl-small">{LABELS[timer.m]}</small>
            </div>
          </div>
          <div className="pacts">
            <button
              type="button"
              className="owl-btn owl-ps"
              onClick={handleStartPause}
            >
              {timer.end
                ? "إيقاف مؤقت"
                : remaining < DURATIONS[timer.m]
                ? "كمّل"
                : "ابدأ"}
            </button>
            <button
              type="button"
              className="owl-btn"
              onClick={() => switchMode(timer.m)}
            >
              إعادة
            </button>
            <button
              type="button"
              className="owl-btn"
              onClick={() => advanceMode(false)}
            >
              تخطّي
            </button>
          </div>
          <p className="owl-pn" role="status">
            جلسات التركيز النهارده: {timer.n}
          </p>
        </div>
      )}
      <button
        ref={triggerBtnRef}
        type="button"
        className={`owl-pb${timer.end ? " on" : ""}`}
        aria-label="مؤقت بومودورو"
        title="مؤقت بومودورو"
        aria-expanded={isOpen}
        onClick={() => onToggle(!isOpen)}
      >
        {timer.end ? formatted : "⏱"}
      </button>
    </>
  );
}
