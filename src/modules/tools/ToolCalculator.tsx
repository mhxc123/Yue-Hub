import React, { useState } from 'react';
import { Delete, History } from 'lucide-react';
import { useApp } from '../../context/AppContext';

type Tab = 'calc' | 'unit' | 'base';

const UNITS: Record<string, { label: string; items: { id: string; name: string; factor: number }[] }> = {
  length: {
    label: '长度',
    items: [
      { id: 'mm', name: '毫米 (mm)', factor: 0.001 },
      { id: 'cm', name: '厘米 (cm)', factor: 0.01 },
      { id: 'm', name: '米 (m)', factor: 1 },
      { id: 'km', name: '千米 (km)', factor: 1000 },
      { id: 'inch', name: '英寸 (in)', factor: 0.0254 },
      { id: 'ft', name: '英尺 (ft)', factor: 0.3048 },
      { id: 'mi', name: '英里 (mi)', factor: 1609.344 },
    ],
  },
  weight: {
    label: '重量',
    items: [
      { id: 'mg', name: '毫克 (mg)', factor: 0.001 },
      { id: 'g', name: '克 (g)', factor: 1 },
      { id: 'kg', name: '千克 (kg)', factor: 1000 },
      { id: 'jin', name: '斤', factor: 500 },
      { id: 'lb', name: '磅 (lb)', factor: 453.59237 },
      { id: 'oz', name: '盎司 (oz)', factor: 28.3495 },
    ],
  },
  data: {
    label: '数据存储',
    items: [
      { id: 'B', name: '字节 (B)', factor: 1 },
      { id: 'KB', name: 'KB', factor: 1024 },
      { id: 'MB', name: 'MB', factor: 1024 ** 2 },
      { id: 'GB', name: 'GB', factor: 1024 ** 3 },
      { id: 'TB', name: 'TB', factor: 1024 ** 4 },
    ],
  },
  area: {
    label: '面积',
    items: [
      { id: 'cm2', name: '平方厘米 (cm²)', factor: 0.0001 },
      { id: 'm2', name: '平方米 (m²)', factor: 1 },
      { id: 'mu', name: '亩', factor: 666.6667 },
      { id: 'ha', name: '公顷 (ha)', factor: 10000 },
      { id: 'km2', name: '平方千米 (km²)', factor: 1000000 },
    ],
  },
};

function safeEvalMath(expr: string): string {
  try {
    const sanitized = expr
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/π/g, 'Math.PI')
      .replace(/\be\b/g, 'Math.E')
      .replace(/sin\(/g, 'Math.sin(')
      .replace(/cos\(/g, 'Math.cos(')
      .replace(/tan\(/g, 'Math.tan(')
      .replace(/log\(/g, 'Math.log10(')
      .replace(/ln\(/g, 'Math.log(')
      .replace(/sqrt\(/g, 'Math.sqrt(')
      .replace(/\^/g, '**');
    if (/[^0-9+\-*/().,% \tMathPIEsincoagqrt*]/.test(sanitized.replace(/Math\.\w+/g, ''))) {
      return '格式错误';
    }
    // eslint-disable-next-line no-new-func
    const val = Function(`"use strict"; return (${sanitized})`)();
    if (typeof val !== 'number' || !Number.isFinite(val)) return '无意义';
    return Number(val.toPrecision(12)).toString();
  } catch {
    return '格式错误';
  }
}

export const ToolCalculator: React.FC = () => {
  const { darkMode } = useApp();
  const [tab, setTab] = useState<Tab>('calc');

  // Scientific calc
  const [expr, setExpr] = useState('');
  const [result, setResult] = useState('0');
  const [history, setHistory] = useState<{ expr: string; res: string }[]>([]);

  // Unit converter
  const [unitCat, setUnitCat] = useState<string>('length');
  const [unitVal, setUnitVal] = useState('1');
  const [fromUnit, setFromUnit] = useState('m');
  const [toUnit, setToUnit] = useState('cm');
  const [tempC, setTempC] = useState('25');

  // Base converter
  const [decStr, setDecStr] = useState('255');

  const append = (tok: string) => setExpr((e) => e + tok);
  const evaluate = () => {
    if (!expr.trim()) return;
    const res = safeEvalMath(expr);
    setResult(res);
    if (res !== '格式错误' && res !== '无意义') {
      setHistory((prev) => [{ expr, res }, ...prev].slice(0, 12));
    }
  };

  const keys = [
    ['sin(', 'cos(', 'tan(', 'sqrt(', 'C'],
    ['log(', 'ln(', '(', ')', '⌫'],
    ['π', '7', '8', '9', '÷'],
    ['^', '4', '5', '6', '×'],
    ['%', '1', '2', '3', '-'],
    ['e', '0', '.', '=', '+'],
  ];

  const catObj = UNITS[unitCat];
  const fromFactor = catObj.items.find((i) => i.id === fromUnit)?.factor ?? catObj.items[0].factor;
  const toFactor = catObj.items.find((i) => i.id === toUnit)?.factor ?? catObj.items[1].factor;
  const converted = ((parseFloat(unitVal) || 0) * fromFactor) / toFactor;

  const numDec = parseInt(decStr, 10);
  const validDec = !Number.isNaN(numDec);

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex gap-2">
        {[
          { id: 'calc', label: '🧮 科学计算器' },
          { id: 'unit', label: '📏 单位 & 温度换算' },
          { id: 'base', label: '💻 进制转换' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as Tab)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
              tab === t.id
                ? 'bg-indigo-500 text-white'
                : darkMode
                ? 'bg-slate-900 border border-slate-800 text-slate-300'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'calc' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className={`lg:col-span-2 p-5 rounded-3xl border space-y-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="p-4 rounded-2xl bg-slate-950 text-right border border-slate-800">
              <input
                value={expr}
                onChange={(e) => setExpr(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && evaluate()}
                placeholder="输入表达式，如 sin(π/2) + 2^10"
                className="w-full bg-transparent text-right text-slate-400 text-sm outline-none font-mono"
              />
              <div className="text-3xl font-extrabold text-white mt-1 font-mono truncate">{result}</div>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {keys.flat().map((k) => {
                const isEq = k === '=';
                const isOp = ['+', '-', '×', '÷', '^', '%'].includes(k);
                const isAct = k === 'C' || k === '⌫';
                return (
                  <button
                    key={k}
                    onClick={() => {
                      if (k === 'C') { setExpr(''); setResult('0'); }
                      else if (k === '⌫') setExpr((e) => e.slice(0, -1));
                      else if (k === '=') evaluate();
                      else append(k);
                    }}
                    className={`py-3.5 rounded-xl font-bold text-sm sm:text-base transition-all active:scale-95 cursor-pointer ${
                      isEq
                        ? 'bg-indigo-500 hover:bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                        : isAct
                        ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-400'
                        : isOp
                        ? 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-400'
                        : darkMode
                        ? 'bg-slate-800 hover:bg-slate-700 text-slate-100'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                    }`}
                  >
                    {k === '⌫' ? <Delete className="w-4 h-4 mx-auto" /> : k}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={`p-5 rounded-3xl border space-y-3 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-1.5">
                <History className="w-4 h-4 text-indigo-400" /> 计算历史
              </h3>
              {history.length > 0 && (
                <button onClick={() => setHistory([])} className="text-xs text-slate-400 hover:text-rose-400 cursor-pointer">
                  清空
                </button>
              )}
            </div>
            {history.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">暂无计算记录</p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {history.map((h, i) => (
                  <button
                    key={i}
                    onClick={() => { setExpr(h.expr); setResult(h.res); }}
                    className="w-full text-left p-2.5 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <div className="text-xs text-slate-400 font-mono truncate">{h.expr}</div>
                    <div className="text-sm font-bold text-indigo-400 font-mono">= {h.res}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'unit' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className={`p-6 rounded-3xl border space-y-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(UNITS).map(([k, v]) => (
                <button
                  key={k}
                  onClick={() => {
                    setUnitCat(k);
                    setFromUnit(v.items[0].id);
                    setToUnit(v.items[1].id);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    unitCat === k ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-400">输入数值</label>
                <input
                  type="number"
                  value={unitVal}
                  onChange={(e) => setUnitVal(e.target.value)}
                  className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400">源单位</label>
                <select
                  value={fromUnit}
                  onChange={(e) => setFromUnit(e.target.value)}
                  className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white outline-none"
                >
                  {catObj.items.map((u) => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400">目标单位</label>
              <select
                value={toUnit}
                onChange={(e) => setToUnit(e.target.value)}
                className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white outline-none"
              >
                {catObj.items.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>

            <div className="p-4 rounded-2xl bg-indigo-500/15 border border-indigo-500/30">
              <div className="text-xs text-indigo-300">换算结果</div>
              <div className="text-2xl font-extrabold text-indigo-400 mt-1 font-mono">
                {Number(converted.toPrecision(10))} {toUnit}
              </div>
            </div>
          </div>

          <div className={`p-6 rounded-3xl border space-y-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <h3 className="font-bold">🌡️ 温度快速换算</h3>
            <div>
              <label className="text-xs text-slate-400">摄氏度 (°C)</label>
              <input
                type="number"
                value={tempC}
                onChange={(e) => setTempC(e.target.value)}
                className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <div className="text-xs text-slate-400">华氏度 (°F)</div>
                <div className="text-xl font-extrabold text-amber-400 mt-1">
                  {((parseFloat(tempC) || 0) * 1.8 + 32).toFixed(2)} °F
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <div className="text-xs text-slate-400">开尔文 (K)</div>
                <div className="text-xl font-extrabold text-cyan-400 mt-1">
                  {((parseFloat(tempC) || 0) + 273.15).toFixed(2)} K
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'base' && (
        <div className={`p-6 rounded-3xl border space-y-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div>
            <label className="text-xs text-slate-400">输入十进制整数</label>
            <input
              type="text"
              value={decStr}
              onChange={(e) => setDecStr(e.target.value.replace(/[^0-9-]/g, ''))}
              className="w-full mt-1 px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-lg outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { label: '二进制 (BIN)', val: validDec ? numDec.toString(2) : '--', color: 'text-emerald-400' },
              { label: '八进制 (OCT)', val: validDec ? numDec.toString(8) : '--', color: 'text-amber-400' },
              { label: '十六进制 (HEX)', val: validDec ? '0x' + numDec.toString(16).toUpperCase() : '--', color: 'text-cyan-400' },
            ].map((b) => (
              <div key={b.label} className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <div className="text-xs text-slate-400">{b.label}</div>
                <div className={`text-lg font-extrabold font-mono mt-1 break-all ${b.color}`}>{b.val}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
