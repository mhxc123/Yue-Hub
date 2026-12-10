import React, { useState, useMemo } from 'react';
import { Copy, Check } from 'lucide-react';

export const CampusDormRule: React.FC = () => {
  const [dormName, setDormName] = useState('3栋 412 寝室');
  const [lightsOff, setLightsOff] = useState('23:30');
  const [acSummer, setAcSummer] = useState('26°C');
  const [audioRule, setAudioRule] = useState('室友休息或学习时自觉佩戴耳机，开黑/语音尽量放低音量');
  const [trashRule, setTrashRule] = useState('垃圾桶满 80% 谁看到谁顺手带下楼，外卖汤汁及时清理不过夜');
  const [guestRule, setGuestRule] = useState('带非本寝室朋友进门提前在群里打声招呼，不随意留宿');
  const [cleanRule, setCleanRule] = useState('每周日晚轮流简单扫拖地面，保持公共桌面整洁');
  const [copied, setCopied] = useState(false);

  const doc = useMemo(
    () => `【${dormName || '我们寝室'} 和平共处公约】

为了让大家在大学四年住得舒心、睡得安稳、考前不崩溃，经全寝室友好协商，共同约定如下：

1. 作息与熄灯
   - 工作日建议 ${lightsOff} 统一关大灯，夜猫子同学使用台灯并注意键盘/鼠标静音。
   - 有人午休或早睡时，轻手轻脚开关门。

2. 声音与外放
   - ${audioRule}。

3. 空调与水电
   - 夏季空调建议设在 ${acSummer} 左右，冷暖以多数人舒适为准，最后出门的同学随手关空调与电源。

4. 卫生与外卖
   - ${trashRule}。
   - ${cleanRule}。

5. 访客与隐私
   - ${guestRule}。
   - 借用室友物品先打招呼，用完及时归还。

6. 沟通原则
   - 有小摩擦当面好好说，不憋情绪、不搞冷暴力，祝全寝室绩点节节高！

—— 由 Yue Hub 生成`,
    [dormName, lightsOff, acSummer, audioRule, trashRule, guestRule, cleanRule]
  );

  const copyDoc = async () => {
    await navigator.clipboard.writeText(doc);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🏠 寝室和平共处公约生成器</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            开学/换寝室必备：温和体面地约定作息、空调、外放与卫生，一键复制发寝室群
          </p>
        </div>
        <button
          onClick={copyDoc}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? '已复制公约' : '一键复制发寝室群'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-3">
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="text-xs text-zinc-500 block mb-1">寝室号</label>
              <input
                value={dormName}
                onChange={(e) => setDormName(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500 block mb-1">熄灯时间</label>
              <input
                value={lightsOff}
                onChange={(e) => setLightsOff(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500 block mb-1">空调温度</label>
              <input
                value={acSummer}
                onChange={(e) => setAcSummer(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
              />
            </div>
          </div>

          {[
            { label: '声音与外放约定', val: audioRule, set: setAudioRule },
            { label: '垃圾与外卖清理', val: trashRule, set: setTrashRule },
            { label: '公共卫生值日', val: cleanRule, set: setCleanRule },
            { label: '访客与留宿约定', val: guestRule, set: setGuestRule },
          ].map((f) => (
            <div key={f.label}>
              <label className="text-xs text-zinc-500 block mb-1">{f.label}</label>
              <input
                value={f.val}
                onChange={(e) => f.set(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
              />
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-col gap-2">
          <span className="text-xs font-semibold text-zinc-500">公约预览</span>
          <pre className="flex-1 whitespace-pre-wrap text-xs leading-relaxed bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 text-zinc-800 dark:text-zinc-200 font-sans">
            {doc}
          </pre>
        </div>
      </div>
    </div>
  );
};
