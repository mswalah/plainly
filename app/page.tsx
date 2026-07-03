"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { Sparkles, Loader2, History, Trash2 } from "lucide-react";
import ClaritySlider from "@/components/ClaritySlider";
import AccessibilityBar from "@/components/AccessibilityBar";
import JargonList from "@/components/JargonList";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import { READING_LEVELS, ReadingLevel } from "@/lib/levels";

interface JargonItem {
  term: string;
  definition: string;
}

interface HistoryEntry {
  id: string;
  original: string;
  plain: string;
  level: ReadingLevel;
  timestamp: number;
}

const SAMPLES: { label: string; text: string }[] = [
  {
    label: "Medical form",
    text: "The patient is advised that nonadherence to the prescribed anticoagulant regimen may precipitate a thromboembolic event. Discontinuation of the medication without consulting the attending physician is contraindicated and may result in adverse cardiovascular sequelae.",
  },
  {
    label: "Lease notice",
    text: "Tenant shall be deemed in default hereunder if rent remains unpaid for a period exceeding five (5) business days following the due date stipulated in Section 4.2, whereupon Landlord may, at its sole discretion, pursue remedies including but not limited to termination of tenancy.",
  },
  {
    label: "Government letter",
    text: "Pursuant to Section 12(b) of the applicable statute, failure to remit the outstanding assessment within thirty (30) calendar days of the date of this notice shall result in the accrual of statutory penalties and may subject the recipient to further enforcement action.",
  },
];

export default function HomePage() {
  const [inputText, setInputText] = useState("");
  const [plainText, setPlainText] = useState("");
  const [jargon, setJargon] = useState<JargonItem[]>([]);
  const [level, setLevel] = useState<ReadingLevel>("everyday");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [fontSizeStep, setFontSizeStep] = useState(1);
  const [dyslexicFont, setDyslexicFont] = useState(false);
  const [contrastMode, setContrastMode] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Scroll progress bar
  const { scrollYProgress } = useScroll();
  const progressScaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem("plainly-history");
      if (saved) setHistory(JSON.parse(saved));
    } catch {
      // ignore corrupted local storage
    }
  }, []);

  const saveToHistory = (entry: HistoryEntry) => {
    const updated = [entry, ...history].slice(0, 10);
    setHistory(updated);
    try {
      localStorage.setItem("plainly-history", JSON.stringify(updated));
    } catch {
      // storage full or unavailable, fail silently
    }
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("plainly-history");
  };

  const handleSimplify = async () => {
    if (!inputText.trim()) {
      setError("Paste some text first.");
      return;
    }
    setError("");
    setLoading(true);
    setPlainText("");
    setJargon([]);

    try {
      const res = await fetch("/api/simplify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: inputText, level }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        setLoading(false);
        return;
      }

      setPlainText(data.plainText);
      setJargon(data.jargon || []);
      saveToHistory({
        id: crypto.randomUUID(),
        original: inputText,
        plain: data.plainText,
        level,
        timestamp: Date.now(),
      });
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReadAloud = () => {
    if (!plainText) return;
    const utterance = new SpeechSynthesisUtterance(plainText);
    utterance.rate = 0.95;
    utterance.onend = () => setIsSpeaking(false);
    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  const handleStopReading = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const loadFromHistory = (entry: HistoryEntry) => {
    setInputText(entry.original);
    setPlainText(entry.plain);
    setLevel(entry.level);
    setShowHistory(false);
  };

  return (
    <main
      className={`min-h-screen transition-colors duration-200 ${
        contrastMode ? "contrast-mode" : "bg-paper"
      }`}
    >
      {/* Scroll progress indicator */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[2px] bg-honey origin-left z-50"
        style={{ scaleX: progressScaleX }}
      />

      {/* Header */}
      <header className="max-w-5xl mx-auto px-6 pt-8 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-honey flex items-center justify-center">
            <Sparkles size={16} className="text-ink" />
          </div>
          <span className={`font-display font-semibold text-lg ${contrastMode ? "text-contrastInk" : "text-ink"}`}>
            Plainly
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShowHistory(!showHistory)}
          className={`flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-full border ${
            contrastMode ? "border-[#34383d] text-contrastInk" : "border-line text-inkSoft"
          }`}
        >
          <History size={14} />
          History
        </button>
      </header>

      {/* History drawer */}
      {showHistory && (
        <div className="max-w-5xl mx-auto px-6 mb-4">
          <div className={`surface rounded-xl border p-4 ${contrastMode ? "border-[#34383d]" : "border-line bg-white"}`}>
            <div className="flex items-center justify-between mb-2">
              <h2 className={`font-display text-sm font-semibold ${contrastMode ? "text-contrastInk" : "text-ink"}`}>
                Recent simplifications
              </h2>
              {history.length > 0 && (
                <button onClick={clearHistory} className="flex items-center gap-1 text-xs text-coral">
                  <Trash2 size={12} /> Clear
                </button>
              )}
            </div>
            {history.length === 0 ? (
              <p className={`text-sm ${contrastMode ? "muted" : "text-inkSoft"}`}>
                Nothing here yet. Simplify some text and it'll show up for quick access later.
              </p>
            ) : (
              <ul className="space-y-1">
                {history.map((h) => (
                  <li key={h.id}>
                    <button
                      onClick={() => loadFromHistory(h)}
                      className={`text-left text-sm w-full truncate px-2 py-1.5 rounded hover:bg-honey/10 ${
                        contrastMode ? "text-contrastInk" : "text-ink"
                      }`}
                    >
                      {h.original.slice(0, 90)}{h.original.length > 90 ? "…" : ""}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-6 pb-10 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className={`font-display font-semibold text-4xl sm:text-5xl tracking-tight leading-[1.1] ${
            contrastMode ? "text-contrastInk" : "text-ink"
          }`}
        >
          Confusing text,
          <br />
          made <span className="text-honeyDark">clear</span>.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className={`mt-4 max-w-xl mx-auto text-base sm:text-lg ${contrastMode ? "muted" : "text-inkSoft"}`}
        >
          Paste a medical form, lease, or government letter. Plainly rewrites it in
          plain language, reads it aloud, and explains the tricky words, without
          losing a single date, deadline, or dollar amount.
        </motion.p>
      </section>

      {/* Demo */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <motion.div
          className={`surface rounded-2xl border p-5 sm:p-7 shadow-soft ${contrastMode ? "border-[#34383d]" : "border-line bg-white"}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.2, ease: [0.23, 1, 0.32, 1] }}
        >
          {/* Reading level + samples */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex flex-wrap gap-2">
              {(Object.keys(READING_LEVELS) as ReadingLevel[]).map((key) => (
                <button
                  key={key}
                  onClick={() => setLevel(key)}
                  aria-pressed={level === key}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                    level === key
                      ? "bg-teal text-white border-teal"
                      : contrastMode
                      ? "border-[#34383d] text-contrastInk"
                      : "border-line text-inkSoft hover:bg-ink/5"
                  }`}
                >
                  {READING_LEVELS[key].label}
                </button>
              ))}
            </div>
            <div className="flex gap-2 flex-wrap">
              {SAMPLES.map((s) => (
                <button
                  key={s.label}
                  onClick={() => setInputText(s.text)}
                  className={`text-xs font-mono px-2.5 py-1 rounded-full border ${
                    contrastMode ? "border-[#34383d] text-contrastInk" : "border-line text-inkSoft hover:bg-ink/5"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Paste dense or confusing text here…"
            rows={5}
            className={`w-full rounded-xl border p-4 text-base leading-relaxed resize-none focus:outline-none ${
              contrastMode
                ? "bg-[#16191c] border-[#34383d] text-contrastInk"
                : "bg-paper border-line text-ink"
            }`}
          />

          {error && (
            <p role="alert" className="text-coral text-sm mt-2">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between mt-3">
            <span className={`text-xs ${contrastMode ? "muted" : "text-inkSoft"}`}>
              {inputText.length} / 6000 characters
            </span>
            <motion.button
              onClick={handleSimplify}
              disabled={loading}
              whileTap={loading ? {} : { scale: 0.96 }}
              whileHover={loading ? {} : { scale: 1.03 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className={`relative flex items-center gap-2 text-ink font-semibold px-5 py-2.5 rounded-full overflow-hidden transition-colors disabled:cursor-not-allowed ${
                loading ? "bg-honey/70" : "bg-honey hover:bg-honeyDark"
              }`}
            >
              {/* Ripple sweep when loading */}
              {loading && (
                <motion.span
                  className="absolute inset-0 bg-white/20"
                  initial={{ x: "-100%" }}
                  animate={{ x: "200%" }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
                />
              )}
              <span className="relative flex items-center gap-2">
                {loading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Sparkles size={16} />
                )}
                {loading ? "Clarifying…" : "Make it plain"}
              </span>
            </motion.button>
          </div>

          {/* Accessibility bar */}
          <div className="mt-6 pt-5 border-t border-line/50">
            <AccessibilityBar
              fontSizeStep={fontSizeStep}
              setFontSizeStep={setFontSizeStep}
              dyslexicFont={dyslexicFont}
              setDyslexicFont={setDyslexicFont}
              contrastMode={contrastMode}
              setContrastMode={setContrastMode}
              onReadAloud={handleReadAloud}
              onStopReading={handleStopReading}
              isSpeaking={isSpeaking}
              hasPlainText={!!plainText}
            />
          </div>

          {/* Clarity slider / loading skeleton */}
          {loading ? (
            <LoadingSkeleton contrastMode={contrastMode} />
          ) : (
            <motion.div
              className="mt-6"
              key={plainText}
              initial={plainText ? { opacity: 0, y: 6 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              <ClaritySlider
                original={inputText}
                plain={plainText}
                fontSizeStep={fontSizeStep}
                dyslexicFont={dyslexicFont}
                contrastMode={contrastMode}
              />
            </motion.div>
          )}

          {!loading && <JargonList items={jargon} contrastMode={contrastMode} />}
        </motion.div>
      </section>

      {/* Why it matters */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <div className="grid sm:grid-cols-3 gap-6">
          {[
            {
              title: "1 in 5 adults",
              body: "read below a 5th-grade level, making routine medical and legal paperwork genuinely hard to act on.",
            },
            {
              title: "Every word counts",
              body: "Plainly never drops dates, dollar amounts, or obligations. It simplifies the language, not the meaning.",
            },
            {
              title: "Built to be used",
              body: "Read-aloud, dyslexia-friendly type, and high contrast mode are first-class, not afterthoughts.",
            },
          ].map((card, i) => (
            <motion.div
              key={card.title}
              className="text-left"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.1, ease: [0.23, 1, 0.32, 1] }}
            >
              <p className={`font-display font-semibold text-2xl ${contrastMode ? "text-contrastInk" : "text-ink"}`}>
                {card.title}
              </p>
              <p className={`mt-1.5 text-sm ${contrastMode ? "muted" : "text-inkSoft"}`}>{card.body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className={`max-w-5xl mx-auto px-6 pb-10 text-xs ${contrastMode ? "muted" : "text-inkSoft"}`}>
         Plainly does not provide legal or medical
        advice — it makes existing text easier to read.
      </footer>
    </main>
  );
}
