import React, { useState, useEffect } from 'react';
import { ShieldCheck, Copy, Check, Upload, KeyRound } from 'lucide-react';

async function digestBuffer(algo: 'SHA-1' | 'SHA-256' | 'SHA-512', data: BufferSource): Promise<string> {
  const hashBuf = await crypto.subtle.digest(algo, data);
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function decodeBase64Url(str: string): string {
  const base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
  const bin = atob(padded);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIyMDI2MDAxIiwibmFtZSI6Ilx1NWY5MFx1NGUyZCIsInJvbGUiOiJzdHVkZW50IiwiZXhwIjoxODkzNDU2MDAwfQ.signature_demo';

export const ToolJwtHash: React.FC = () => {
  const [tab, setTab] = useState<'hash' | 'jwt'>('hash');
  const [text, setText] = useState('Campus Hub 100-in-1');
  const [fileName, setFileName] = useState('');
  const [hashes, setHashes] = useState<{ sha1: string; sha256: string; sha512: string }>({
    sha1: '',
    sha256: '',
    sha512: '',
  });
  const [compareHash, setCompareHash] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  // JWT state
  const [jwtInput, setJwtInput] = useState(SAMPLE_JWT);

  useEffect(() => {
    if (fileName) return;
    let active = true;
    const enc = new TextEncoder().encode(text);
    Promise.all([
      digestBuffer('SHA-1', enc),
      digestBuffer('SHA-256', enc),
      digestBuffer('SHA-512', enc),
    ]).then(([sha1, sha256, sha512]) => {
      if (active) setHashes({ sha1, sha256, sha512 });
    });
    return () => {
      active = false;
    };
  }, [text, fileName]);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(`${file.name} (${(file.size / 1024).toFixed(1)} KB)`);
    const buf = await file.arrayBuffer();
    const [sha1, sha256, sha512] = await Promise.all([
      digestBuffer('SHA-1', buf),
      digestBuffer('SHA-256', buf),
      digestBuffer('SHA-512', buf),
    ]);
    setHashes({ sha1, sha256, sha512 });
  };

  const copyVal = async (key: string, val: string) => {
    await navigator.clipboard.writeText(val);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(''), 1400);
  };

  const parsedJwt = (() => {
    const parts = jwtInput.trim().split('.');
    if (parts.length < 2) return { error: '请输入合法的 JWT（至少包含 Header.Payload 两段）' };
    try {
      const header = JSON.parse(decodeBase64Url(parts[0]));
      const payload = JSON.parse(decodeBase64Url(parts[1]));
      const exp = typeof payload.exp === 'number' ? payload.exp * 1000 : null;
      return {
        header: JSON.stringify(header, null, 2),
        payload: JSON.stringify(payload, null, 2),
        expDate: exp ? new Date(exp).toLocaleString('zh-CN') : null,
        expired: exp ? Date.now() > exp : null,
      };
    } catch {
      return { error: 'JWT 解码失败，请检查 Base64URL 格式是否正确' };
    }
  })();

  const normCompare = compareHash.trim().toLowerCase();
  const isMatched =
    normCompare.length > 0 &&
    (normCompare === hashes.sha1 || normCompare === hashes.sha256 || normCompare === hashes.sha512);

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🛡️ 哈希校验 & JWT 解析</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            纯本地浏览器 Web Crypto 计算文本/文件 SHA 摘要，或离线解析 JWT 令牌载荷
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setTab('hash')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium border ${
              tab === 'hash'
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-white text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" /> 文件/文本哈希
          </button>
          <button
            onClick={() => setTab('jwt')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium border ${
              tab === 'jwt'
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-white text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" /> JWT 离线解析
          </button>
        </div>
      </div>

      {tab === 'hash' ? (
        <div className="space-y-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                {fileName ? `当前校验文件：${fileName}` : '输入待计算哈希的文本'}
              </span>
              <div className="flex items-center gap-2">
                {fileName && (
                  <button
                    onClick={() => setFileName('')}
                    className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                  >
                    切回文本模式
                  </button>
                )}
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-200 cursor-pointer hover:bg-zinc-200 dark:hover:bg-zinc-700">
                  <Upload className="w-3.5 h-3.5" /> 选择本地文件校验
                  <input type="file" onChange={handleFile} className="hidden" />
                </label>
              </div>
            </div>
            {!fileName && (
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={4}
                className="w-full font-mono text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 text-zinc-800 dark:text-zinc-200 focus:outline-none"
              />
            )}
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-3">
            {([
              ['SHA-1', 'sha1', hashes.sha1],
              ['SHA-256 (推荐)', 'sha256', hashes.sha256],
              ['SHA-512', 'sha512', hashes.sha512],
            ] as const).map(([label, key, val]) => (
              <div key={key} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-500">{label}</span>
                  <button
                    onClick={() => copyVal(key, val)}
                    className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                  >
                    {copiedKey === key ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === key ? '已复制' : '复制'}
                  </button>
                </div>
                <div className="font-mono text-xs break-all bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg p-2.5 text-zinc-800 dark:text-zinc-200">
                  {val}
                </div>
              </div>
            ))}

            <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
              <label className="text-xs font-semibold text-zinc-500 block mb-1.5">
                粘贴官方提供的哈希值自动比对：
              </label>
              <div className="flex items-center gap-2">
                <input
                  value={compareHash}
                  onChange={(e) => setCompareHash(e.target.value)}
                  placeholder="粘贴 SHA-1 / SHA-256 / SHA-512 字符串进行一致性验证..."
                  className="flex-1 font-mono text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 text-zinc-800 dark:text-zinc-200 focus:outline-none"
                />
                {normCompare && (
                  <span
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 ${
                      isMatched
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300'
                    }`}
                  >
                    {isMatched ? '✅ 校验一致' : '❌ 不匹配'}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-2">
            <span className="text-xs font-semibold text-zinc-500">粘贴 JWT Token（仅在本地解码，不会上传网络）</span>
            <textarea
              value={jwtInput}
              onChange={(e) => setJwtInput(e.target.value)}
              rows={4}
              spellCheck={false}
              className="w-full font-mono text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 text-zinc-800 dark:text-zinc-200 focus:outline-none"
            />
          </div>

          {'error' in parsedJwt ? (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">
              {parsedJwt.error}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-2">
                <div className="text-xs font-semibold text-zinc-500">Header (头部)</div>
                <pre className="font-mono text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 overflow-x-auto text-zinc-800 dark:text-zinc-200">
                  {parsedJwt.header}
                </pre>
              </div>
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-500">Payload (载荷)</span>
                  {parsedJwt.expDate && (
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                        parsedJwt.expired
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                      }`}
                    >
                      {parsedJwt.expired ? '已过期' : '有效'} · {parsedJwt.expDate}
                    </span>
                  )}
                </div>
                <pre className="font-mono text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 overflow-x-auto text-zinc-800 dark:text-zinc-200">
                  {parsedJwt.payload}
                </pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
