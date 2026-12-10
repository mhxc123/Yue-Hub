import React, { useState, useEffect } from 'react';
import { RotateCw, Plus, Trash2, Shuffle, CheckCircle2, Circle, Upload } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

interface Flashcard {
  id: string;
  deck: string;
  front: string;
  back: string;
  mastered: boolean;
}

const DEFAULT_CARDS: Flashcard[] = [
  {
    id: 'c1',
    deck: '考研政治',
    front: '唯物辩证法的总特征是什么？',
    back: '普遍联系的观点和永恒发展的观点。',
    mastered: false,
  },
  {
    id: 'c2',
    deck: '考研政治',
    front: '马克思主义的鲜明特征（四性）？',
    back: '科学性、人民性、实践性、发展性。',
    mastered: false,
  },
  {
    id: 'c3',
    deck: '计算机基础',
    front: 'HTTP 状态码 301 与 302 的区别？',
    back: '301 表示永久重定向（浏览器会缓存）；302 表示临时重定向。',
    mastered: false,
  },
  {
    id: 'c4',
    deck: '计算机基础',
    front: 'TCP 三次握手的核心目的？',
    back: '同步双方初始序列号 (ISN)，确认双方发送与接收能力均正常，防止已失效的连接请求报文段导致资源浪费。',
    mastered: false,
  },
  {
    id: 'c5',
    deck: '经济学常识',
    front: '什么是机会成本 (Opportunity Cost)？',
    back: '为了得到某种东西而必须放弃的次优选择的最大价值。',
    mastered: false,
  },
];

export const CampusFlashcards: React.FC = () => {
  const [cards, setCards] = useState<Flashcard[]>(() => loadStorage('campus_flashcards_v1', DEFAULT_CARDS));
  const [deckFilter, setDeckFilter] = useState<string>('全部');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Add form
  const [newDeck, setNewDeck] = useState('专业课');
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [showBulk, setShowBulk] = useState(false);
  const [bulkText, setBulkText] = useState('');

  useEffect(() => {
    saveStorage('campus_flashcards_v1', cards);
  }, [cards]);

  const decks = ['全部', ...Array.from(new Set(cards.map((c) => c.deck)))];
  const visible = deckFilter === '全部' ? cards : cards.filter((c) => c.deck === deckFilter);
  const safeIndex = visible.length > 0 ? Math.min(index, visible.length - 1) : 0;
  const current = visible[safeIndex];
  const masteredCount = visible.filter((c) => c.mastered).length;

  const toggleMastered = (id: string) => {
    setCards((prev) => prev.map((c) => (c.id === id ? { ...c, mastered: !c.mastered } : c)));
  };

  const addCard = () => {
    if (!newFront.trim() || !newBack.trim()) return;
    const item: Flashcard = {
      id: `fc-${Date.now()}`,
      deck: newDeck.trim() || '默认卡组',
      front: newFront.trim(),
      back: newBack.trim(),
      mastered: false,
    };
    setCards([item, ...cards]);
    setNewFront('');
    setNewBack('');
    setIndex(0);
    setFlipped(false);
  };

  const importBulk = () => {
    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const added: Flashcard[] = [];
    lines.forEach((line, i) => {
      const sep = line.includes('|') ? '|' : line.includes('｜') ? '｜' : '\t';
      const parts = line.split(sep);
      if (parts.length >= 2) {
        added.push({
          id: `bulk-${Date.now()}-${i}`,
          deck: newDeck.trim() || '批量导入',
          front: parts[0].trim(),
          back: parts.slice(1).join(' ').trim(),
          mastered: false,
        });
      }
    });
    if (added.length > 0) {
      setCards([...added, ...cards]);
      setBulkText('');
      setShowBulk(false);
      setIndex(0);
    }
  };

  const shuffleCards = () => {
    const copy = [...cards];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setCards(copy);
    setIndex(0);
    setFlipped(false);
  };

  const deleteCard = (id: string) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
    setFlipped(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🃏 自定义闪卡背诵机</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            专为考研政治、专业课名词解释与期末简答题打造，支持点击翻转、乱序抽背与批量导入
          </p>
        </div>
        <button
          onClick={shuffleCards}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50"
        >
          <Shuffle className="w-3.5 h-3.5" /> 乱序洗牌
        </button>
      </div>

      {/* Deck filter & progress */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3">
        <div className="flex flex-wrap gap-1.5">
          {decks.map((d) => (
            <button
              key={d}
              onClick={() => {
                setDeckFilter(d);
                setIndex(0);
                setFlipped(false);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                deckFilter === d
                  ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'bg-zinc-50 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
        <div className="text-xs text-zinc-500">
          已掌握 <strong className="text-emerald-600 dark:text-emerald-400">{masteredCount}</strong> / {visible.length} 张
        </div>
      </div>

      {/* Main Flashcard */}
      {current ? (
        <div className="space-y-3">
          <div
            onClick={() => setFlipped((f) => !f)}
            className="min-h-[230px] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between cursor-pointer hover:border-zinc-400 transition select-none shadow-xs"
          >
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-medium">
                {current.deck} · {flipped ? '背面答案' : '正面题目'}
              </span>
              <span className="inline-flex items-center gap-1">
                <RotateCw className="w-3.5 h-3.5" /> 点击卡片翻转 ({safeIndex + 1}/{visible.length})
              </span>
            </div>

            <div className="py-8 text-center">
              <p
                className={`leading-relaxed whitespace-pre-wrap ${
                  flipped
                    ? 'text-base sm:text-lg text-emerald-700 dark:text-emerald-300 font-medium'
                    : 'text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100'
                }`}
              >
                {flipped ? current.back : current.front}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMastered(current.id);
                }}
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg ${
                  current.mastered
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                    : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
                }`}
              >
                {current.mastered ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                {current.mastered ? '已掌握' : '标记为已掌握'}
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteCard(current.id);
                }}
                className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-rose-500"
              >
                <Trash2 className="w-3.5 h-3.5" /> 删除此卡
              </button>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => {
                setIndex((safeIndex - 1 + visible.length) % visible.length);
                setFlipped(false);
              }}
              className="px-4 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50"
            >
              ← 上一张
            </button>
            <button
              onClick={() => setFlipped((f) => !f)}
              className="px-5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
            >
              {flipped ? '看题目' : '翻看答案'}
            </button>
            <button
              onClick={() => {
                setIndex((safeIndex + 1) % visible.length);
                setFlipped(false);
              }}
              className="px-4 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50"
            >
              下一张 →
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-10 text-center text-sm text-zinc-400">
          当前分类还没有闪卡，请在下方添加你的复习卡片。
        </div>
      )}

      {/* Add / Bulk Import */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">添加自定义背诵卡</h3>
          <button
            onClick={() => setShowBulk((b) => !b)}
            className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <Upload className="w-3.5 h-3.5" /> {showBulk ? '返回单条添加' : '批量文本导入'}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            value={newDeck}
            onChange={(e) => setNewDeck(e.target.value)}
            placeholder="卡组分类（如：马原/专业课）"
            className="w-40 text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
          />
        </div>

        {showBulk ? (
          <div className="space-y-2">
            <textarea
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              rows={4}
              placeholder={'每行一条，用竖线 | 分隔题目与答案，例如：\n什么是边际效用递减规律？| 在一定时间内，随着消费同一种商品数量的增加，消费者从该商品连续增加的每一消费单位中所得到的效用增量是递减的。'}
              className="w-full text-xs p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
            />
            <button
              onClick={importBulk}
              className="px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
            >
              一键批量导入
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              value={newFront}
              onChange={(e) => setNewFront(e.target.value)}
              placeholder="正面题目 / 名词概念"
              className="text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
            />
            <div className="flex gap-2">
              <input
                value={newBack}
                onChange={(e) => setNewBack(e.target.value)}
                placeholder="背面答案 / 解析要点"
                className="flex-1 text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
              />
              <button
                onClick={addCard}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium shrink-0"
              >
                <Plus className="w-3.5 h-3.5" /> 添加
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
