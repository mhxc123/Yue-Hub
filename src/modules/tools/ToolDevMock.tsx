import React, { useState } from 'react';
import { Check, Copy, Download, RefreshCw } from 'lucide-react';

const SURNAMES = ['林', '陈', '王', '张', '李', '周', '赵', '吴', '孙', '郑', '黄', '徐'];
const GIVEN = ['星辰', '思远', '语嫣', '浩然', '子轩', '明月', '一凡', '佳琪', '昊宇', '欣怡', '嘉豪', '雨桐'];
const MAJORS = ['计算机科学', '软件工程', '人工智能', '电子信息', '金融学', '汉语言文学'];

function makeUuid(): string {
  if (crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function makeMockStudents(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const name = SURNAMES[Math.floor(Math.random() * SURNAMES.length)] + GIVEN[Math.floor(Math.random() * GIVEN.length)];
    const id = `2026${String(1001 + i)}`;
    return {
      studentId: id,
      name,
      major: MAJORS[Math.floor(Math.random() * MAJORS.length)],
      gpa: Number((2.8 + Math.random() * 1.15).toFixed(2)),
      email: `stu${id}@campus.edu.cn`,
    };
  });
}

export const ToolDevMock: React.FC = () => {
  const [uuids, setUuids] = useState<string[]>(() => Array.from({ length: 5 }, makeUuid));
  const [students, setStudents] = useState(() => makeMockStudents(5));
  const [copied, setCopied] = useState('');

  // Placeholder image
  const [phW, setPhW] = useState(800);
  const [phH, setPhH] = useState(450);
  const [phBg, setPhBg] = useState('#e4e4e7');
  const [phText, setPhText] = useState('800 × 450 占位图');

  const copy = (txt: string, tag: string) => {
    navigator.clipboard.writeText(txt);
    setCopied(tag);
    setTimeout(() => setCopied(''), 1200);
  };

  const downloadPlaceholder = () => {
    const c = document.createElement('canvas');
    c.width = Math.max(100, Math.min(2000, phW));
    c.height = Math.max(100, Math.min(2000, phH));
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = phBg;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#52525b';
    ctx.font = `bold ${Math.max(18, Math.round(c.width * 0.05))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(phText || `${c.width} × ${c.height}`, c.width / 2, c.height / 2);
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = `placeholder-${c.width}x${c.height}.png`;
    a.click();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* UUID Generator */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm">🔑 批量 UUID v4 生成器</h3>
            <div className="flex gap-2">
              <button onClick={() => setUuids(Array.from({ length: 5 }, makeUuid))} className="px-3 py-1 rounded-lg bg-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer">
                <RefreshCw className="w-3 h-3" /> 换一批
              </button>
              <button onClick={() => copy(uuids.join('\n'), 'uuid')} className="px-3 py-1 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1 cursor-pointer">
                {copied === 'uuid' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />} 复制全部
              </button>
            </div>
          </div>
          <div className="space-y-1.5 font-mono text-xs">
            {uuids.map((u) => (
              <div key={u} className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 select-all">{u}</div>
            ))}
          </div>
        </div>

        {/* Placeholder Image */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
          <h3 className="font-bold text-sm">🖼️ 自定义 PNG 占位图生成（写网页/做原型必备）</h3>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-slate-400">宽度 (px)</label>
              <input type="number" value={phW} onChange={(e) => setPhW(Number(e.target.value))} className="w-full mt-1 px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-800 outline-none" />
            </div>
            <div>
              <label className="text-slate-400">高度 (px)</label>
              <input type="number" value={phH} onChange={(e) => setPhH(Number(e.target.value))} className="w-full mt-1 px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-800 outline-none" />
            </div>
            <div>
              <label className="text-slate-400">背景色</label>
              <input type="color" value={phBg} onChange={(e) => setPhBg(e.target.value)} className="w-full mt-1 h-9 rounded-xl cursor-pointer" />
            </div>
          </div>
          <input value={phText} onChange={(e) => setPhText(e.target.value)} placeholder="中间显示文字" className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 outline-none" />
          <button
            onClick={downloadPlaceholder}
            className="w-full py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" /> 生成并下载占位图 PNG
          </button>
        </div>
      </div>

      {/* Mock JSON Student Data */}
      <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm">🧪 课设模拟学生测试数据（JSON）</h3>
          <div className="flex gap-2">
            <button onClick={() => setStudents(makeMockStudents(5))} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer">
              <RefreshCw className="w-3.5 h-3.5" /> 重新生成
            </button>
            <button onClick={() => copy(JSON.stringify(students, null, 2), 'stu')} className="px-3 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1 cursor-pointer">
              {copied === 'stu' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />} 复制 JSON
            </button>
          </div>
        </div>
        <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs overflow-auto max-h-60">
          {JSON.stringify(students, null, 2)}
        </pre>
      </div>
    </div>
  );
};
