import React, { useState } from 'react';
import { Copy, Check, ArrowRightLeft, Table2, Minimize2, Maximize2 } from 'lucide-react';

const SAMPLE_JSON = `{
  "project": "小满百宝箱",
  "version": "1.0.0",
  "features": [
    { "name": "经典小游戏", "count": 40, "offline": true },
    { "name": "通用实用工具", "count": 32, "offline": true },
    { "name": "大学生专属模块", "count": 28, "offline": true }
  ]
}`;

function jsonToYaml(value: unknown, indent = 0): string {
  const pad = '  '.repeat(indent);
  if (value === null) return 'null';
  if (typeof value === 'boolean' || typeof value === 'number') return String(value);
  if (typeof value === 'string') {
    if (value === '' || /[:#\n"']|^\s|\s$/.test(value)) {
      return JSON.stringify(value);
    }
    return value;
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    return value
      .map((item) => {
        if (item !== null && typeof item === 'object' && !Array.isArray(item)) {
          const entries = Object.entries(item as Record<string, unknown>);
          if (entries.length === 0) return `${pad}- {}`;
          const [firstKey, firstVal] = entries[0];
          const firstLine = `${pad}- ${firstKey}: ${formatChild(firstVal, indent + 2)}`;
          const restLines = entries
            .slice(1)
            .map(([k, v]) => `${pad}  ${k}: ${formatChild(v, indent + 2)}`);
          return [firstLine, ...restLines].join('\n');
        }
        return `${pad}- ${formatChild(item, indent + 1)}`;
      })
      .join('\n');
  }
  const obj = value as Record<string, unknown>;
  const entries = Object.entries(obj);
  if (entries.length === 0) return '{}';
  return entries
    .map(([k, v]) => `${pad}${k}: ${formatChild(v, indent + 1)}`)
    .join('\n');
}

function formatChild(v: unknown, indent: number): string {
  if (v !== null && typeof v === 'object') {
    if (Array.isArray(v) && v.length === 0) return '[]';
    if (!Array.isArray(v) && Object.keys(v as object).length === 0) return '{}';
    return '\n' + jsonToYaml(v, indent);
  }
  return jsonToYaml(v, indent);
}

function parseScalar(raw: string): unknown {
  const s = raw.trim();
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (s === 'null' || s === '~') return null;
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  return s;
}

// Lightweight YAML subset parser for common config files (objects, arrays, scalars)
function simpleYamlToJson(yaml: string): unknown {
  const lines = yaml
    .split(/\r?\n/)
    .map((l) => l.replace(/\t/g, '  '))
    .filter((l) => l.trim() !== '' && !l.trim().startsWith('#'));

  let idx = 0;

  function parseBlock(baseIndent: number): unknown {
    if (idx >= lines.length) return null;
    const isArray = lines[idx].trim().startsWith('- ');
    if (isArray) {
      const arr: unknown[] = [];
      while (idx < lines.length) {
        const line = lines[idx];
        const indent = line.search(/\S/);
        if (indent < baseIndent) break;
        if (!line.trim().startsWith('- ')) break;
        const rest = line.trim().slice(2);
        idx++;
        if (rest === '') {
          arr.push(parseBlock(indent + 2));
        } else if (rest.includes(': ')) {
          const obj: Record<string, unknown> = {};
          const colonIdx = rest.indexOf(':');
          const k = rest.slice(0, colonIdx).trim();
          const v = rest.slice(colonIdx + 1).trim();
          obj[k] = v === '' ? parseBlock(indent + 4) : parseScalar(v);
          while (idx < lines.length) {
            const nextLine = lines[idx];
            const nextIndent = nextLine.search(/\S/);
            if (nextIndent <= indent || nextLine.trim().startsWith('- ')) break;
            const cIdx = nextLine.indexOf(':');
            if (cIdx === -1) break;
            const nk = nextLine.slice(0, cIdx).trim();
            const nv = nextLine.slice(cIdx + 1).trim();
            idx++;
            obj[nk] = nv === '' ? parseBlock(nextIndent + 2) : parseScalar(nv);
          }
          arr.push(obj);
        } else {
          arr.push(parseScalar(rest));
        }
      }
      return arr;
    }

    const obj: Record<string, unknown> = {};
    while (idx < lines.length) {
      const line = lines[idx];
      const indent = line.search(/\S/);
      if (indent < baseIndent) break;
      const cIdx = line.indexOf(':');
      if (cIdx === -1) {
        idx++;
        continue;
      }
      const key = line.slice(0, cIdx).trim();
      const val = line.slice(cIdx + 1).trim();
      idx++;
      if (val === '') {
        if (idx < lines.length && lines[idx].search(/\S/) > indent) {
          obj[key] = parseBlock(lines[idx].search(/\S/));
        } else {
          obj[key] = null;
        }
      } else {
        obj[key] = parseScalar(val);
      }
    }
    return obj;
  }

  return parseBlock(0);
}

function jsonToMarkdownTable(data: unknown): string {
  let rows: Record<string, unknown>[] = [];
  if (Array.isArray(data) && data.length > 0 && typeof data[0] === 'object') {
    rows = data as Record<string, unknown>[];
  } else if (data && typeof data === 'object') {
    const firstArr = Object.values(data as Record<string, unknown>).find(
      (v) => Array.isArray(v) && v.length > 0 && typeof v[0] === 'object'
    );
    if (firstArr) {
      rows = firstArr as Record<string, unknown>[];
    } else {
      rows = [data as Record<string, unknown>];
    }
  }
  if (rows.length === 0) return '请提供包含对象数组或对象的 JSON 数据';
  const cols = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
  const header = `| ${cols.join(' | ')} |`;
  const sep = `| ${cols.map(() => '---').join(' | ')} |`;
  const body = rows.map(
    (r) =>
      `| ${cols
        .map((c) => {
          const val = r[c];
          return typeof val === 'object' && val !== null ? JSON.stringify(val) : String(val ?? '');
        })
        .join(' | ')} |`
  );
  return [header, sep, ...body].join('\n');
}

export const ToolJsonYaml: React.FC = () => {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const runAction = (action: 'json2yaml' | 'yaml2json' | 'pretty' | 'minify' | 'mdtable') => {
    setError('');
    try {
      if (action === 'yaml2json') {
        const parsed = simpleYamlToJson(input);
        setOutput(JSON.stringify(parsed, null, 2));
        return;
      }
      const parsed = JSON.parse(input);
      if (action === 'json2yaml') setOutput(jsonToYaml(parsed));
      else if (action === 'pretty') setOutput(JSON.stringify(parsed, null, 2));
      else if (action === 'minify') setOutput(JSON.stringify(parsed));
      else if (action === 'mdtable') setOutput(jsonToMarkdownTable(parsed));
    } catch (e) {
      setError(`解析失败：${(e as Error).message}`);
    }
  };

  const copyOut = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🔄 JSON / YAML / 表格互转</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          纯本地配置格式互转：JSON 与 YAML 双向转换、压缩美化、以及 JSON 一键生成 Markdown 表格
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => runAction('json2yaml')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium hover:opacity-90"
        >
          <ArrowRightLeft className="w-3.5 h-3.5" /> JSON → YAML
        </button>
        <button
          onClick={() => runAction('yaml2json')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-medium hover:bg-zinc-50"
        >
          <ArrowRightLeft className="w-3.5 h-3.5" /> YAML → JSON
        </button>
        <button
          onClick={() => runAction('pretty')}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-medium hover:bg-zinc-50"
        >
          <Maximize2 className="w-3.5 h-3.5" /> JSON 美化
        </button>
        <button
          onClick={() => runAction('minify')}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-medium hover:bg-zinc-50"
        >
          <Minimize2 className="w-3.5 h-3.5" /> JSON 压缩
        </button>
        <button
          onClick={() => runAction('mdtable')}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-medium hover:bg-zinc-50"
        >
          <Table2 className="w-3.5 h-3.5" /> JSON → Markdown 表格
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">输入区 (JSON 或 YAML)</span>
            <button
              onClick={() => setInput(SAMPLE_JSON)}
              className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              填入示例
            </button>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={15}
            spellCheck={false}
            className="w-full font-mono text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-zinc-400 resize-y"
          />
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">转换结果</span>
            <button
              onClick={copyOut}
              disabled={!output}
              className="inline-flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 disabled:opacity-40"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? '已复制' : '复制结果'}
            </button>
          </div>
          <textarea
            value={output}
            readOnly
            rows={15}
            placeholder="点击上方转换按钮查看结果..."
            spellCheck={false}
            className="w-full font-mono text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 text-zinc-800 dark:text-zinc-200 focus:outline-none resize-y"
          />
        </div>
      </div>
    </div>
  );
};
