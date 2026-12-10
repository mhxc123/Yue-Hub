import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Copy, Check } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

type Status = '未开始' | '进行中' | '已完成';

interface MemberTask {
  id: string;
  member: string;
  role: string;
  status: Status;
}

const DEFAULT_TEAM: MemberTask[] = [
  { id: 'tm1', member: '张三', role: '文献检索与问卷设计', status: '已完成' },
  { id: 'tm2', member: '李四', role: '数据清洗与图表可视化', status: '进行中' },
  { id: 'tm3', member: '王五', role: '汇报 PPT 制作与演讲', status: '未开始' },
];

export const CampusTeamRoles: React.FC = () => {
  const [project, setProject] = useState('管理学案例分析大作业');
  const [tasks, setTasks] = useState<MemberTask[]>(() => loadStorage('campus_teamroles_v1', DEFAULT_TEAM));
  const [member, setMember] = useState('');
  const [role, setRole] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    saveStorage('campus_teamroles_v1', tasks);
  }, [tasks]);

  const addTask = () => {
    if (!member.trim() || !role.trim()) return;
    setTasks([...tasks, { id: `tm-${Date.now()}`, member: member.trim(), role: role.trim(), status: '未开始' }]);
    setMember('');
    setRole('');
  };

  const setStatus = (id: string, status: Status) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));

  const remove = (id: string) => setTasks((prev) => prev.filter((t) => t.id !== id));

  const doneCount = tasks.filter((t) => t.status === '已完成').length;
  const pct = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;

  const copySummary = async () => {
    const lines = tasks.map((t) => `- ${t.member}（${t.role}）：【${t.status}】`).join('\n');
    await navigator.clipboard.writeText(`【${project} 进度同步 (${pct}%)】\n${lines}\n请进行中/未开始的同学注意 DDL 呀~`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">👥 小组作业分工进度板</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            清晰划分组员职责与当前进度，一键生成委婉礼貌的群聊进度播报，告别小组作业烂尾
          </p>
        </div>
        <button
          onClick={copySummary}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? '已复制播报' : '复制群聊进度播报'}
        </button>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <input
            value={project}
            onChange={(e) => setProject(e.target.value)}
            className="text-sm font-bold px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
          />
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            整体完成度 {pct}% ({doneCount}/{tasks.length})
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
          <input
            value={member}
            onChange={(e) => setMember(e.target.value)}
            placeholder="组员姓名"
            className="sm:col-span-3 text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="负责的具体模块/任务"
            className="sm:col-span-7 text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
          <button
            onClick={addTask}
            className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" /> 添加
          </button>
        </div>
      </div>

      <div className="space-y-2.5">
        {tasks.map((t) => (
          <div
            key={t.id}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
          >
            <div>
              <div className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{t.member}</div>
              <div className="text-xs text-zinc-500 mt-0.5">{t.role}</div>
            </div>
            <div className="flex items-center gap-2">
              {(['未开始', '进行中', '已完成'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatus(t.id, s)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                    t.status === s
                      ? s === '已完成'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : s === '进行中'
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                      : 'border-zinc-200 dark:border-zinc-700 text-zinc-500'
                  }`}
                >
                  {s}
                </button>
              ))}
              <button onClick={() => remove(t.id)} className="p-1 text-zinc-400 hover:text-rose-500">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
