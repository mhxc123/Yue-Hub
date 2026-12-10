import React, { useEffect, useRef, useState } from 'react';
import { Shuffle, Users } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';
import { useApp } from '../../context/AppContext';

const WHEEL_COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#8b5cf6', '#f43f5e', '#84cc16'];

const PRESETS = [
  { name: '🍜 今天吃什么', items: ['黄焖鸡米饭', '麻辣烫', '螺蛳粉', '猪脚饭', '轻食沙拉', '牛肉面', '汉堡炸鸡', '食堂二楼自选'] },
  { name: '🧹 宿舍谁去干活', items: ['1号床', '2号床', '3号床', '4号床', '石头剪刀布重来', '幸运免单'] },
  { name: '📚 晚自习学什么', items: ['高数刷题', '背四六级单词', '写代码项目', '复习专业课', '看网课摸鱼10分钟'] },
];

export const CampusDecision: React.FC = () => {
  const { darkMode } = useApp();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [itemsText, setItemsText] = useState(PRESETS[0].items.join('\n'));
  const [angle, setAngle] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState('');

  // Random group tool
  const [namesText, setNamesText] = useState('张三\n李四\n王五\n赵六\n陈七\n周八');
  const [groupCount, setGroupCount] = useState(2);
  const [groups, setGroups] = useState<string[][]>([]);

  const items = itemsText
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 12;

    ctx.clearRect(0, 0, size, size);
    const count = Math.max(1, items.length);
    const arc = (Math.PI * 2) / count;

    for (let i = 0; i < count; i++) {
      const start = angle + i * arc;
      const end = start + arc;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, start, end);
      ctx.closePath();
      ctx.fillStyle = WHEEL_COLORS[i % WHEEL_COLORS.length];
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + arc / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px sans-serif';
      const label = (items[i] || '').slice(0, 8);
      ctx.fillText(label, radius - 16, 5);
      ctx.restore();
    }

    // Center hub
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GO', cx, cy + 4);
  }, [items, angle]);

  const spin = () => {
    if (spinning || items.length < 2) return;
    setSpinning(true);
    setWinner('');
    audioEngine.playSfx('click');

    const startAngle = angle;
    const extraSpins = Math.PI * 2 * (5 + Math.random() * 4);
    const duration = 3600;
    const startTime = performance.now();

    const animate = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const easeOut = 1 - Math.pow(1 - t, 3);
      const cur = startAngle + extraSpins * easeOut;
      setAngle(cur);

      if (t < 1) {
        requestAnimationFrame(animate);
      } else {
        setSpinning(false);
        // Pointer is at top (-PI/2)
        const norm = ((-(cur + Math.PI / 2) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const arc = (Math.PI * 2) / items.length;
        const idx = Math.floor(norm / arc) % items.length;
        setWinner(items[idx]);
        audioEngine.playSfx('win');
      }
    };
    requestAnimationFrame(animate);
  };

  const makeGroups = () => {
    const list = namesText.split('\n').map((s) => s.trim()).filter(Boolean);
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    const res: string[][] = Array.from({ length: Math.max(1, groupCount) }, () => []);
    list.forEach((name, idx) => res[idx % res.length].push(name));
    setGroups(res);
    audioEngine.playSfx('pop');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
        {/* Wheel */}
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            {/* Top pointer */}
            <div className="absolute left-1/2 -top-2 -translate-x-1/2 z-10 w-0 h-0 border-l-[12px] border-r-[12px] border-t-[22px] border-l-transparent border-r-transparent border-t-amber-400 drop-shadow-lg" />
            <canvas ref={canvasRef} width={330} height={330} className="max-w-full" />
          </div>

          <button
            onClick={spin}
            disabled={spinning || items.length < 2}
            className="px-8 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:opacity-90 disabled:opacity-50 text-white font-extrabold text-base shadow-xl shadow-orange-500/30 cursor-pointer"
          >
            {spinning ? '命运旋转中...' : '🎡 开始抽取！'}
          </button>

          {winner && (
            <div className="px-6 py-3 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-extrabold text-lg">
              🎉 决定就是你了：{winner}！
            </div>
          )}
        </div>

        {/* Options Editor */}
        <div className={`p-5 rounded-3xl border space-y-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.name}
                onClick={() => { setItemsText(p.items.join('\n')); setWinner(''); }}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                {p.name}
              </button>
            ))}
          </div>
          <div>
            <label className="text-xs text-slate-400">自定义转盘选项（每行一个）</label>
            <textarea
              rows={9}
              value={itemsText}
              onChange={(e) => setItemsText(e.target.value)}
              className="w-full mt-1 p-3 rounded-2xl bg-slate-950 border border-slate-800 text-white text-sm outline-none"
            />
          </div>
        </div>
      </div>

      {/* Random Group Generator */}
      <div className={`p-6 rounded-3xl border space-y-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-bold text-base flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" /> 小组作业随机分组 / 演讲顺序抽签
          </h3>
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-400">分为几组：</label>
            <input
              type="number"
              min={1}
              max={10}
              value={groupCount}
              onChange={(e) => setGroupCount(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="w-16 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm text-center"
            />
            <button
              onClick={makeGroups}
              className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" /> 一键随机分组
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <textarea
            rows={5}
            value={namesText}
            onChange={(e) => setNamesText(e.target.value)}
            placeholder="每行输入一个姓名"
            className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-white text-sm outline-none"
          />
          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {groups.length === 0 ? (
              <div className="sm:col-span-2 flex items-center justify-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-2xl p-6">
                点击“一键随机分组”生成结果
              </div>
            ) : (
              groups.map((g, i) => (
                <div key={i} className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                  <div className="text-xs font-bold text-indigo-400 mb-2">第 {i + 1} 组（{g.length} 人）</div>
                  <div className="flex flex-wrap gap-1.5">
                    {g.map((name, j) => (
                      <span key={j} className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 text-xs">
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
