import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Copy, Check, Download } from 'lucide-react';

interface ActionItem {
  id: string;
  task: string;
  owner: string;
  due: string;
}

export const CampusMeetingNotes: React.FC = () => {
  const [title, setTitle] = useState('课程小组项目第 2 次例会');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [location, setLocation] = useState('图书馆三楼研讨室 / 腾讯会议');
  const [attendees, setAttendees] = useState('张三、李四、王五、赵六');
  const [summary, setSummary] = useState(
    '1. 确定期末大作业选题与分工架构\n2. 统一 PPT 视觉模板与汇报风格\n3. 约定本周五晚进行第一次全员彩排'
  );
  const [actions, setActions] = useState<ActionItem[]>([
    { id: 'a1', task: '完成背景调研与文献综述初稿', owner: '张三', due: '本周三 22:00' },
    { id: 'a2', task: '搭建演示 Demo 与数据图表', owner: '李四', due: '本周四 22:00' },
    { id: 'a3', task: '汇总内容并制作汇报 PPT', owner: '王五', due: '本周五 18:00' },
  ]);
  const [copied, setCopied] = useState(false);

  const addAction = () => {
    setActions([...actions, { id: `a-${Date.now()}`, task: '', owner: '', due: '' }]);
  };

  const updateAction = (id: string, field: keyof ActionItem, value: string) => {
    setActions((prev) => prev.map((a) => (a.id === id ? { ...a, [field]: value } : a)));
  };

  const removeAction = (id: string) => {
    setActions((prev) => prev.filter((a) => a.id !== id));
  };

  const markdown = useMemo(() => {
    const actionRows = actions
      .filter((a) => a.task.trim())
      .map((a) => `- [ ] **${a.task.trim()}** — 负责人：${a.owner.trim() || '待定'}（截止：${a.due.trim() || '待定'}）`)
      .join('\n');

    return `# 会议纪要：${title || '未命名会议'}

- **日期**：${date}
- **地点/方式**：${location || '线上'}
- **参会人员**：${attendees || '全体成员'}

## 一、核心讨论要点
${summary || '（暂无）'}

## 二、后续行动项 (Action Items)
${actionRows || '- 暂无待办事项'}

---
*由 Yue Hub 自动排版生成*`;
  }, [title, date, location, attendees, summary, actions]);

  const copyMd = async () => {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const downloadMd = () => {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `会议纪要_${title || 'meeting'}_${date}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">📝 社团 / 小组会议纪要生成器</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            班委、社团干事与课程小组讨论必备：结构化记录分工与 DDL，一键复制发群或导出 .md
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={copyMd}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? '已复制纪要' : '一键复制发群'}
          </button>
          <button
            onClick={downloadMd}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 text-xs font-medium hover:bg-zinc-50"
          >
            <Download className="w-3.5 h-3.5" /> 导出 .md
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Form */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-zinc-500 block mb-1">会议主题</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-zinc-500 block mb-1">会议日期</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-zinc-500 block mb-1">地点 / 会议链接</label>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-zinc-500 block mb-1">参会人员</label>
              <input
                value={attendees}
                onChange={(e) => setAttendees(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-500 block mb-1">核心讨论要点</label>
            <textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows={4}
              className="w-full text-xs p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-zinc-500">分工行动项 (Action Items)</label>
              <button
                onClick={addAction}
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:underline"
              >
                <Plus className="w-3.5 h-3.5" /> 添加一项
              </button>
            </div>
            {actions.map((a) => (
              <div key={a.id} className="grid grid-cols-12 gap-1.5 items-center">
                <input
                  value={a.task}
                  onChange={(e) => updateAction(a.id, 'task', e.target.value)}
                  placeholder="任务内容"
                  className="col-span-6 text-xs px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
                />
                <input
                  value={a.owner}
                  onChange={(e) => updateAction(a.id, 'owner', e.target.value)}
                  placeholder="负责人"
                  className="col-span-2 text-xs px-2 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
                />
                <input
                  value={a.due}
                  onChange={(e) => updateAction(a.id, 'due', e.target.value)}
                  placeholder="截止时间"
                  className="col-span-3 text-xs px-2 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
                />
                <button
                  onClick={() => removeAction(a.id)}
                  className="col-span-1 flex justify-center text-zinc-400 hover:text-rose-500"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Live Preview */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-col gap-2">
          <div className="text-xs font-semibold text-zinc-500">实时排版预览（Markdown / 群聊纯文本）</div>
          <pre className="flex-1 whitespace-pre-wrap font-mono text-xs leading-relaxed bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 text-zinc-800 dark:text-zinc-200 overflow-y-auto">
            {markdown}
          </pre>
        </div>
      </div>
    </div>
  );
};
