import React, { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';

interface Node {
  text: string;
  children: Node[];
}

function parseOutline(raw: string): Node {
  const lines = raw.split('\n').filter((l) => l.trim().length > 0);
  const root: Node = { text: lines[0]?.trim() || '思维导图主题', children: [] };
  const stack: { indent: number; node: Node }[] = [{ indent: -1, node: root }];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    const indent = line.search(/\S/);
    const node: Node = { text: line.trim().replace(/^[-*]\s*/, ''), children: [] };
    while (stack.length > 1 && stack[stack.length - 1].indent >= indent) {
      stack.pop();
    }
    stack[stack.length - 1].node.children.push(node);
    stack.push({ indent, node });
  }
  return root;
}

const TEMPLATES = [
  {
    name: '📚 期末复习框架',
    text: `计算机网络期末复习
  物理层与数据链路层
    CSMA/CD 协议
    以太网帧格式
  网络层
    IPv4 与子网划分
    路由算法 (OSPF / BGP)
  传输层
    TCP 三次握手与四次挥手
    拥塞控制与流量控制
  应用层
    HTTP / HTTPS 原理
    DNS 域名解析`,
  },
  {
    name: '📝 毕业论文结构',
    text: `毕业论文写作大纲
  第一章 绪论
    研究背景与意义
    国内外研究现状
  第二章 相关技术
    前端框架与架构
    核心算法原理
  第三章 系统设计与实现
    功能模块划分
    关键代码与界面
  第四章 测试与总结
    性能评估
    未来展望`,
  },
];

export const ToolMindMap: React.FC = () => {
  const [outline, setOutline] = useState(TEMPLATES[0].text);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const root = parseOutline(outline);

    // Count total leaf height
    const countLeaves = (n: Node): number =>
      n.children.length === 0 ? 1 : n.children.reduce((s, c) => s + countLeaves(c), 0);

    const leaves = Math.max(4, countLeaves(root));
    const W = 920;
    const H = Math.max(480, leaves * 54 + 80);
    canvas.width = W;
    canvas.height = H;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    const branchColors = ['#2563eb', '#10b981', '#f59e0b', '#e11d48', '#7c3aed', '#0891b2'];

    const drawNode = (
      node: Node,
      depth: number,
      yStart: number,
      yEnd: number,
      parentX: number | null,
      parentY: number | null,
      color: string
    ) => {
      const y = (yStart + yEnd) / 2;
      const x = 60 + depth * 225;
      const boxW = depth === 0 ? 175 : 170;
      const boxH = depth === 0 ? 44 : 34;

      // Smooth Bezier connector
      if (parentX !== null && parentY !== null) {
        ctx.strokeStyle = color;
        ctx.lineWidth = depth === 1 ? 2.5 : 1.8;
        ctx.beginPath();
        ctx.moveTo(parentX, parentY);
        const midX = (parentX + x) / 2;
        ctx.bezierCurveTo(midX, parentY, midX, y, x, y);
        ctx.stroke();
      }

      // Node pill
      ctx.fillStyle = depth === 0 ? '#18181b' : depth === 1 ? color : '#f4f4f5';
      ctx.beginPath();
      ctx.roundRect(x, y - boxH / 2, boxW, boxH, 10);
      ctx.fill();

      if (depth >= 2) {
        ctx.strokeStyle = '#d4d4d8';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.fillStyle = depth <= 1 ? '#ffffff' : '#18181b';
      ctx.font = depth === 0 ? 'bold 14px sans-serif' : depth === 1 ? 'bold 13px sans-serif' : '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(node.text.slice(0, 12), x + boxW / 2, y + 4);

      if (node.children.length > 0) {
        const total = countLeaves(node);
        let curY = yStart;
        node.children.forEach((child, idx) => {
          const share = countLeaves(child) / total;
          const nextY = curY + (yEnd - yStart) * share;
          const nextColor = depth === 0 ? branchColors[idx % branchColors.length] : color;
          drawNode(child, depth + 1, curY, nextY, x + boxW, y, nextColor);
          curY = nextY;
        });
      }
    };

    drawNode(root, 0, 30, H - 30, null, null, '#18181b');
  }, [outline]);

  const exportPng = () => {
    const c = canvasRef.current;
    if (!c) return;
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = 'mindmap.png';
    a.click();
  };

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex flex-wrap gap-2">
          {TEMPLATES.map((t) => (
            <button
              key={t.name}
              onClick={() => setOutline(t.text)}
              className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-semibold cursor-pointer"
            >
              {t.name}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-400">
          第一行为中心主题，下方用 <strong>2 个空格缩进</strong> 表示层级，右侧实时生成导图：
        </p>
        <textarea
          rows={15}
          value={outline}
          onChange={(e) => setOutline(e.target.value)}
          className="w-full p-3.5 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs outline-none leading-relaxed"
        />
        <button
          onClick={exportPng}
          className="w-full py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Download className="w-4 h-4" /> 导出高清 PNG 思维导图
        </button>
      </div>

      <div className="lg:col-span-8 p-4 rounded-3xl bg-slate-900 border border-slate-800 overflow-auto">
        <canvas ref={canvasRef} className="w-full h-auto rounded-2xl border border-zinc-200" />
      </div>
    </div>
  );
};
