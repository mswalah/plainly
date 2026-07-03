"use client";

interface JargonItem {
  term: string;
  definition: string;
}

export default function JargonList({
  items,
  contrastMode,
}: {
  items: JargonItem[];
  contrastMode: boolean;
}) {
  if (!items || items.length === 0) return null;

  return (
    <div className="mt-6">
      <h3
        className={`font-display text-sm uppercase tracking-wide mb-3 ${
          contrastMode ? "text-contrastInk" : "text-ink"
        }`}
      >
        Tricky words explained
      </h3>
      <div className="grid sm:grid-cols-2 gap-2">
        {items.map((item, i) => (
          <div
            key={i}
            className={`surface rounded-lg border px-4 py-3 ${
              contrastMode ? "border-[#34383d]" : "border-line bg-white"
            }`}
          >
            <p className="font-mono text-xs text-coral mb-1">{item.term}</p>
            <p className={`text-sm ${contrastMode ? "text-contrastInk" : "text-inkSoft"}`}>
              {item.definition}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
