import { LENSES } from "@/lib/lenses";

const SELECT =
  "rounded-full border border-line bg-surface px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft focus:outline-none";

export default function ComposerModes({
  lensId,
  blend,
  blendLens,
  onBlendLensChange,
  blendWeight,
  onBlendWeightChange,
  council,
  councilLenses,
  onCouncilLensesChange,
  customLenses,
}) {
  if (!blend && !council) return null;
  const options = [...LENSES, ...customLenses];

  return (
    <div className="mb-2 space-y-2 rounded-xl border border-line bg-surface-2/60 px-2.5 py-2">
      {blend && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="mono-label">Blend</span>
          <select
            aria-label="Second lens"
            value={blendLens}
            onChange={(event) => onBlendLensChange(event.target.value)}
            className={SELECT}
          >
            <option value="">with…</option>
            {options
              .filter((lens) => lens.id !== lensId)
              .map((lens) => (
                <option key={lens.id} value={lens.id}>
                  {lens.name}
                </option>
              ))}
          </select>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={blendWeight}
            onChange={(event) => onBlendWeightChange(Number(event.target.value))}
            aria-label="Blend weight"
            className="h-1 min-w-[110px] flex-1 accent-[hsl(var(--brand-1))]"
          />
          <span className="font-mono text-[10px] text-ink-muted">{blendWeight}% primary</span>
        </div>
      )}

      {council && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="mono-label">Council</span>
          {councilLenses.map((id, index) => (
            <select
              key={index}
              aria-label={`Council lens ${index + 1}`}
              value={id}
              onChange={(event) =>
                onCouncilLensesChange(councilLenses.map((value, i) => (i === index ? event.target.value : value)))
              }
              className={SELECT}
            >
              {options.map((lens) => (
                <option key={lens.id} value={lens.id}>
                  {lens.name}
                </option>
              ))}
            </select>
          ))}
          <span className="text-[11px] text-ink-muted">Three answers, then a verdict.</span>
        </div>
      )}
    </div>
  );
}