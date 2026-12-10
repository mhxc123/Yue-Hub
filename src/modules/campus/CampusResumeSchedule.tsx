import React, { useState } from 'react';
import { Printer, Download } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const DAYS = ['周一', '周二', '周三', '周四', '周五'];
const SLOTS = ['第1-2节\n08:00', '第3-4节\n10:00', '第5-6节\n14:00', '第7-8节\n16:00', '晚间\n19:00'];

export const CampusResumeSchedule: React.FC = () => {
  const { darkMode } = useApp();
  const [tab, setTab] = useState<'resume' | 'schedule'>('resume');

  // Resume fields
  const [name, setName] = useState('林星辰');
  const [title, setTitle] = useState('求职意向：前端开发实习生 / 产品经理实习生');
  const [contact, setContact] = useState('138-0000-0000 · star@campus.edu.cn · 北京');
  const [edu, setEdu] = useState('某某大学 · 计算机科学与技术（本科） · 2023.09 - 2027.06\nGPA: 3.82/4.0（专业前 10%） · 曾获校级一等奖学金');
  const [skills, setSkills] = useState('• 熟练掌握 HTML/CSS/TypeScript、React、Tailwind CSS 与 Git\n• 熟悉 Python 数据分析、Office 办公软件与基础 UI 设计\n• 英语六级（CET-6 580分），具备良好的英文文档阅读能力');
  const [projects, setProjects] = useState('星辰百宝箱（Campus Hub）一站式校园工具平台 | 独立开发\n• 设计并实现包含 8 款网页小游戏、纯前端 PDF 转 Word 及 GPA 计算器在内的 23 个功能模块\n• 采用模块化架构与响应式设计，支持深浅色切换及本地数据持久化');

  // Weekly Schedule 5x5
  const [schedule, setSchedule] = useState<string[][]>([
    ['高等数学\nA201', '', '数据结构\nB305', '', '大学英语\nC102'],
    ['', '操作系统\nB402', '', '线性代数\nA108', '体育课\n操场'],
    ['计算机网络\nB201', '', '概率论\nA303', '', ''],
    ['', 'Web前端实训\n实验楼501', '', '思政课\n大礼堂', ''],
    ['选修：心理学\nC205', '', '', '', '社团活动'],
  ]);

  const exportSchedulePng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 660;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('📅 我的学期课程表 · Campus Hub', 36, 48);

    const startX = 120;
    const startY = 80;
    const colW = 160;
    const rowH = 104;
    const palette = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#06b6d4', '#8b5cf6'];

    DAYS.forEach((d, c) => {
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(d, startX + c * colW + 60, startY - 14);
    });

    SLOTS.forEach((slot, r) => {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '13px sans-serif';
      slot.split('\n').forEach((line, li) => {
        ctx.fillText(line, 24, startY + r * rowH + 44 + li * 18);
      });
      DAYS.forEach((_, c) => {
        const text = schedule[r][c].trim();
        const x = startX + c * colW + 6;
        const y = startY + r * rowH + 6;
        ctx.fillStyle = text ? palette[(r * 3 + c) % palette.length] : '#1e293b';
        ctx.beginPath();
        ctx.roundRect(x, y, colW - 12, rowH - 12, 12);
        ctx.fill();

        if (text) {
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 14px sans-serif';
          text.split('\n').forEach((line, li) => {
            ctx.fillText(line.slice(0, 10), x + 12, y + 36 + li * 22);
          });
        }
      });
    });

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'my-schedule.png';
    a.click();
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            onClick={() => setTab('resume')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
              tab === 'resume' ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300'
            }`}
          >
            📄 极简求职简历制作
          </button>
          <button
            onClick={() => setTab('schedule')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
              tab === 'schedule' ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300'
            }`}
          >
            📅 课程表壁纸生成器
          </button>
        </div>

        {tab === 'resume' ? (
          <button
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" /> 打印 / 导出 PDF 简历
          </button>
        ) : (
          <button
            onClick={exportSchedulePng}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" /> 导出高清 PNG 课表
          </button>
        )}
      </div>

      {tab === 'resume' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className={`p-5 rounded-3xl border space-y-3 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <h3 className="font-bold text-sm">✏️ 编辑简历内容</h3>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="姓名" className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm" />
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="求职意向" className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm" />
            <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="联系方式" className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm" />
            <div>
              <label className="text-xs text-slate-400">教育背景</label>
              <textarea rows={3} value={edu} onChange={(e) => setEdu(e.target.value)} className="w-full mt-1 p-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm" />
            </div>
            <div>
              <label className="text-xs text-slate-400">专业技能</label>
              <textarea rows={4} value={skills} onChange={(e) => setSkills(e.target.value)} className="w-full mt-1 p-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm" />
            </div>
            <div>
              <label className="text-xs text-slate-400">项目 / 校园经历</label>
              <textarea rows={4} value={projects} onChange={(e) => setProjects(e.target.value)} className="w-full mt-1 p-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm" />
            </div>
          </div>

          {/* Printable A4 Resume Preview */}
          <div id="resume-print-area" className="p-8 rounded-3xl bg-white text-slate-900 shadow-2xl space-y-5 border border-slate-200">
            <div className="border-b-2 border-indigo-600 pb-4">
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">{name}</h2>
              <p className="text-sm font-semibold text-indigo-600 mt-1">{title}</p>
              <p className="text-xs text-slate-500 mt-1">{contact}</p>
            </div>
            <div>
              <h4 className="text-sm font-extrabold uppercase tracking-wider text-indigo-700 mb-1.5">教育背景</h4>
              <p className="text-sm whitespace-pre-line leading-relaxed text-slate-700">{edu}</p>
            </div>
            <div>
              <h4 className="text-sm font-extrabold uppercase tracking-wider text-indigo-700 mb-1.5">专业技能</h4>
              <p className="text-sm whitespace-pre-line leading-relaxed text-slate-700">{skills}</p>
            </div>
            <div>
              <h4 className="text-sm font-extrabold uppercase tracking-wider text-indigo-700 mb-1.5">项目与校园经历</h4>
              <p className="text-sm whitespace-pre-line leading-relaxed text-slate-700">{projects}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className={`p-5 rounded-3xl border overflow-x-auto ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <table className="w-full min-w-[680px] border-separate border-spacing-2">
            <thead>
              <tr>
                <th className="w-24 text-xs text-slate-400">节次</th>
                {DAYS.map((d) => (
                  <th key={d} className="text-sm font-bold py-2 text-indigo-400">{d}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SLOTS.map((slot, r) => (
                <tr key={slot}>
                  <td className="text-xs text-slate-400 whitespace-pre-line text-center">{slot}</td>
                  {DAYS.map((_, c) => (
                    <td key={c}>
                      <textarea
                        rows={2}
                        value={schedule[r][c]}
                        onChange={(e) => {
                          const next = schedule.map((row) => [...row]);
                          next[r][c] = e.target.value;
                          setSchedule(next);
                        }}
                        placeholder="点击填课"
                        className={`w-full p-2.5 rounded-xl text-xs outline-none resize-none border transition-colors ${
                          schedule[r][c].trim()
                            ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-200 font-semibold'
                            : 'bg-slate-950/60 border-slate-800 text-slate-400'
                        }`}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
