import React, { useState } from 'react';

type Mat = number[][];

function makeMat(n: number, fill = 0): Mat {
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (fill === -1 ? (r === c ? 1 : 0) : fill)));
}

function det(m: Mat): number {
  const n = m.length;
  if (n === 1) return m[0][0];
  if (n === 2) return m[0][0] * m[1][1] - m[0][1] * m[1][0];
  let sum = 0;
  for (let c = 0; c < n; c++) {
    const sub = m.slice(1).map((row) => row.filter((_, ci) => ci !== c));
    sum += (c % 2 === 0 ? 1 : -1) * m[0][c] * det(sub);
  }
  return sum;
}

function transpose(m: Mat): Mat {
  return m[0].map((_, c) => m.map((row) => row[c]));
}

function addMat(a: Mat, b: Mat): Mat {
  return a.map((row, r) => row.map((v, c) => v + b[r][c]));
}

function mulMat(a: Mat, b: Mat): Mat {
  const n = a.length;
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => {
      let s = 0;
      for (let k = 0; k < n; k++) s += a[r][k] * b[k][c];
      return Number(s.toFixed(4));
    })
  );
}

function invertMat(m: Mat): Mat | null {
  const d = det(m);
  if (Math.abs(d) < 1e-9) return null;
  const n = m.length;
  if (n === 2) {
    return [
      [Number((m[1][1] / d).toFixed(3)), Number((-m[0][1] / d).toFixed(3))],
      [Number((-m[1][0] / d).toFixed(3)), Number((m[0][0] / d).toFixed(3))],
    ];
  }
  const adj: Mat = Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => {
      const sub = m.filter((_, ri) => ri !== r).map((row) => row.filter((_, ci) => ci !== c));
      return ((r + c) % 2 === 0 ? 1 : -1) * det(sub);
    })
  );
  return transpose(adj).map((row) => row.map((v) => Number((v / d).toFixed(3))));
}

export const ToolMatrixCalc: React.FC = () => {
  const [n, setN] = useState<2 | 3>(3);
  const [matA, setMatA] = useState<Mat>([
    [1, 2, 0],
    [0, 1, 1],
    [2, 0, 1],
  ]);
  const [matB, setMatB] = useState<Mat>([
    [2, 0, 1],
    [1, 1, 0],
    [0, 3, 1],
  ]);
  const [resTitle, setResTitle] = useState('点击下方运算按钮查看结果');
  const [resMat, setResMat] = useState<Mat | null>(null);
  const [resScalar, setResScalar] = useState<string | null>(null);

  const changeSize = (nextN: 2 | 3) => {
    setN(nextN);
    setMatA(makeMat(nextN, -1));
    setMatB(makeMat(nextN, 1));
    setResMat(null);
    setResScalar(null);
  };

  const renderGrid = (label: string, m: Mat, setM: React.Dispatch<React.SetStateAction<Mat>>) => (
    <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
      <div className="text-xs font-bold text-slate-400">{label}</div>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {m.map((row, r) =>
          row.map((val, c) => (
            <input
              key={`${r}-${c}`}
              type="number"
              value={val}
              onChange={(e) => {
                const next = m.map((rw) => [...rw]);
                next[r][c] = parseFloat(e.target.value) || 0;
                setM(next);
              }}
              className="w-full px-2 py-2 rounded-xl bg-slate-950 border border-slate-800 text-center font-mono text-sm outline-none"
            />
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {([2, 3] as const).map((sz) => (
            <button
              key={sz}
              onClick={() => changeSize(sz)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                n === sz ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
              }`}
            >
              {sz}×{sz} 方阵
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-400">线性代数 / 考研数学矩阵演算助手</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderGrid('矩阵 A', matA, setMatA)}
        {renderGrid('矩阵 B', matB, setMatB)}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => { setResTitle('行列式 det(A)'); setResScalar(String(Number(det(matA).toFixed(4)))); setResMat(null); }}
          className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold cursor-pointer"
        >
          det(A) 行列式
        </button>
        <button
          onClick={() => { setResTitle('转置矩阵 Aᵀ'); setResMat(transpose(matA)); setResScalar(null); }}
          className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold cursor-pointer"
        >
          Aᵀ 转置
        </button>
        <button
          onClick={() => {
            const inv = invertMat(matA);
            setResTitle(inv ? '逆矩阵 A⁻¹' : '逆矩阵 A⁻¹（不可逆，det(A)=0）');
            setResMat(inv);
            setResScalar(inv ? null : '矩阵奇异（行列式为 0），不存在逆矩阵');
          }}
          className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold cursor-pointer"
        >
          A⁻¹ 逆矩阵
        </button>
        <button
          onClick={() => { setResTitle('矩阵相加 A + B'); setResMat(addMat(matA, matB)); setResScalar(null); }}
          className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold cursor-pointer"
        >
          A + B
        </button>
        <button
          onClick={() => { setResTitle('矩阵乘法 A × B'); setResMat(mulMat(matA, matB)); setResScalar(null); }}
          className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold cursor-pointer"
        >
          A × B
        </button>
      </div>

      <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="text-xs font-bold text-blue-600 dark:text-blue-400">{resTitle}</div>
        {resScalar && <div className="text-2xl font-extrabold font-mono">{resScalar}</div>}
        {resMat && (
          <div className="grid gap-2 max-w-xs" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
            {resMat.flat().map((v, i) => (
              <div key={i} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-center font-mono font-bold text-sm">
                {v}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
