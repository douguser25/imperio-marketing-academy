import { memo, useEffect, useRef } from "react";
import { BookOpen, Sparkles, TrendingUp } from "lucide-react";

// Deterministic particle layout so server and browser render the same markup.
const PARTICLES = Array.from({ length: 26 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  return {
    left: `${(r(1) * 100).toFixed(2)}%`,
    size: 2 + Math.round(r(2) * 3),
    duration: 9 + r(3) * 10,
    delay: -r(4) * 18,
    drift: `${Math.round((r(5) - 0.5) * 120)}px`,
  };
});

/** Animated crown, glowing rings, floating icons and gold particles. Pure CSS motion + light pointer parallax. */
export const HeroScene = memo(function HeroScene() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        el.style.setProperty("--px", `${(x * 24).toFixed(1)}px`);
        el.style.setProperty("--py", `${(y * 18).toFixed(1)}px`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* Particles */}
      <div className="absolute inset-0">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className="scene-particle"
            style={{
              left: p.left,
              width: p.size,
              height: p.size,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              ["--drift" as string]: p.drift,
            }}
          />
        ))}
      </div>

      {/* Floating 3D glass panels at different depths (desktop) */}
      <div
        className="hero-stage absolute inset-y-0 right-0 hidden w-[52%] transition-transform duration-300 ease-out lg:block"
        style={{ transform: "translate3d(var(--px,0), var(--py,0), 0)" }}
      >
        <div className="relative h-full w-full" style={{ transformStyle: "preserve-3d", transform: "rotateY(-14deg) rotateX(6deg)" }}>
          {/* AI assistant panel — front */}
          <div className="hero-panel left-[4%] top-[50%] w-64 p-4" style={{ transform: "translateZ(120px)" }}>
            <div className="flex items-center gap-2">
              <span className="icon-3d grid h-8 w-8 place-items-center rounded-lg"><Sparkles className="h-4 w-4" /></span>
              <div>
                <p className="text-xs font-semibold">Assistente IA</p>
                <p className="text-[10px] text-primary">online · tira suas dúvidas</p>
              </div>
            </div>
            <p className="mt-3 rounded-xl rounded-tl-sm bg-primary/15 p-2.5 text-[11px] leading-snug text-foreground/90">
              O que é funil de vendas?
            </p>
            <p className="mt-2 rounded-xl rounded-tr-sm border border-border bg-background/60 p-2.5 text-[11px] leading-snug text-muted-foreground">
              É o caminho que a pessoa percorre: descobre, considera e decide…
            </p>
          </div>

          {/* Progress panel — back */}
          <div className="hero-panel right-[6%] top-[66%] w-52 p-4" style={{ transform: "translateZ(40px)", animationDelay: "-3s" }}>
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold">Seu progresso</p>
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-3 flex h-16 items-end gap-1.5">
              {[30, 45, 40, 62, 70, 88].map((h, i) => (
                <span key={i} className="icon-3d flex-1 rounded-t-sm" style={{ height: `${h}%` }} />
              ))}
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full w-[68%] bg-gold" />
            </div>
          </div>

          {/* Lesson chip — mid */}
          <div className="hero-panel right-[10%] top-[14%] flex items-center gap-2 px-3 py-2" style={{ transform: "translateZ(80px)", animationDelay: "-5s" }}>
            <span className="icon-3d grid h-7 w-7 place-items-center rounded-md"><BookOpen className="h-3.5 w-3.5" /></span>
            <p className="text-[11px] font-medium">Aula concluída <span className="text-primary">+1</span></p>
          </div>
        </div>
      </div>
    </div>
  );
});
