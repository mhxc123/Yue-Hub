import React, { useRef, useState } from 'react';
import { Camera, Download, Trash2, Upload } from 'lucide-react';

interface FrameShot {
  id: string;
  time: string;
  url: string;
}

export const ToolVideoFrames: React.FC = () => {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [shots, setShots] = useState<FrameShot[]>([]);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const handleFile = (file: File) => {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(URL.createObjectURL(file));
    setShots([]);
  };

  const captureFrame = () => {
    const v = videoRef.current;
    if (!v || v.videoWidth === 0) return;
    const canvas = document.createElement('canvas');
    canvas.width = v.videoWidth;
    canvas.height = v.videoHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
    const url = canvas.toDataURL('image/png');
    const sec = v.currentTime;
    const label = `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}.${Math.floor((sec % 1) * 10)}`;
    setShots((prev) => [{ id: String(Date.now()), time: label, url }, ...prev]);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <label className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold flex items-center gap-1.5 cursor-pointer">
          <Upload className="w-3.5 h-3.5" /> 选择本地视频
          <input type="file" accept="video/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
        </label>

        <div className="flex gap-2">
          <button
            onClick={captureFrame}
            disabled={!videoUrl}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Camera className="w-4 h-4" /> 截取当前高清画面
          </button>
          {shots.length > 0 && (
            <button
              onClick={() => setShots([])}
              className="px-3 py-2 rounded-xl bg-rose-500/15 text-rose-500 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> 清空截图
            </button>
          )}
        </div>
      </div>

      <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 flex justify-center">
        {videoUrl ? (
          <video ref={videoRef} src={videoUrl} controls className="max-h-[420px] rounded-xl max-w-full" />
        ) : (
          <div className="py-14 text-center text-slate-400 space-y-2">
            <div className="text-5xl">🎞️</div>
            <p className="text-sm font-medium">上传网课视频或素材，拖动进度条到任意画面一键无损截帧</p>
          </div>
        )}
      </div>

      {shots.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-400">已截取画面（{shots.length} 张）：</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {shots.map((s) => (
              <div key={s.id} className="p-2.5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                <img src={s.url} alt={s.time} className="w-full rounded-xl" />
                <div className="flex items-center justify-between text-xs px-1">
                  <span className="font-mono text-slate-400">时间点 {s.time}</span>
                  <a
                    href={s.url}
                    download={`frame-${s.time.replace(/[:.]/g, '-')}.png`}
                    className="px-2.5 py-1 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-semibold flex items-center gap-1"
                  >
                    <Download className="w-3 h-3" /> 下载 PNG
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
