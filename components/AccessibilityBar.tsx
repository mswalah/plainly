"use client";

import { Volume2, Square, Type, Contrast, Minus, Plus } from "lucide-react";

interface AccessibilityBarProps {
  fontSizeStep: number;
  setFontSizeStep: (n: number) => void;
  dyslexicFont: boolean;
  setDyslexicFont: (b: boolean) => void;
  contrastMode: boolean;
  setContrastMode: (b: boolean) => void;
  onReadAloud: () => void;
  onStopReading: () => void;
  isSpeaking: boolean;
  hasPlainText: boolean;
}

export default function AccessibilityBar({
  fontSizeStep,
  setFontSizeStep,
  dyslexicFont,
  setDyslexicFont,
  contrastMode,
  setContrastMode,
  onReadAloud,
  onStopReading,
  isSpeaking,
  hasPlainText,
}: AccessibilityBarProps) {
  const pillBase =
    "flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium border transition-colors";

  const inactive = contrastMode
    ? "border-[#34383d] text-contrastInk hover:bg-[#16191c]"
    : "border-line text-ink hover:bg-ink/5";

  const active = "border-honey bg-honey text-ink";

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="toolbar"
      aria-label="Accessibility settings"
    >
      <div className={`flex items-center gap-1 rounded-full border ${contrastMode ? "border-[#34383d]" : "border-line"} px-1 py-1`}>
        <button
          type="button"
          onClick={() => setFontSizeStep(Math.max(0, fontSizeStep - 1))}
          aria-label="Decrease text size"
          className={`p-1.5 rounded-full ${inactive}`}
        >
          <Minus size={14} />
        </button>
        <Type size={14} className={contrastMode ? "text-contrastInk" : "text-inkSoft"} aria-hidden="true" />
        <button
          type="button"
          onClick={() => setFontSizeStep(Math.min(3, fontSizeStep + 1))}
          aria-label="Increase text size"
          className={`p-1.5 rounded-full ${inactive}`}
        >
          <Plus size={14} />
        </button>
      </div>

      <button
        type="button"
        onClick={() => setDyslexicFont(!dyslexicFont)}
        aria-pressed={dyslexicFont}
        className={`${pillBase} ${dyslexicFont ? active : inactive}`}
      >
        Dyslexia-friendly font
      </button>

      <button
        type="button"
        onClick={() => setContrastMode(!contrastMode)}
        aria-pressed={contrastMode}
        className={`${pillBase} ${contrastMode ? active : inactive}`}
      >
        <Contrast size={14} />
        High contrast
      </button>

      {!isSpeaking ? (
        <button
          type="button"
          onClick={onReadAloud}
          disabled={!hasPlainText}
          className={`${pillBase} ${inactive} disabled:opacity-40 disabled:cursor-not-allowed`}
        >
          <Volume2 size={14} />
          Read aloud
        </button>
      ) : (
        <button type="button" onClick={onStopReading} className={`${pillBase} ${active}`}>
          <Square size={14} />
          Stop
        </button>
      )}
    </div>
  );
}
