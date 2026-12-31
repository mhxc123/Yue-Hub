import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, ExternalLink, RotateCw, Globe, Monitor } from 'lucide-react';

const PROD_GAME_URL = 'https://garden.172917.xyz/?v=59';
const LOCAL_GAME_URL = 'http://localhost:8765/?v=59';

export const GameGardenDefense: React.FC = () => {
  const isLocalHost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  const [useLocal, setUseLocal] = useState<boolean>(false);
  const [reloadKey, setReloadKey] = useState<number>(0);
  const [loaded, setLoaded] = useState<boolean>(false);
  const [cssFullscreen, setCssFullscreen] = useState<boolean>(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const activeUrl = useLocal ? LOCAL_GAME_URL : PROD_GAME_URL;

  // 绝不让全屏黑幕卡死：收到游戏 DOMContentLoaded 消息或最多 2.5 秒后自动掀开遮罩
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.data && e.data.type === 'PVZ_READY') setLoaded(true);
    };
    window.addEventListener('message', onMsg);
    const fallback = window.setTimeout(() => setLoaded(true), 2500);
    return () => {
      window.removeEventListener('message', onMsg);
      window.clearTimeout(fallback);
    };
  }, [activeUrl, reloadKey]);

  const handleFullscreen = () => {
    const el = stageRef.current;
    if (!el) return;
    if (cssFullscreen) {
      setCssFullscreen(false);
      return;
    }
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
      return;
    }
    if (typeof el.requestFullscreen === 'function') {
      el.requestFullscreen()
        .then(() => {
          const ori = (screen as unknown as { orientation?: { lock?: (mode: string) => Promise<void> } }).orientation;
          if (ori && typeof ori.lock === 'function') {
            ori.lock('landscape').catch(() => {});
          }
        })
        .catch(() => {
          // iPhone Safari 等不支持 div Fullscreen API 时自动降级为满屏覆盖模式
          setCssFullscreen(true);
        });
    } else {
      setCssFullscreen(true);
    }
  };

  const handleReload = () => {
    setLoaded(false);
    setReloadKey((k) => k + 1);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      {/* 顶部控制栏 */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200/80 bg-white/80 px-4 py-3 shadow-sm backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-100 text-2xl dark:bg-lime-500/20">
            🌻
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                花园防线：重制版
              </h2>
              <span className="rounded-full bg-lime-100 px-2 py-0.5 text-[11px] font-semibold text-lime-700 dark:bg-lime-500/20 dark:text-lime-300">
                独立托管 · 同人学习版
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              152 株手绘植物 · 40 种敌人 · 昼/夜/泳池/浓雾/屋顶 · 杂交融合与自由沙盒
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isLocalHost && (
            <button
              type="button"
              onClick={() => {
                setLoaded(false);
                setUseLocal((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
              title="切换在线托管版或本地 8765 预览服务"
            >
              {useLocal ? <Monitor className="h-3.5 w-3.5" /> : <Globe className="h-3.5 w-3.5" />}
              {useLocal ? '本地 :8765' : '在线版'}
            </button>
          )}
          <button
            type="button"
            onClick={handleReload}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
          >
            <RotateCw className="h-3.5 w-3.5" />
            重载
          </button>
          <button
            type="button"
            onClick={handleFullscreen}
            className="inline-flex items-center gap-1.5 rounded-xl bg-lime-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-lime-700"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            全屏游玩
          </button>
          <a
            href={activeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            新窗口
          </a>
        </div>
      </div>

      {/* 16:9 游戏独立沙箱舞台（iPhone 自动支持满屏覆盖全屏） */}
      <div
        ref={stageRef}
        className={
          cssFullscreen
            ? 'fixed inset-0 z-[9999] flex items-center justify-center bg-[#0d180a]'
            : 'relative w-full overflow-hidden rounded-2xl border border-zinc-200/80 bg-[#0d180a] shadow-lg dark:border-zinc-800'
        }
        style={cssFullscreen ? { height: '100dvh', width: '100vw' } : { aspectRatio: '16 / 9' }}
      >
        {cssFullscreen && (
          <button
            type="button"
            onClick={() => setCssFullscreen(false)}
            className="fixed right-3 top-3 z-[10000] inline-flex items-center gap-1 rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur border border-white/20 shadow-lg"
            style={{ top: 'max(12px, env(safe-area-inset-top))', right: 'max(12px, env(safe-area-inset-right))' }}
          >
            <Minimize2 className="h-3.5 w-3.5" />
            退出全屏
          </button>
        )}
        {!loaded && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0d180a] text-lime-200">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-lime-400 border-t-transparent" />
            <span className="text-sm font-medium">正在加载花园防线舞台...</span>
          </div>
        )}
        <iframe
          key={`${activeUrl}-${reloadKey}`}
          src={activeUrl}
          title="花园防线：重制版"
          className="h-full w-full border-0"
          allow="fullscreen; autoplay"
          allowFullScreen
          onLoad={() => setLoaded(true)}
        />
      </div>

      {/* 快捷键与非商业免责声明 */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200/70 bg-zinc-50/80 px-4 py-2.5 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
        <div>
          快捷键：<strong className="text-zinc-700 dark:text-zinc-200">1-0</strong> 选卡 ·{' '}
          <strong className="text-zinc-700 dark:text-zinc-200">S</strong> 铁铲 ·{' '}
          <strong className="text-zinc-700 dark:text-zinc-200">F</strong> 能量豆 ·{' '}
          <strong className="text-zinc-700 dark:text-zinc-200">Q</strong> 倍速 ·{' '}
          <strong className="text-zinc-700 dark:text-zinc-200">A</strong> 自动收光 ·{' '}
          <strong className="text-zinc-700 dark:text-zinc-200">空格/ESC</strong> 暂停
        </div>
        <div className="text-[11px] text-zinc-400 dark:text-zinc-500">
          非商业个人学习与同人展示项目 · 无任何盈利行为 · 如有侵权请联系立即下架
        </div>
      </div>
    </div>
  );
};
