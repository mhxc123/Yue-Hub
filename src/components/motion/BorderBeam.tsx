import React, { useEffect, useId, useRef } from 'react';

// Effect 05 — Variant B: Uniform-Speed SVG Perimeter Border Beam
interface SvgBorderBeamProps {
  radius?: number;
  durationSec?: number;
  strokeWidth?: number;
  className?: string;
}

export const SvgBorderBeam: React.FC<SvgBorderBeamProps> = ({
  radius = 16,
  durationSec = 4.2,
  strokeWidth = 1.8,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [size, setSize] = React.useState<{ w: number; h: number }>({ w: 0, h: 0 });

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const update = () => {
      const r = svg.getBoundingClientRect();
      setSize({ w: Math.max(0, Math.round(r.width)), h: Math.max(0, Math.round(r.height)) });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(svg);
    return () => ro.disconnect();
  }, []);

  const rw = Math.max(0, size.w - 2);
  const rh = Math.max(0, size.h - 2);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full overflow-visible ${className}`}
    >
      <defs>
        <linearGradient id={`beam-cyan-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.08" />
          <stop offset="82%" stopColor="#38bdf8" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#e0f2fe" stopOpacity="1" />
        </linearGradient>
        <linearGradient id={`beam-violet-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.08" />
          <stop offset="82%" stopColor="#c084fc" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#f5d0fe" stopOpacity="1" />
        </linearGradient>
      </defs>
      {rw > 10 && rh > 10 && (
        <>
          <rect
            x="1"
            y="1"
            width={rw}
            height={rh}
            rx={radius}
            ry={radius}
            fill="none"
            stroke={`url(#beam-cyan-${uid})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray="14 86"
            style={{
              animation: `yue-beam-orbit ${durationSec}s linear infinite`,
            }}
          />
          <rect
            x="1"
            y="1"
            width={rw}
            height={rh}
            rx={radius}
            ry={radius}
            fill="none"
            stroke={`url(#beam-violet-${uid})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray="14 86"
            style={{
              animation: `yue-beam-orbit ${durationSec}s linear infinite`,
              animationDelay: `${-durationSec / 2}s`,
            }}
          />
        </>
      )}
    </svg>
  );
};

// Effect 05 — Variant C: Canvas Cyber Laser + Tangent Sparks Frame
interface CyberLaserCardProps {
  darkMode: boolean;
  reducedMotion?: boolean;
  children: React.ReactNode;
  className?: string;
}

export const CyberLaserCard: React.FC<CyberLaserCardProps> = ({
  darkMode,
  reducedMotion = false,
  children,
  className = '',
}) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (reducedMotion) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let pts: Array<{ x: number; y: number }> = [];
    const sparks: Array<{ x: number; y: number; vx: number; vy: number; life: number; hue: number }> = [];
    let W = 0;
    let H = 0;

    const rebuildPath = () => {
      const rect = wrap.getBoundingClientRect();
      W = Math.max(120, Math.round(rect.width));
      H = Math.max(80, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const pad = 2;
      const rw = W - pad * 2;
      const rh = H - pad * 2;
      const r = 16;
      pts = [];

      const addLine = (x1: number, y1: number, x2: number, y2: number, steps: number) => {
        for (let i = 0; i < steps; i++) {
          const t = i / steps;
          pts.push({ x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t });
        }
      };
      const addArc = (cx: number, cy: number, a0: number, a1: number, steps: number) => {
        for (let i = 0; i < steps; i++) {
          const a = a0 + ((a1 - a0) * i) / steps;
          pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
        }
      };
      addLine(pad + r, pad, pad + rw - r, pad, 80);
      addArc(pad + rw - r, pad + r, -Math.PI / 2, 0, 14);
      addLine(pad + rw, pad + r, pad + rw, pad + rh - r, 40);
      addArc(pad + rw - r, pad + rh - r, 0, Math.PI / 2, 14);
      addLine(pad + rw - r, pad + rh, pad + r, pad + rh, 80);
      addArc(pad + r, pad + rh - r, Math.PI / 2, Math.PI, 14);
      addLine(pad, pad + rh - r, pad, pad + r, 40);
      addArc(pad + r, pad + r, Math.PI, Math.PI * 1.5, 14);
    };

    rebuildPath();
    const ro = new ResizeObserver(rebuildPath);
    ro.observe(wrap);

    let head = 0;
    let rafId = 0;
    let last = performance.now();
    let inView = true;

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(wrap);

    const drawBeam = (idxFloat: number, hue: number) => {
      const N = pts.length;
      if (N < 50 || !Number.isFinite(idxFloat)) return;
      const tailLen = Math.min(42, N - 2);
      const headIdx = ((Math.floor(idxFloat) % N) + N) % N;
      for (let i = 0; i < tailLen; i++) {
        const p1 = pts[((headIdx - i) % N + N) % N];
        const p2 = pts[((headIdx - i - 1) % N + N) % N];
        if (!p1 || !p2) continue;
        const frac = 1 - i / tailLen;
        ctx.strokeStyle = `hsla(${hue}, 95%, ${darkMode ? 62 + frac * 30 : 48 + frac * 18}%, ${frac * frac * (darkMode ? 0.95 : 0.78)})`;
        ctx.lineWidth = 1.2 + frac * 2.4;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
      const hp = pts[headIdx];
      const prev = pts[((headIdx - 2) % N + N) % N];
      if (!hp || !prev) return;
      ctx.save();
      ctx.fillStyle = darkMode ? '#ffffff' : `hsl(${hue}, 95%, 52%)`;
      ctx.shadowColor = `hsl(${hue}, 100%, 60%)`;
      ctx.shadowBlur = darkMode ? 12 : 8;
      ctx.beginPath();
      ctx.arc(hp.x, hp.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (Math.random() < 0.45 && sparks.length < 48) {
        const tx = hp.x - prev.x;
        const ty = hp.y - prev.y;
        sparks.push({
          x: hp.x,
          y: hp.y,
          vx: -tx * 14 + (Math.random() - 0.5) * 32,
          vy: -ty * 14 + (Math.random() - 0.5) * 32,
          life: 1,
          hue,
        });
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      if (!inView || document.hidden) {
        rafId = requestAnimationFrame(loop);
        return;
      }
      const N = pts.length;
      if (N > 0) {
        head = (head + (N * dt) / 2.6) % N;
        ctx.clearRect(0, 0, W, H);
        drawBeam(head, 195);
        drawBeam((head + N / 2) % N, 290);

        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.life -= dt * 2.6;
          if (s.life <= 0) {
            sparks.splice(i, 1);
          } else {
            ctx.fillStyle = `hsla(${s.hue}, 95%, ${darkMode ? 72 : 52}%, ${s.life})`;
            ctx.fillRect(s.x, s.y, 2, 2);
          }
        }
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, [darkMode, reducedMotion]);

  return (
    <div ref={wrapRef} className={`relative rounded-2xl ${className}`}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-20 rounded-2xl"
      />
      {children}
    </div>
  );
};
