import React, { useState } from 'react';
import { Lightbulb, RotateCcw } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

const IDIOMS = [
  '一心一意', '意气风发', '发奋图强', '强词夺理', '理直气壮', '壮志凌云', '云淡风轻', '轻而易举',
  '举一反三', '三心二意', '意味深长', '长风破浪', '浪子回头', '头头是道', '道听途说', '说一不二',
  '二龙戏珠', '珠联璧合', '合情合理', '理所当然', '然荻读书', '书香门第', '画龙点睛', '睛明眼亮',
  '一马当先', '先见之明', '明察秋毫', '毫不犹豫', '语重心长', '长驱直入', '入木三分', '分秒必争',
  '争先恐后', '后来居上', '上行下效', '效犬马力', '力争上游', '游刃有余', '余音绕梁', '良师益友',
  '水落石出', '出类拔萃', '全神贯注', '循序渐进', '进退两难', '难能可贵', '贵在坚持', '持之以恒',
  '恒河沙数', '数一数二', '精益求精', '精雕细琢', '自强不息', '息息相关', '关怀备至', '至善至美',
  '美中不足', '足智多谋', '谋事在人', '人山人海', '海阔天空', '空前绝后', '后生可畏', '风华正茂',
  '厚积薄发', '发扬光大', '大器晚成', '成竹在胸', '胸有成竹', '竹报平安', '安居乐业', '业精于勤',
];

export const GameIdiomChain: React.FC = () => {
  const [chain, setChain] = useState<string[]>(['一心一意']);
  const [input, setInput] = useState('');
  const [msg, setMsg] = useState('请接以「意」字开头的四字成语');

  const last = chain[chain.length - 1];
  const needChar = last[last.length - 1];

  const submit = () => {
    const val = input.trim();
    if (val.length !== 4) {
      setMsg('❌ 请输入标准的四字成语');
      return;
    }
    if (val[0] !== needChar) {
      setMsg(`❌ 需要以「${needChar}」字开头哦`);
      audioEngine.playSfx('gameover');
      return;
    }
    if (chain.includes(val)) {
      setMsg('❌ 这个成语已经用过了，换一个吧');
      return;
    }

    const nextChain = [...chain, val];
    const aiNeed = val[val.length - 1];
    const aiPick = IDIOMS.find((w) => w[0] === aiNeed && !nextChain.includes(w));

    setInput('');
    if (aiPick) {
      setChain([...nextChain, aiPick]);
      setMsg(`👍 接得好！系统接「${aiPick}」，请继续接「${aiPick[3]}」`);
      audioEngine.playSfx('score');
    } else {
      setChain(nextChain);
      setMsg(`🎉 厉害！系统词库接不上「${aiNeed}」了，你可以继续接或点击换题`);
      audioEngine.playSfx('win');
    }
  };

  const hint = () => {
    const found = IDIOMS.find((w) => w[0] === needChar && !chain.includes(w));
    if (found) {
      setInput(found);
      setMsg(`💡 提示：可以试试「${found}」`);
    } else {
      setMsg(`💡 内置词库暂时没有「${needChar}」开头的词，你可以自由发挥输入任意四字成语！`);
    }
  };

  const reset = () => {
    const start = IDIOMS[Math.floor(Math.random() * 12)];
    setChain([start]);
    setInput('');
    setMsg(`新局开始！请接以「${start[3]}」字开头的四字成语`);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-amber-500">当前接龙长度：{chain.length} 词</span>
        <div className="flex gap-2">
          <button onClick={hint} className="px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 text-xs font-semibold flex items-center gap-1 cursor-pointer">
            <Lightbulb className="w-3.5 h-3.5" /> 提示
          </button>
          <button onClick={reset} className="px-3 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1 cursor-pointer">
            <RotateCcw className="w-3.5 h-3.5" /> 换一局
          </button>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-center space-y-2">
        <div className="text-xs text-slate-400">当前成语</div>
        <div className="text-4xl font-extrabold tracking-widest">
          {last.slice(0, 3)}
          <span className="text-rose-500 underline decoration-2 underline-offset-4">{needChar}</span>
        </div>
        <div className="text-xs text-slate-400 pt-1">{msg}</div>
      </div>

      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder={`输入「${needChar}」开头的四字成语...`}
          className="flex-1 px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-base outline-none"
        />
        <button
          onClick={submit}
          className="px-6 py-3 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold text-sm cursor-pointer"
        >
          接龙
        </button>
      </div>

      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap gap-2">
        {chain.map((w, i) => (
          <span key={i} className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs font-medium">
            {i + 1}. {w}
          </span>
        ))}
      </div>
    </div>
  );
};
