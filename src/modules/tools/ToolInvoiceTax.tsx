import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

function amountToChineseRmb(n: number): string {
  if (isNaN(n) || !isFinite(n)) return '请输入有效金额';
  if (n < 0) return '负' + amountToChineseRmb(-n);
  if (n === 0) return '零元整';

  const fraction = ['角', '分'];
  const digit = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
  const unit = [
    ['元', '万', '亿'],
    ['', '拾', '佰', '仟'],
  ];

  let s = '';
  const dec = Math.round((n - Math.floor(n)) * 100);
  const jiao = Math.floor(dec / 10);
  const fen = dec % 10;
  if (jiao > 0) s += digit[jiao] + fraction[0];
  if (fen > 0) s += (jiao === 0 ? '零' : '') + digit[fen] + fraction[1];
  s = s || '整';

  let intPart = Math.floor(n);
  for (let i = 0; i < unit[0].length && intPart > 0; i++) {
    let p = '';
    for (let j = 0; j < unit[1].length && intPart > 0; j++) {
      p = digit[intPart % 10] + unit[1][j] + p;
      intPart = Math.floor(intPart / 10);
    }
    p = p.replace(/(零.)*零$/, '').replace(/^$/, '零');
    s = p + unit[0][i] + s;
  }

  return s
    .replace(/(零.)*零元/, '元')
    .replace(/(零.)+/g, '零')
    .replace(/^整$/, '零元整');
}

const TAX_RATES = [1, 3, 6, 9, 13];

export const ToolInvoiceTax: React.FC = () => {
  const [amount, setAmount] = useState('12345.67');
  const [rate, setRate] = useState(6);
  const [copied, setCopied] = useState(false);

  const num = parseFloat(amount) || 0;
  const rmbUpper = amountToChineseRmb(num);

  // Assume input is tax-inclusive (含税价)
  const preTax = num / (1 + rate / 100);
  const taxVal = num - preTax;

  const copyUpper = async () => {
    await navigator.clipboard.writeText(rmbUpper);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">💴 人民币大写 & 发票税额计算</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          社团报销、财务作业、开具发票必备：数字金额一键转规范中文大写 + 含税/不含税拆分
        </p>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
        <div>
          <label className="text-xs font-semibold text-zinc-500 block mb-1.5">输入金额 (人民币元)</label>
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full text-2xl font-mono font-bold px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none"
          />
        </div>

        <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/30 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs text-amber-800 dark:text-amber-300">规范财务中文大写</div>
            <div className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100 mt-1 break-all">
              {rmbUpper}
            </div>
          </div>
          <button
            onClick={copyUpper}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? '已复制' : '复制大写'}
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">增值税发票价税分离（按上方金额为含税价）</span>
          <div className="flex gap-1.5">
            {TAX_RATES.map((r) => (
              <button
                key={r}
                onClick={() => setRate(r)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                  rate === r
                    ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                    : 'bg-zinc-50 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
                }`}
              >
                {r}%
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
            <div className="text-xs text-zinc-500">含税总价</div>
            <div className="text-lg font-bold text-zinc-900 dark:text-zinc-100 tabular-nums mt-0.5">¥{num.toFixed(2)}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
            <div className="text-xs text-zinc-500">不含税金额</div>
            <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">¥{preTax.toFixed(2)}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
            <div className="text-xs text-zinc-500">增值税额 ({rate}%)</div>
            <div className="text-lg font-bold text-sky-600 dark:text-sky-400 tabular-nums mt-0.5">¥{taxVal.toFixed(2)}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
