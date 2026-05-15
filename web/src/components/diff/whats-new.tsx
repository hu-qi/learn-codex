"use client";

interface WhatsNewProps {
  diff: {
    newClasses: string[];
    newFunctions: string[];
    newTools: string[];
    locDelta: number;
  };
}

export function WhatsNew({ diff }: WhatsNewProps) {
  const cards = [
    { label: "New Classes", items: diff.newClasses, color: "#3B82F6" },
    { label: "New Tools", items: diff.newTools, color: "#10B981" },
    { label: "New Functions", items: diff.newFunctions, color: "#8B5CF6" },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-lg border border-[var(--color-border)] p-3">
            <h4 className="text-sm font-semibold" style={{ color: card.color }}>{card.label}</h4>
            <div className="mt-2 flex flex-wrap gap-1">
              {card.items.length > 0 ? (
                card.items.map((item) => (
                  <code key={item} className="rounded bg-[var(--color-border)] px-1.5 py-0.5 text-xs">{item}</code>
                ))
              ) : (
                <span className="text-xs text-[var(--color-muted)]">—</span>
              )}
            </div>
          </div>
        ))}
        <div className="rounded-lg border border-[var(--color-border)] p-3">
          <h4 className="text-sm font-semibold" style={{ color: "#F59E0B" }}>LOC Delta</h4>
          <p className="mt-2 text-lg font-bold" style={{ color: diff.locDelta > 0 ? "#10B981" : "#EF4444" }}>
            {diff.locDelta > 0 ? "+" : ""}{diff.locDelta}
          </p>
        </div>
      </div>
    </div>
  );
}
