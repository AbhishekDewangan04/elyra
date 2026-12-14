import { useEffect, useState } from "react";
import { lensGlow } from "@/lib/lenses";

function GlowLayer({ color, active }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      className="absolute inset-0 transition-opacity duration-[1200ms] ease-out"
      style={{
        opacity: active && shown ? 0.5 : 0,
        background: `radial-gradient(70% 50% at 50% 0%, ${color}, transparent 72%)`,
      }}
    />
  );
}

export default function AmbientGlow() {
  const [layers, setLayers] = useState([{ id: 0, color: lensGlow("general") }]);

  useEffect(() => {
    function onLens(event) {
      setLayers((prev) => {
        if (prev[prev.length - 1]?.color === lensGlow(event.detail)) return prev;
        return [...prev, { id: Date.now(), color: lensGlow(event.detail) }].slice(-2);
      });
    }
    window.addEventListener("elyra:lens", onLens);
    return () => window.removeEventListener("elyra:lens", onLens);
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {layers.map((layer, index) => (
        <GlowLayer key={layer.id} color={layer.color} active={index === layers.length - 1} />
      ))}
    </div>
  );
}