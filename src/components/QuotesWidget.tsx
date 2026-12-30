import { useCallback, useEffect, useRef, useState } from "react";
import { QUOTES } from "../data/owlData";

interface QuotesWidgetProps {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
}

interface DeckState {
  deck: number[];
  last: number;
}

function loadDeck(): DeckState {
  try {
    const raw = localStorage.getItem("qdeck");
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DeckState>;
      if (Array.isArray(parsed.deck)) {
        return {
          deck: parsed.deck.filter((i): i is number => Boolean(QUOTES[i])),
          last: typeof parsed.last === "number" ? parsed.last : -1,
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return { deck: [], last: -1 };
}

function pickNextQuote(current: DeckState): { next: DeckState; index: number } {
  let deck = [...current.deck];
  if (!deck.length) {
    deck = QUOTES.map((_, i) => i).sort(() => Math.random() - 0.5);
    if (deck[deck.length - 1] === current.last) {
      deck.reverse();
    }
  }
  const index = deck.pop() ?? 0;
  return { next: { deck, last: index }, index };
}

export function QuotesWidget({ isOpen, onToggle }: QuotesWidgetProps) {
  const [deckState, setDeckState] = useState<DeckState>(loadDeck);
  const triggerBtnRef = useRef<HTMLButtonElement | null>(null);

  const drawQuote = useCallback(() => {
    setDeckState((prev) => {
      const { next } = pickNextQuote(prev);
      try {
        localStorage.setItem("qdeck", JSON.stringify(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, []);

  const handleOpen = () => {
    drawQuote();
    onToggle(true);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onToggle(false);
        triggerBtnRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onToggle]);

  const activeQuote = QUOTES[deckState.last] ?? QUOTES[0];

  return (
    <>
      {isOpen && (
        <div
          className="owl-qc"
          role="dialog"
          aria-label="اقتباس من الكتب"
        >
          <div aria-live="polite">
            <p className="owl-qt">«{activeQuote[0]}»</p>
            <small className="owl-small" style={{ marginBottom: 12 }}>
              — {activeQuote[1]}
            </small>
          </div>
          <button type="button" className="owl-btn" onClick={drawQuote}>
            اقتباس تاني
          </button>
          <button
            type="button"
            className="owl-btn"
            onClick={() => {
              onToggle(false);
              triggerBtnRef.current?.focus();
            }}
          >
            إغلاق
          </button>
        </div>
      )}
      <button
        ref={triggerBtnRef}
        type="button"
        className="owl-qb"
        aria-label="اقتباس من الكتب"
        title="اقتباس من الكتب"
        aria-expanded={isOpen}
        onClick={handleOpen}
      >
        <svg
          viewBox="0 0 24 24"
          width="28"
          height="28"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 6c-2-1.6-5-2-9-1.5v14c4-.5 7-.1 9 1.5 2-1.6 5-2 9-1.5v-14c-4-.5-7-.1-9 1.5z" />
          <path d="M12 6v14" />
        </svg>
      </button>
    </>
  );
}
