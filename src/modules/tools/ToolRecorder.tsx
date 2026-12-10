import React, { useRef, useState } from 'react';
import { Download, Mic, Monitor, Square } from 'lucide-react';

export const ToolRecorder: React.FC = () => {
  const [screenRec, setScreenRec] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [audioRec, setAudioRec] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [msg, setMsg] = useState('纯浏览器原生录制，数据仅保存在你本机内存中');

  const screenRecorderRef = useRef<MediaRecorder | null>(null);
  const audioRecorderRef = useRef<MediaRecorder | null>(null);

  const startScreen = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      const chunks: Blob[] = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      rec.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        if (videoUrl) URL.revokeObjectURL(videoUrl);
        setVideoUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
        setScreenRec(false);
        setMsg('🎬 录屏完成，可直接预览或下载 .webm 视频');
      };
      screenRecorderRef.current = rec;
      rec.start();
      setScreenRec(true);
      setMsg('🔴 正在录制屏幕...');
    } catch {
      setMsg('已取消屏幕录制或浏览器未授予录屏权限');
    }
  };

  const stopScreen = () => {
    screenRecorderRef.current?.stop();
  };

  const startAudio = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: Blob[] = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      rec.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
        setAudioRec(false);
        setMsg('🎙️ 录音完成，可试听或下载语音备忘录');
      };
      audioRecorderRef.current = rec;
      rec.start();
      setAudioRec(true);
      setMsg('🔴 正在麦克风录音...');
    } catch {
      setMsg('无法访问麦克风，请检查浏览器权限');
    }
  };

  const stopAudio = () => {
    audioRecorderRef.current?.stop();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="text-xs text-slate-400">💡 {msg}</div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Screen Recorder */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base flex items-center gap-2">
              <Monitor className="w-5 h-5 text-blue-500" /> 网页屏幕录像机
            </h3>
            {screenRec && <span className="text-xs text-rose-500 font-bold animate-pulse">● 录制中</span>}
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            适合录制网课片段、课程答辩演示或软件操作教程，无需安装录屏软件。
          </p>
          <div className="flex gap-2">
            {!screenRec ? (
              <button
                onClick={startScreen}
                className="px-4 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Monitor className="w-4 h-4" /> 选择窗口并开始录屏
              </button>
            ) : (
              <button
                onClick={stopScreen}
                className="px-4 py-2.5 rounded-xl bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Square className="w-4 h-4" /> 停止录制
              </button>
            )}
            {videoUrl && (
              <a
                href={videoUrl}
                download="screen-recording.webm"
                className="px-4 py-2.5 rounded-xl bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" /> 下载视频
              </a>
            )}
          </div>
          {videoUrl && <video src={videoUrl} controls className="w-full rounded-2xl border border-slate-800" />}
        </div>

        {/* Voice Recorder */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base flex items-center gap-2">
              <Mic className="w-5 h-5 text-rose-500" /> 课堂语音备忘录
            </h3>
            {audioRec && <span className="text-xs text-rose-500 font-bold animate-pulse">● 录音中</span>}
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            快速录制口语练习、灵感备忘或小组讨论纪要，一键保存音频文件。
          </p>
          <div className="flex gap-2">
            {!audioRec ? (
              <button
                onClick={startAudio}
                className="px-4 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Mic className="w-4 h-4" /> 开始录音
              </button>
            ) : (
              <button
                onClick={stopAudio}
                className="px-4 py-2.5 rounded-xl bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Square className="w-4 h-4" /> 停止录音
              </button>
            )}
            {audioUrl && (
              <a
                href={audioUrl}
                download="voice-memo.webm"
                className="px-4 py-2.5 rounded-xl bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" /> 下载音频
              </a>
            )}
          </div>
          {audioUrl && <audio src={audioUrl} controls className="w-full mt-2" />}
        </div>
      </div>
    </div>
  );
};
