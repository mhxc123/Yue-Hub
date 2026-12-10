import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

const PPT_PALETTES = [
  { name: '深海学术蓝（理工科答辩首选）', colors: ['#1E3A8A', '#2563EB', '#DBEAFE', '#F8FAFC', '#0F172A'] },
  { name: '清华典雅紫（沉稳高雅）', colors: ['#660874', '#8B5CF6', '#F3E8FF', '#FAFAFA', '#18181B'] },
  { name: '北大端庄红（人文社科/党团）', colors: ['#8B0012', '#DC2626', '#FEE2E2', '#FFFBFB', '#1F2937'] },
  { name: '极简石墨灰（现代建筑/设计）', colors: ['#18181B', '#52525B', '#E4E4E7', '#FFFFFF', '#2563EB'] },
  { name: '松柏森系绿（环保/生医/农学）', colors: ['#065F46', '#10B981', '#D1FAE5', '#F9FAFB', '#111827'] },
  { name: '暖阳莫兰迪（经管/教育/汇报）', colors: ['#9A3412', '#EA580C', '#FFEDD5', '#FFFDF9', '#292524'] },
];

const DEFENSE_PLAN = [
  { part: '封面 & 目录', pages: '2 页', time: '0.5 分钟', tip: '清晰报出题目、姓名与导师' },
  { part: '研究背景与意义', pages: '2~3 页', time: '1.5 分钟', tip: '少字多图，突出痛点' },
  { part: '核心方法与架构', pages: '4~5 页', time: '3.5 分钟', tip: '答辩重点！用流程图/架构图讲清创新点' },
  { part: '实验结果与演示', pages: '3~4 页', time: '3.0 分钟', tip: '放对比表格/柱状图或现场 Demo' },
  { part: '总结与致谢', pages: '2 页', time: '1.5 分钟', tip: '客观陈述不足与未来展望，礼貌收尾' },
];

export const CampusPptGuide: React.FC = () => {
  const [copied, setCopied] = useState('');

  const copy = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopied(hex);
    setTimeout(() => setCopied(''), 1200);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <h3 className="font-bold text-base">🎨 学术答辩 PPT 推荐配色方案（点击色块复制 HEX 色值）</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PPT_PALETTES.map((p) => (
            <div key={p.name} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="text-xs font-bold">{p.name}</div>
              <div className="grid grid-cols-5 gap-2">
                {p.colors.map((hex) => (
                  <button
                    key={hex}
                    onClick={() => copy(hex)}
                    className="flex flex-col items-center gap-1 cursor-pointer group"
                    title={`点击复制 ${hex}`}
                  >
                    <span
                      style={{ backgroundColor: hex }}
                      className="w-full h-10 rounded-xl border border-zinc-300/60 group-hover:scale-105 transition-transform"
                    />
                    <span className="text-[10px] font-mono text-slate-400 flex items-center gap-0.5">
                      {copied === hex ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-2.5 h-2.5 opacity-50" />}
                      {hex}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <h3 className="font-bold text-base">⏱️ 10 分钟本科毕业答辩 PPT 页数与时间分配建议</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2 px-3">汇报章节</th>
                <th className="py-2 px-3">建议页数</th>
                <th className="py-2 px-3">建议时长</th>
                <th className="py-2 px-3">避坑要点</th>
              </tr>
            </thead>
            <tbody>
              {DEFENSE_PLAN.map((r) => (
                <tr key={r.part} className="border-b border-slate-800/60">
                  <td className="py-2.5 px-3 font-bold">{r.part}</td>
                  <td className="py-2.5 px-3 font-mono text-blue-500">{r.pages}</td>
                  <td className="py-2.5 px-3 font-mono text-emerald-500">{r.time}</td>
                  <td className="py-2.5 px-3 text-slate-400">{r.tip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-400">
          💡 排版黄金法则：中文正文用微软雅黑/思源黑体（不小于 16pt），英文/数字用 Arial/Segoe UI；每页不超过 3 种颜色，拒绝大段粘贴论文纯文字！
        </p>
      </div>
    </div>
  );
};
