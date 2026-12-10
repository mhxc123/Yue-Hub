import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Download, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';

type Tab = 'qr' | 'text' | 'json' | 'md';

function simpleMarkdownToHtml(md: string): string {
  return md
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/^### (.*$)/gim, '<h3 class="text-lg font-bold mt-3 mb-1">$1</h3>')
    .replace(/^## (.*$)/gim, '<h2 class="text-xl font-bold mt-4 mb-2">$1</h2>')
    .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-extrabold mt-4 mb-2 text-indigo-400">$1</h1>')
    .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/gim, '<em>$1</em>')
    .replace(/`(.*?)`/gim, '<code class="px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 text-xs font-mono">$1</code>')
    .replace(/^\- (.*$)/gim, '<li class="ml-5 list-disc">$1</li>')
    .replace(/\n/gim, '<br />');
}

export const ToolTextQr: React.FC = () => {
  const { darkMode } = useApp();
  const [tab, setTab] = useState<Tab>('qr');
  const [copied, setCopied] = useState(false);

  // QR
  const [qrText, setQrText] = useState('https://campushub.local · 欢迎使用星辰百宝箱！');
  const [qrColor, setQrColor] = useState('#1e1b4b');
  const [qrDataUrl, setQrDataUrl] = useState('');

  // Text stats
  const [text, setText] = useState('在这里粘贴论文段落或文章，即可实时统计中英文字符数、行数，并支持一键去重与大小写转换。');

  // JSON
  const [jsonIn, setJsonIn] = useState('{"name":"Campus Hub","modules":23,"free":true,"tags":["游戏","工具","大学"]}');
  const [jsonOut, setJsonOut] = useState('');
  const [jsonErr, setJsonErr] = useState('');

  // Markdown
  const [mdText, setMdText] = useState('# 期末复习提纲\n\n## 一、核心知识点\n- **数据结构**：链表、二叉树、图论\n- *计算机网络*：TCP 三次握手与 HTTP/2\n- 代码片段：`console.log("加油！")`\n');

  useEffect(() => {
    if (!qrText.trim()) return;
    QRCode.toDataURL(qrText, { width: 280, margin: 2, color: { dark: qrColor, light: '#ffffff' } })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [qrText, qrColor]);

  const copyText = (val: string) => {
    navigator.clipboard.writeText(val);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const formatJson = (indent: number) => {
    try {
      const parsed = JSON.parse(jsonIn);
      setJsonOut(JSON.stringify(parsed, null, indent));
      setJsonErr('');
    } catch (e) {
      setJsonErr(e instanceof Error ? e.message : 'JSON 语法有误');
    }
  };

  const cnChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
  const enWords = (text.match(/[a-zA-Z0-9]+/g) || []).length;
  const lines = text ? text.split('\n').length : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'qr', label: '📱 二维码生成' },
          { id: 'text', label: '📝 字数统计 & 文本处理' },
          { id: 'json', label: '🧩 JSON 格式化' },
          { id: 'md', label: '📖 Markdown 预览' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as Tab)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
              tab === t.id
                ? 'bg-teal-500 text-slate-950'
                : darkMode
                ? 'bg-slate-900 border border-slate-800 text-slate-300'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'qr' && (
        <div className={`p-6 rounded-3xl border grid grid-cols-1 md:grid-cols-2 gap-6 items-center ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-slate-400">输入网址或任意文本</label>
              <textarea
                rows={4}
                value={qrText}
                onChange={(e) => setQrText(e.target.value)}
                className="w-full mt-1 p-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm outline-none"
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="text-xs text-slate-400">二维码颜色</label>
              <input type="color" value={qrColor} onChange={(e) => setQrColor(e.target.value)} className="w-9 h-9 rounded cursor-pointer" />
            </div>
            {qrDataUrl && (
              <a
                href={qrDataUrl}
                download="qrcode.png"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold text-sm"
              >
                <Download className="w-4 h-4" /> 下载二维码 PNG
              </a>
            )}
          </div>
          <div className="flex justify-center">
            {qrDataUrl && <img src={qrDataUrl} alt="QR Code" className="rounded-2xl shadow-xl border-4 border-white" />}
          </div>
        </div>
      )}

      {tab === 'text' && (
        <div className={`p-6 rounded-3xl border space-y-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: '总字符数', val: text.length },
              { label: '中文汉字', val: cnChars },
              { label: '英文/数字词', val: enWords },
              { label: '总行数', val: lines },
            ].map((s) => (
              <div key={s.label} className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-center">
                <div className="text-xs text-slate-400">{s.label}</div>
                <div className="text-xl font-extrabold text-teal-400 mt-0.5">{s.val}</div>
              </div>
            ))}
          </div>
          <textarea
            rows={7}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-white text-sm outline-none"
          />
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setText(Array.from(new Set(text.split('\n'))).join('\n'))} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs text-white cursor-pointer">
              按行去重
            </button>
            <button onClick={() => setText(text.replace(/\s+/g, ' ').trim())} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs text-white cursor-pointer">
              合并多余空格
            </button>
            <button onClick={() => setText(text.toUpperCase())} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs text-white cursor-pointer">
              全部大写
            </button>
            <button onClick={() => setText(text.toLowerCase())} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs text-white cursor-pointer">
              全部小写
            </button>
            <button onClick={() => copyText(text)} className="px-3 py-1.5 rounded-xl bg-teal-500 text-xs text-slate-950 font-bold flex items-center gap-1 cursor-pointer">
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} 复制
            </button>
          </div>
        </div>
      )}

      {tab === 'json' && (
        <div className={`p-6 rounded-3xl border space-y-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => formatJson(2)} className="px-4 py-2 rounded-xl bg-teal-500 text-slate-950 text-xs font-bold cursor-pointer">美化格式化</button>
            <button onClick={() => formatJson(0)} className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-semibold cursor-pointer">压缩为一行</button>
            {jsonOut && (
              <button onClick={() => copyText(jsonOut)} className="px-4 py-2 rounded-xl bg-indigo-500 text-white text-xs font-semibold cursor-pointer">
                {copied ? '已复制' : '复制结果'}
              </button>
            )}
          </div>
          {jsonErr && <div className="p-3 rounded-xl bg-rose-500/15 text-rose-400 text-xs">❌ {jsonErr}</div>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <textarea
              rows={10}
              value={jsonIn}
              onChange={(e) => setJsonIn(e.target.value)}
              className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-white font-mono text-xs outline-none"
            />
            <pre className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-emerald-300 font-mono text-xs overflow-auto max-h-64">
              {jsonOut || '点击上方按钮进行格式化或压缩...'}
            </pre>
          </div>
        </div>
      )}

      {tab === 'md' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <textarea
            rows={12}
            value={mdText}
            onChange={(e) => setMdText(e.target.value)}
            className="p-4 rounded-3xl bg-slate-900 border border-slate-800 text-white font-mono text-sm outline-none"
          />
          <div
            className={`p-5 rounded-3xl border prose-sm overflow-auto ${darkMode ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-800'}`}
            dangerouslySetInnerHTML={{ __html: simpleMarkdownToHtml(mdText) }}
          />
        </div>
      )}
    </div>
  );
};
