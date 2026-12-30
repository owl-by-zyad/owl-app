import { FormEvent, useEffect, useState } from "react";

const FLOATING_EMOJIS = [
  { emoji: "📚", top: "8%", left: "10%", delay: "0s" },
  { emoji: "💻", top: "10%", left: "82%", delay: "-0.6s" },
  { emoji: "🎨", top: "30%", left: "6%", delay: "-1.2s" },
  { emoji: "🚀", top: "28%", left: "86%", delay: "-1.8s" },
  { emoji: "✨", top: "52%", left: "12%", delay: "-2.4s" },
  { emoji: "🎯", top: "55%", left: "86%", delay: "-3s" },
  { emoji: "💡", top: "76%", left: "7%", delay: "-3.6s" },
  { emoji: "⏱️", top: "78%", left: "86%", delay: "-4.2s" },
  { emoji: "🎓", top: "90%", left: "28%", delay: "-4.8s" },
  { emoji: "⭐", top: "90%", left: "68%", delay: "-5.4s" },
];

interface WelcomeModalProps {
  isOpen: boolean;
  initialName: string;
  onSave: (name: string) => void;
  onClose: () => void;
}

export function WelcomeModal({
  isOpen,
  initialName,
  onSave,
  onClose,
}: WelcomeModalProps) {
  const [nameInput, setNameInput] = useState(initialName);

  useEffect(() => {
    if (isOpen) {
      setNameInput(initialName);
    }
  }, [isOpen, initialName]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim().slice(0, 30);
    if (!trimmed) return;
    onSave(trimmed);
  };

  return (
    <div
      className="owl-lg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lh"
    >
      <div className="emo" aria-hidden="true">
        {FLOATING_EMOJIS.map((item) => (
          <span
            key={item.emoji}
            style={{
              top: item.top,
              left: item.left,
              animationDelay: item.delay,
            }}
          >
            {item.emoji}
          </span>
        ))}
      </div>
      <form className="lcard" onSubmit={handleSubmit}>
        <div className="lowl" aria-hidden="true">
          🦉
        </div>
        <h2 id="lh">أهلًا بيك في OWL</h2>
        <p>اكتب اسمك ويلا نبدأ 👋</p>
        <input
          value={nameInput}
          onChange={(e) => setNameInput(e.target.value)}
          placeholder="اسمك"
          aria-label="اسمك"
          maxLength={30}
          required
          pattern=".*\S.*"
          autoComplete="given-name"
          autoFocus
        />
        <button type="submit" className="owl-lg-submit">
          دخول 🚀
        </button>
        <div>
          <button type="button" className="owl-lg-skip" onClick={onClose}>
            رجوع للواجهة
          </button>
        </div>
        <p>
          <small style={{ color: "#e9e2d2" }}>
            اسمك بيتحفظ على جهازك عشان نرحب بيك.
          </small>
        </p>
      </form>
    </div>
  );
}
