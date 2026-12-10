import React, { useState } from 'react';
import { FileText, Merge, Scissors, Image as ImageIcon, Download, Loader2, CheckCircle2 } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import { useApp } from '../../context/AppContext';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

type PdfTab = 'toWord' | 'merge' | 'split' | 'toImg';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const ToolPdfStudio: React.FC = () => {
  const { darkMode } = useApp();
  const [tab, setTab] = useState<PdfTab>('toWord');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  // PDF -> Word
  const [wordFile, setWordFile] = useState<File | null>(null);
  const [previewText, setPreviewText] = useState('');

  // Merge
  const [mergeFiles, setMergeFiles] = useState<File[]>([]);

  // Split
  const [splitFile, setSplitFile] = useState<File | null>(null);
  const [pageRange, setPageRange] = useState('1-2');

  // PDF -> Image
  const [imgFile, setImgFile] = useState<File | null>(null);
  const [renderedImgs, setRenderedImgs] = useState<string[]>([]);

  const handlePdfToWord = async () => {
    if (!wordFile) return;
    setBusy(true);
    setMsg('正在解析 PDF 文本并生成 Word 文档...');
    try {
      const arrayBuffer = await wordFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const children: Paragraph[] = [];
      let allText = '';

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        // Group text items by approximate Y coordinate into lines
        const linesMap = new Map<number, string[]>();
        for (const item of content.items) {
          if ('str' in item && item.str.trim()) {
            const y = Math.round(item.transform[5] / 5) * 5;
            if (!linesMap.has(y)) linesMap.set(y, []);
            linesMap.get(y)!.push(item.str);
          }
        }
        const sortedYs = Array.from(linesMap.keys()).sort((a, b) => b - a);

        if (pdf.numPages > 1) {
          children.push(
            new Paragraph({
              text: `第 ${i} 页`,
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 240, after: 120 },
            })
          );
        }

        for (const y of sortedYs) {
          const line = linesMap.get(y)!.join(' ').trim();
          if (line) {
            allText += line + '\n';
            children.push(
              new Paragraph({
                children: [new TextRun({ text: line, size: 22 })],
                spacing: { after: 120 },
              })
            );
          }
        }
        allText += '\n';
      }

      if (children.length === 0) {
        children.push(new Paragraph({ text: '（该 PDF 未检测到可选中文本，可能是纯扫描图片型 PDF）' }));
      }

      const doc = new Document({ sections: [{ properties: {}, children }] });
      const blob = await Packer.toBlob(doc);
      const outName = wordFile.name.replace(/\.pdf$/i, '') + '.docx';
      triggerDownload(blob, outName);
      setPreviewText(allText.slice(0, 1500));
      setMsg(`转换成功！已自动下载 ${outName}（共解析 ${pdf.numPages} 页）`);
    } catch (e) {
      setMsg(`转换失败：${e instanceof Error ? e.message : '请检查 PDF 是否加密或损坏'}`);
    } finally {
      setBusy(false);
    }
  };

  const handleMerge = async () => {
    if (mergeFiles.length < 2) {
      setMsg('请至少选择 2 个 PDF 文件进行合并');
      return;
    }
    setBusy(true);
    setMsg('正在合并 PDF...');
    try {
      const merged = await PDFDocument.create();
      for (const file of mergeFiles) {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const copied = await merged.copyPages(doc, doc.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
      }
      const out = await merged.save();
      triggerDownload(new Blob([new Uint8Array(out)], { type: 'application/pdf' }), 'merged.pdf');
      setMsg(`合并完成！共合并 ${mergeFiles.length} 个文件，已下载 merged.pdf`);
    } catch (e) {
      setMsg(`合并失败：${e instanceof Error ? e.message : '文件可能已加密'}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSplit = async () => {
    if (!splitFile) return;
    setBusy(true);
    setMsg('正在拆分提取页面...');
    try {
      const bytes = await splitFile.arrayBuffer();
      const src = await PDFDocument.load(bytes);
      const total = src.getPageCount();
      const indices: number[] = [];

      pageRange.split(',').forEach((part) => {
        const p = part.trim();
        if (p.includes('-')) {
          const [s, e] = p.split('-').map((n) => parseInt(n.trim(), 10));
          for (let i = Math.max(1, s); i <= Math.min(total, e); i++) indices.push(i - 1);
        } else {
          const n = parseInt(p, 10);
          if (n >= 1 && n <= total) indices.push(n - 1);
        }
      });

      const unique = Array.from(new Set(indices));
      if (unique.length === 0) {
        setMsg(`页码范围无效（该 PDF 共 ${total} 页）`);
        setBusy(false);
        return;
      }

      const outDoc = await PDFDocument.create();
      const pages = await outDoc.copyPages(src, unique);
      pages.forEach((p) => outDoc.addPage(p));
      const outBytes = await outDoc.save();
      triggerDownload(new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' }), 'extracted.pdf');
      setMsg(`提取成功！共提取 ${unique.length} 页（原文档共 ${total} 页）`);
    } catch (e) {
      setMsg(`拆分失败：${e instanceof Error ? e.message : '未知错误'}`);
    } finally {
      setBusy(false);
    }
  };

  const handlePdfToImg = async () => {
    if (!imgFile) return;
    setBusy(true);
    setMsg('正在将 PDF 渲染为高清图片...');
    setRenderedImgs([]);
    try {
      const buf = await imgFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      const urls: string[] = [];
      const limit = Math.min(pdf.numPages, 10);
      for (let i = 1; i <= limit; i++) {
        const page = await pdf.getPage(i);
        const vp = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        canvas.width = vp.width;
        canvas.height = vp.height;
        const ctx = canvas.getContext('2d')!;
        await page.render({ canvasContext: ctx, viewport: vp }).promise;
        urls.push(canvas.toDataURL('image/png'));
      }
      setRenderedImgs(urls);
      setMsg(`渲染完成！已生成前 ${limit} 页高清 PNG（共 ${pdf.numPages} 页），点击图片可单独下载`);
    } catch (e) {
      setMsg(`转换失败：${e instanceof Error ? e.message : '未知错误'}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/25 text-xs text-indigo-300 leading-relaxed">
        🔒 <strong>100% 本地浏览器处理</strong>：你的 PDF 文件不会上传到任何服务器，离线也能安全转换。
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'toWord', label: 'PDF 转 Word (.docx)', icon: FileText },
          { id: 'merge', label: 'PDF 合并', icon: Merge },
          { id: 'split', label: 'PDF 拆分提取', icon: Scissors },
          { id: 'toImg', label: 'PDF 转高清图片', icon: ImageIcon },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => { setTab(t.id as PdfTab); setMsg(''); }}
              className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5 cursor-pointer ${
                tab === t.id
                  ? 'bg-rose-500 text-white'
                  : darkMode
                  ? 'bg-slate-900 border border-slate-800 text-slate-300'
                  : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          );
        })}
      </div>

      <div className={`p-6 rounded-3xl border space-y-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        {tab === 'toWord' && (
          <>
            <h3 className="font-bold text-base">📄 PDF 转 Word (.docx)</h3>
            <p className="text-xs text-slate-400">提取文字版 PDF 的段落与分页结构，直接生成可编辑的标准 .docx Word 文档。</p>
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setWordFile(e.target.files?.[0] || null)}
              className="block w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-rose-500 file:text-white file:font-semibold hover:file:bg-rose-600 cursor-pointer"
            />
            <button
              onClick={handlePdfToWord}
              disabled={!wordFile || busy}
              className="px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:opacity-40 text-white font-semibold text-sm flex items-center gap-2 cursor-pointer"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              开始转换并下载 Word
            </button>
            {previewText && (
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-300 whitespace-pre-wrap max-h-56 overflow-y-auto">
                <div className="text-indigo-400 font-semibold mb-2">提取文本预览：</div>
                {previewText}
              </div>
            )}
          </>
        )}

        {tab === 'merge' && (
          <>
            <h3 className="font-bold text-base">📑 合并多个 PDF</h3>
            <input
              type="file"
              accept=".pdf"
              multiple
              onChange={(e) => setMergeFiles(Array.from(e.target.files || []))}
              className="block w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-rose-500 file:text-white file:font-semibold cursor-pointer"
            />
            {mergeFiles.length > 0 && (
              <div className="space-y-1 text-xs text-slate-400">
                已选 {mergeFiles.length} 个文件：{mergeFiles.map((f) => f.name).join(' + ')}
              </div>
            )}
            <button
              onClick={handleMerge}
              disabled={mergeFiles.length < 2 || busy}
              className="px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:opacity-40 text-white font-semibold text-sm flex items-center gap-2 cursor-pointer"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Merge className="w-4 h-4" />}
              合并并下载 PDF
            </button>
          </>
        )}

        {tab === 'split' && (
          <>
            <h3 className="font-bold text-base">✂️ 提取指定页码</h3>
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setSplitFile(e.target.files?.[0] || null)}
              className="block w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-rose-500 file:text-white file:font-semibold cursor-pointer"
            />
            <div>
              <label className="text-xs text-slate-400">页码范围（例如：1-3, 5, 8-10）</label>
              <input
                value={pageRange}
                onChange={(e) => setPageRange(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm outline-none"
              />
            </div>
            <button
              onClick={handleSplit}
              disabled={!splitFile || busy}
              className="px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:opacity-40 text-white font-semibold text-sm flex items-center gap-2 cursor-pointer"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Scissors className="w-4 h-4" />}
              提取并下载
            </button>
          </>
        )}

        {tab === 'toImg' && (
          <>
            <h3 className="font-bold text-base">🖼️ PDF 逐页转高清 PNG</h3>
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setImgFile(e.target.files?.[0] || null)}
              className="block w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-rose-500 file:text-white file:font-semibold cursor-pointer"
            />
            <button
              onClick={handlePdfToImg}
              disabled={!imgFile || busy}
              className="px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:opacity-40 text-white font-semibold text-sm flex items-center gap-2 cursor-pointer"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
              开始渲染
            </button>
            {renderedImgs.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {renderedImgs.map((src, i) => (
                  <div key={i} className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 p-2 space-y-2">
                    <img src={src} alt={`Page ${i + 1}`} className="w-full rounded-xl" />
                    <a
                      href={src}
                      download={`page-${i + 1}.png`}
                      className="block text-center py-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-semibold"
                    >
                      下载第 {i + 1} 页 PNG
                    </a>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {msg && (
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-emerald-400 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{msg}</span>
          </div>
        )}
      </div>
    </div>
  );
};
