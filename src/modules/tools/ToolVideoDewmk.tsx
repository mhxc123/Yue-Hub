import React, { useEffect, useRef, useState } from 'react';
import { Download, Play, Pause, Upload, Video } from 'lucide-react';

type RepairMode = 'edgeFill' | 'blur' | 'mosaic';

export const ToolVideoDewmk: React.FC = () => {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [recording, setRecording] = useState(false);
  const [exportUrl, setExportUrl] = useState<string | null>(null);
  const [mode, setMode] = useState<RepairMode>('edgeFill');
  const [status, setStatus] = useState('上传本地 MP4 / WebM 视频，调整水印框位置后即可实时预览与导出');

  // Watermark box in percentage (0..100)
  const [boxX, setBoxX] = useState(74);
  const [boxY, setBoxY] = useState(6);
  const [boxW, setBoxW] = useState(22);
  const [boxH, setBoxH] = useState(10);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const handleFile = (file: File) => {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    if (exportUrl) URL.revokeObjectURL(exportUrl);
    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    setExportUrl(null);
    setPlaying(false);
    setStatus(`已载入视频：${file.name}，拖动下方滑块对准水印位置`);
  };

  useEffect(() => {
    let raf = 0;
    const drawFrame = () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video && canvas && video.videoWidth > 0) {
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
        }
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const rx = Math.round((boxX / 100) * canvas.width);
        const ry = Math.round((boxY / 100) * canvas.height);
        const rw = Math.max(4, Math.round((boxW / 100) * canvas.width));
        const rh = Math.max(4, Math.round((boxH / 100) * canvas.height));

        if (mode === 'edgeFill') {
          // Sample 2px strip right above/below watermark and stretch-blend smoothly
          const sampleY = ry > 4 ? ry - 3 : Math.min(canvas.height - 3, ry + rh + 1);
          ctx.save();
          ctx.filter = 'blur(6px)';
          ctx.drawImage(canvas, rx, sampleY, rw, 3, rx, ry, rw, rh);
          ctx.restore();
        } else if (mode === 'blur') {
          ctx.save();
          ctx.beginPath();
          ctx.rect(rx, ry, rw, rh);
          ctx.clip();
          ctx.filter = 'blur(14px)';
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          ctx.restore();
        } else {
          // Mosaic
          const block = Math.max(6, Math.round(Math.min(rw, rh) / 6));
          const temp = document.createElement('canvas');
          temp.width = Math.max(1, Math.round(rw / block));
          temp.height = Math.max(1, Math.round(rh / block));
          const tctx = temp.getContext('2d')!;
          tctx.drawImage(canvas, rx, ry, rw, rh, 0, 0, temp.width, temp.height);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(temp, 0, 0, temp.width, temp.height, rx, ry, rw, rh);
          ctx.imageSmoothingEnabled = true;
        }

        // Draw dashed guide box only when NOT exporting
        if (!recording) {
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
          ctx.strokeRect(rx, ry, rw, rh);
          ctx.setLineDash([]);
        }
      }
      raf = requestAnimationFrame(drawFrame);
    };
    raf = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(raf);
  }, [boxX, boxY, boxW, boxH, mode, recording]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play();
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const startExport = () => {
    const v = videoRef.current;
    const c = canvasRef.current;
    if (!v || !c) return;

    setExportUrl(null);
    chunksRef.current = [];
    setRecording(true);
    setStatus('正在逐帧处理并录制无水印视频，请等待视频播放完毕...');

    const stream = c.captureStream(30);
    // Attach audio tracks if available
    const videoWithCapture = v as HTMLVideoElement & { captureStream?: () => MediaStream };
    if (videoWithCapture.captureStream) {
      const aStream = videoWithCapture.captureStream();
      aStream.getAudioTracks().forEach((t) => stream.addTrack(t));
    }

    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
    const rec = new MediaRecorder(stream, { mimeType: mime });
    rec.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    rec.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      setExportUrl(URL.createObjectURL(blob));
      setRecording(false);
      setPlaying(false);
      setStatus('🎉 无水印视频导出完成！点击“下载结果视频”即可保存');
    };
    recorderRef.current = rec;

    v.currentTime = 0;
    rec.start();
    v.play();
    setPlaying(true);

    v.onended = () => {
      if (recorderRef.current && recorderRef.current.state === 'recording') {
        recorderRef.current.stop();
      }
    };
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> 上传本地视频
            <input type="file" accept="video/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
          </label>

          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as RepairMode)}
            className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold"
          >
            <option value="edgeFill">智能边缘填充（推荐）</option>
            <option value="blur">柔和高斯模糊</option>
            <option value="mosaic">像素马赛克遮挡</option>
          </select>

          <button
            onClick={togglePlay}
            disabled={!videoUrl || recording}
            className="px-3.5 py-2 rounded-xl bg-slate-800 disabled:opacity-40 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {playing ? '暂停预览' : '播放预览'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={startExport}
            disabled={!videoUrl || recording}
            className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Video className="w-3.5 h-3.5" /> {recording ? '正在导出中...' : '导出无水印视频'}
          </button>
          {exportUrl && (
            <a
              href={exportUrl}
              download="dewatermarked-video.webm"
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> 下载结果视频
            </a>
          )}
        </div>
      </div>

      {/* Position controls */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <label className="space-y-1">
          <div className="flex justify-between"><span>水平位置 X</span><span>{boxX}%</span></div>
          <input type="range" min={0} max={95} value={boxX} onChange={(e) => setBoxX(Number(e.target.value))} className="w-full accent-rose-500" />
        </label>
        <label className="space-y-1">
          <div className="flex justify-between"><span>垂直位置 Y</span><span>{boxY}%</span></div>
          <input type="range" min={0} max={95} value={boxY} onChange={(e) => setBoxY(Number(e.target.value))} className="w-full accent-rose-500" />
        </label>
        <label className="space-y-1">
          <div className="flex justify-between"><span>区域宽度 W</span><span>{boxW}%</span></div>
          <input type="range" min={4} max={60} value={boxW} onChange={(e) => setBoxW(Number(e.target.value))} className="w-full accent-rose-500" />
        </label>
        <label className="space-y-1">
          <div className="flex justify-between"><span>区域高度 H</span><span>{boxH}%</span></div>
          <input type="range" min={4} max={40} value={boxH} onChange={(e) => setBoxH(Number(e.target.value))} className="w-full accent-rose-500" />
        </label>
      </div>

      <div className="text-xs text-slate-400 px-1">💡 {status}</div>

      <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-center min-h-[340px]">
        <video ref={videoRef} src={videoUrl || undefined} className="hidden" muted={false} playsInline />
        {videoUrl ? (
          <canvas ref={canvasRef} className="max-w-full max-h-[480px] rounded-xl shadow-md" />
        ) : (
          <div className="text-center space-y-2 text-slate-400">
            <div className="text-5xl">🎬</div>
            <p className="text-sm font-medium">纯本地视频去水印，无需上传服务器</p>
            <p className="text-xs">支持去除视频台标、角落文字水印，实时画布处理并导出 .webm 视频</p>
          </div>
        )}
      </div>
    </div>
  );
};
