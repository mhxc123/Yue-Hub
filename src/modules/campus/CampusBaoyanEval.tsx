import React, { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

type Stage = '准备材料' | '已网申' | '已入营' | '候补' | '拟录取';

interface SchoolApp {
  id: string;
  school: string;
  major: string;
  ddl: string;
  stage: Stage;
}

const STAGES: Stage[] = ['准备材料', '已网申', '已入营', '候补', '拟录取'];

const DEFAULT_APPS: SchoolApp[] = [
  { id: 'ba1', school: '示例：某 985 高校计算机学院', major: '学硕 / 专硕', ddl: '2027-06-20', stage: '已网申' },
  { id: 'ba2', school: '示例：某财经名校金融学院', major: '应用经济学', ddl: '2027-06-28', stage: '准备材料' },
];

export const CampusBaoyanEval: React.FC = () => {
  const [apps, setApps] = useState<SchoolApp[]>(() => loadStorage('campus_baoyan_v1', DEFAULT_APPS));
  const [school, setSchool] = useState('');
  const [major, setMajor] = useState('');
  const [ddl, setDdl] = useState('2027-06-30');

  useEffect(() => {
    saveStorage('campus_baoyan_v1', apps);
  }, [apps]);

  const addApp = () => {
    if (!school.trim()) return;
    setApps([
      { id: `ba-${Date.now()}`, school: school.trim(), major: major.trim() || '目标专业', ddl, stage: '准备材料' },
      ...apps,
    ]);
    setSchool('');
    setMajor('');
  };

  const updateStage = (id: string, stage: Stage) => {
    setApps((prev) => prev.map((a) => (a.id === id ? { ...a, stage } : a)));
  };

  const removeApp = (id: string) => {
    setApps((prev) => prev.filter((a) => a.id !== id));
  };

  const badgeStyle = (s: Stage) => {
    if (s === '拟录取') return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300';
    if (s === '已入营') return 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300';
    if (s === '候补') return 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300';
    return 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🏛️ 保研夏令营 / 预推免进度墙</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          集中管理意向院校网申截止日期与入营状态，防止错过材料邮寄与系统确认时间
        </p>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
        <div className="sm:col-span-5">
          <label className="text-xs text-zinc-500 block mb-1">目标院校与学院</label>
          <input
            value={school}
            onChange={(e) => setSchool(e.target.value)}
            placeholder="例如：武汉大学 经济与管理学院"
            className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="text-xs text-zinc-500 block mb-1">申请专业/方向</label>
          <input
            value={major}
            onChange={(e) => setMajor(e.target.value)}
            placeholder="如：金融专硕"
            className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="text-xs text-zinc-500 block mb-1">网申截止日</label>
          <input
            type="date"
            value={ddl}
            onChange={(e) => setDdl(e.target.value)}
            className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            onClick={addApp}
            className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" /> 添加院校
          </button>
        </div>
      </div>

      <div className="space-y-2.5">
        {apps.map((a) => (
          <div
            key={a.id}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{a.school}</span>
                <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${badgeStyle(a.stage)}`}>
                  {a.stage}
                </span>
              </div>
              <div className="text-xs text-zinc-500 mt-0.5">
                专业：{a.major} · 截止日期：{a.ddl}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={a.stage}
                onChange={(e) => updateStage(a.id, e.target.value as Stage)}
                className="text-xs px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200"
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <button onClick={() => removeApp(a.id)} className="p-1.5 text-zinc-400 hover:text-rose-500">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
