import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, Download, Search, FileText } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

interface NoteItem {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
}

const DEFAULT_NOTES: NoteItem[] = [
  {
    id: 'welcome-note',
    title: '期末复习总纲示例',
    updatedAt: '今天',
    content: `# 期末复习总纲\n\n## 1. 核心重点\n- **高数**：泰勒展开、定积分应用、微分方程\n- **英语四六级**：高频阅读同义替换 + 作文万能模板\n- **专业课**：整理近三年真题错题本\n\n## 2. 本周计划\n> 每天至少完成 4 个番茄钟专注自习，保持作息规律。\n\n\`\`\`\n今日进度：已完成 60%\n\`\`\`\n`,
  },
];

function renderSimpleMarkdown(md: string): string {
  const escaped = md
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  const lines = escaped.split('\n');
  const html: string[] = [];
  let inCode = false;

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      if (inCode) {
        html.push('</code></pre>');
        inCode = false;
      } else {
        html.push('<pre class="bg-zinc-100 dark:bg-zinc-800 p-3 rounded-lg text-xs overflow-x-auto my-2 font-mono"><code>');
        inCode = true;
      }
      continue;
    }
    if (inCode) {
      html.push(line + '\n');
      continue;
    }

    const fmt = (s: string) =>
      s
        .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-zinc-900 dark:text-zinc-100">$1</strong>')
        .replace(/`([^`]+)`/g, '<code class="px-1 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-xs font-mono">$1</code>');

    if (line.startsWith('### ')) {
      html.push(`<h3 class="text-base font-bold mt-4 mb-1.5 text-zinc-900 dark:text-zinc-100">${fmt(line.slice(4))}</h3>`);
    } else if (line.startsWith('## ')) {
      html.push(`<h2 class="text-lg font-bold mt-5 mb-2 text-zinc-900 dark:text-zinc-100 border-b border-zinc-200 dark:border-zinc-800 pb-1">${fmt(line.slice(3))}</h2>`);
    } else if (line.startsWith('# ')) {
      html.push(`<h1 class="text-xl font-bold mt-2 mb-3 text-zinc-900 dark:text-zinc-100">${fmt(line.slice(2))}</h1>`);
    } else if (line.startsWith('> ')) {
      html.push(`<blockquote class="border-l-3 border-zinc-400 pl-3 py-1 my-2 text-zinc-600 dark:text-zinc-400 italic">${fmt(line.slice(2))}</blockquote>`);
    } else if (/^[-*]\s+/.test(line)) {
      html.push(`<li class="ml-5 list-disc my-1 text-sm text-zinc-700 dark:text-zinc-300">${fmt(line.replace(/^[-*]\s+/, ''))}</li>`);
    } else if (line.trim() === '') {
      html.push('<div class="h-2"></div>');
    } else {
      html.push(`<p class="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 my-1">${fmt(line)}</p>`);
    }
  }
  if (inCode) html.push('</code></pre>');
  return html.join('');
}

export const ToolMarkdownNotes: React.FC = () => {
  const [notes, setNotes] = useState<NoteItem[]>(() => loadStorage('md_notes_v1', DEFAULT_NOTES));
  const [activeId, setActiveId] = useState<string>(() => notes[0]?.id || '');
  const [query, setQuery] = useState('');

  useEffect(() => {
    saveStorage('md_notes_v1', notes);
  }, [notes]);

  const activeNote = notes.find((n) => n.id === activeId) || notes[0];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
    );
  }, [notes, query]);

  const createNote = () => {
    const id = `note-${Date.now()}`;
    const item: NoteItem = {
      id,
      title: `未命名笔记 ${notes.length + 1}`,
      content: `# 新笔记\n\n在这里记录灵感、课堂笔记或待办事项...\n`,
      updatedAt: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    };
    setNotes([item, ...notes]);
    setActiveId(id);
  };

  const updateActive = (patch: Partial<NoteItem>) => {
    if (!activeNote) return;
    const now = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    setNotes((prev) =>
      prev.map((n) => (n.id === activeNote.id ? { ...n, ...patch, updatedAt: now } : n))
    );
  };

  const deleteNote = (id: string) => {
    if (notes.length <= 1) return;
    const next = notes.filter((n) => n.id !== id);
    setNotes(next);
    if (activeId === id) setActiveId(next[0].id);
  };

  const downloadMd = () => {
    if (!activeNote) return;
    const blob = new Blob([activeNote.content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeNote.title || 'note'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">📓 本地极简双栏笔记</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            实时 Markdown 写作与预览，数据自动保存在本地浏览器，支持一键导出 .md 文件
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={createNote}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium hover:opacity-90"
          >
            <Plus className="w-3.5 h-3.5" /> 新建笔记
          </button>
          <button
            onClick={downloadMd}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 text-xs font-medium hover:bg-zinc-50"
          >
            <Download className="w-3.5 h-3.5" /> 导出 .md
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[520px]">
        {/* Sidebar list */}
        <div className="lg:col-span-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-3 flex flex-col gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索笔记..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
            />
          </div>
          <div className="space-y-1.5 overflow-y-auto max-h-[440px]">
            {filtered.map((n) => {
              const selected = activeNote?.id === n.id;
              return (
                <div
                  key={n.id}
                  onClick={() => setActiveId(n.id)}
                  className={`group flex items-center justify-between gap-2 p-2.5 rounded-xl cursor-pointer transition ${
                    selected
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                      : 'hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 shrink-0 opacity-70" />
                      {n.title || '无标题'}
                    </div>
                    <div className={`text-[10px] mt-0.5 ${selected ? 'opacity-75' : 'text-zinc-400'}`}>
                      更新于 {n.updatedAt} · {n.content.length} 字
                    </div>
                  </div>
                  {notes.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNote(n.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-rose-500/20 text-rose-400 transition"
                      title="删除笔记"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Editor & Preview */}
        {activeNote && (
          <div className="lg:col-span-9 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-col gap-3">
            <input
              value={activeNote.title}
              onChange={(e) => updateActive({ title: e.target.value })}
              placeholder="输入笔记标题..."
              className="text-base font-bold bg-transparent border-b border-zinc-200 dark:border-zinc-800 pb-2 text-zinc-900 dark:text-zinc-100 focus:outline-none"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
              <textarea
                value={activeNote.content}
                onChange={(e) => updateActive({ content: e.target.value })}
                placeholder="使用 Markdown 书写笔记..."
                className="w-full min-h-[400px] font-mono text-xs leading-relaxed bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 text-zinc-800 dark:text-zinc-200 focus:outline-none resize-none"
              />
              <div
                className="min-h-[400px] overflow-y-auto bg-zinc-50/50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4"
                dangerouslySetInnerHTML={{ __html: renderSimpleMarkdown(activeNote.content) }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
