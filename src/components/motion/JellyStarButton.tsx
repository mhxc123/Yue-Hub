import React, { useEffect, useRef } from 'react';
import { Star } from 'lucide-react';

// Effect 06 — Variant B: Hold-to-Charge Volume-Preserving Jelly Star + Golden Particle Burst
interface JellyStarButtonProps {
  active: boolean;
  onToggle: () => void;
  className?: string;
  size?: number;
  title?: string;
}

export const JellyStarButton: React.FC<JellyStarButtonProps> = ({
  active,
  onToggle,
  className = '',
  size = 16,
  title,
}) => {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const iconRef = useRef<HTMLSpanElement | null>(null);
  const pressingRef = useRef(false);
  const pressStartRef = useRef(0);
  const handledByPointerRef = useRef(false);
  const animRef = useRef<{ start: number; peak1: number; peak2: number } | null>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const tick = (now: number) => {
      const el = iconRef.current;
      if (el) {
        if (pressingRef.current) {
          const held = Math.min(1, (now - pressStartRef.current) / 650);
          const sy = 1 - held * 0.36;
          const sx = 1 / sy; // Volume conservation: scaleX * scaleY = 1
          el.style.transform = `translateY(${(1 - sy) * 6}px) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
        } else if (animRef.current) {
          const elapsed = (now - animRef.current.start) / 1000;
          const t1 = 0.42;
          const t2 = 0.18;
          const tSettle = 0.2;
          const { peak1, peak2 } = animRef.current;

          if (elapsed < t1) {
            const u = elapsed / t1;
            const y = -4 * peak1 * u * (1 - u);
            const sy = 1 + Math.abs(1 - 2 * u) * 0.24;
            el.style.transform = `translateY(${y.toFixed(1)}px) scale(${(1 / sy).toFixed(3)}, ${sy.toFixed(3)})`;
          } else if (elapsed < t1 + t2) {
            const u = (elapsed - t1) / t2;
            if (u < 0.2) {
              const s = Math.sin((u / 0.2) * Math.PI);
              const sy = 1 - s * 0.2;
              el.style.transform = `translateY(0px) scale(${(1 / sy).toFixed(3)}, ${sy.toFixed(3)})`;
            } else {
              const v = (u - 0.2) / 0.8;
              const y = -4 * peak2 * v * (1 - v);
              const sy = 1 + Math.abs(1 - 2 * v) * 0.1;
              el.style.transform = `translateY(${y.toFixed(1)}px) scale(${(1 / sy).toFixed(3)}, ${sy.toFixed(3)})`;
            }
          } else if (elapsed < t1 + t2 + tSettle) {
            const u = (elapsed - t1 - t2) / tSettle;
            const damp = Math.exp(-5 * u) * Math.sin(u * Math.PI * 3);
            const sy = 1 - damp * 0.12;
            el.style.transform = `translateY(0px) scale(${(1 / sy).toFixed(3)}, ${sy.toFixed(3)})`;
          } else {
            el.style.transform = 'translateY(0px) scale(1, 1)';
            animRef.current = null;
          }
        }
      }
      if (pressingRef.current || animRef.current) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = 0;
      }
    };

    const startLoop = () => {
      if (!rafRef.current) rafRef.current = requestAnimationFrame(tick);
    };

    const btn = btnRef.current;
    if (!btn) return;

    const onDown = (e: PointerEvent) => {
      e.stopPropagation();
      pressingRef.current = true;
      animRef.current = null;
      pressStartRef.current = performance.now();
      startLoop();
    };

    const spawnBurst = () => {
      const count = 8;
      for (let i = 0; i < count; i++) {
        const dot = document.createElement('span');
        const ang = (i / count) * Math.PI * 2;
        const dist = 16 + Math.random() * 14;
        dot.style.cssText = `
          position:absolute;width:4px;height:4px;border-radius:9999px;
          background:${i % 2 ? '#f59e0b' : '#fde047'};pointer-events:none;
          left:50%;top:50%;transform:translate(-50%,-50%);
          transition:transform 420ms cubic-bezier(0.16,1,0.3,1), opacity 420ms ease;
        `;
        btn.appendChild(dot);
        requestAnimationFrame(() => {
          dot.style.transform = `translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist - 10}px) scale(0.2)`;
          dot.style.opacity = '0';
        });
        window.setTimeout(() => dot.remove(), 450);
      }
    };

    const onUp = (e: PointerEvent) => {
      if (!pressingRef.current) return;
      e.stopPropagation();
      pressingRef.current = false;
      handledByPointerRef.current = true;
      const held = Math.min(1, (performance.now() - pressStartRef.current) / 650);
      const mult = 0.65 + held * 1.1;
      animRef.current = {
        start: performance.now(),
        peak1: 18 * mult,
        peak2: 5 * mult,
      };
      if (!active) spawnBurst();
      onToggle();
      startLoop();
    };

    const onCancel = () => {
      pressingRef.current = false;
    };

    btn.addEventListener('pointerdown', onDown);
    btn.addEventListener('pointerup', onUp);
    btn.addEventListener('pointercancel', onCancel);
    btn.addEventListener('pointerleave', onCancel);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      btn.removeEventListener('pointerdown', onDown);
      btn.removeEventListener('pointerup', onUp);
      btn.removeEventListener('pointercancel', onCancel);
      btn.removeEventListener('pointerleave', onCancel);
    };
  }, [active, onToggle]);

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        if (handledByPointerRef.current) {
          handledByPointerRef.current = false;
          return;
        }
        onToggle();
      }}
      className={`relative inline-flex items-center justify-center select-none cursor-pointer ${className}`}
      title={title ?? (active ? '取消收藏' : '加入收藏')}
      aria-label={title ?? (active ? '取消收藏' : '加入收藏')}
    >
      <span
        ref={iconRef}
        className="inline-flex items-center justify-center origin-bottom will-change-transform"
      >
        <Star
          style={{ width: size, height: size }}
          className={active ? 'fill-amber-500 text-amber-500' : ''}
        />
      </span>
    </button>
  );
};
