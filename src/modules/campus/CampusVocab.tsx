import React, { useState } from 'react';
import { Volume2, Plus, CheckCircle2, HelpCircle, RotateCcw, Keyboard } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';
import { audioEngine } from '../../utils/audioEngine';

type VocabCat = '四级高频' | '六级核心' | '考研必备' | '学术写作' | '自定义';

interface WordCard {
  id: string;
  word: string;
  phonetic: string;
  meaning: string;
  example: string;
  cat: VocabCat;
  mastered: boolean;
}

const DEFAULT_WORDS: WordCard[] = [
  // 四级高频 (15)
  { id: 'c4-1', word: 'abandon', phonetic: '/əˈbændən/', meaning: 'v. 放弃，抛弃', example: 'Never abandon your goals when facing difficulties.', cat: '四级高频', mastered: false },
  { id: 'c4-2', word: 'adequate', phonetic: '/ˈædɪkwət/', meaning: 'adj. 足够的，适当的', example: 'Make sure you have adequate sleep before the exam.', cat: '四级高频', mastered: false },
  { id: 'c4-3', word: 'advocate', phonetic: '/ˈædvəkeɪt/', meaning: 'v. 提倡，拥护 n. 倡导者', example: 'Many experts advocate green transportation.', cat: '四级高频', mastered: false },
  { id: 'c4-4', word: 'approach', phonetic: '/əˈprəʊtʃ/', meaning: 'n. 方法，途径 v. 接近', example: 'We adopted a new approach to solve the math problem.', cat: '四级高频', mastered: false },
  { id: 'c4-5', word: 'attribute', phonetic: '/əˈtrɪbjuːt/', meaning: 'v. 把……归因于 n. 属性', example: 'She attributes her success to consistent daily practice.', cat: '四级高频', mastered: false },
  { id: 'c4-6', word: 'capacity', phonetic: '/kəˈpæsəti/', meaning: 'n. 容量，能力', example: 'The library has a seating capacity of 1,200 students.', cat: '四级高频', mastered: false },
  { id: 'c4-7', word: 'commit', phonetic: '/kəˈmɪt/', meaning: 'v. 承诺，致力于；犯(错)', example: 'You need to commit at least one hour to English every day.', cat: '四级高频', mastered: false },
  { id: 'c4-8', word: 'consume', phonetic: '/kənˈsjuːm/', meaning: 'v. 消耗，消费', example: 'Short videos can easily consume hours of your evening.', cat: '四级高频', mastered: false },
  { id: 'c4-9', word: 'contribute', phonetic: '/kənˈtrɪbjuːt/', meaning: 'v. 贡献，促成；投稿', example: 'Every team member contributed to the final presentation.', cat: '四级高频', mastered: false },
  { id: 'c4-10', word: 'decline', phonetic: '/dɪˈklaɪn/', meaning: 'v./n. 下降，衰退；婉拒', example: 'There has been a sharp decline in paper newspaper sales.', cat: '四级高频', mastered: false },
  { id: 'c4-11', word: 'derive', phonetic: '/dɪˈraɪv/', meaning: 'v. 源自，获得', example: 'Many English words derive from Latin roots.', cat: '四级高频', mastered: false },
  { id: 'c4-12', word: 'distinct', phonetic: '/dɪˈstɪŋkt/', meaning: 'adj. 明显的，独特的', example: 'The two theories have distinct advantages.', cat: '四级高频', mastered: false },
  { id: 'c4-13', word: 'emerge', phonetic: '/iˈmɜːdʒ/', meaning: 'v. 出现，浮现', example: 'New AI tools emerge almost every week.', cat: '四级高频', mastered: false },
  { id: 'c4-14', word: 'enhance', phonetic: '/ɪnˈhɑːns/', meaning: 'v. 提高，增强', example: 'Regular reading will greatly enhance your writing skills.', cat: '四级高频', mastered: false },
  { id: 'c4-15', word: 'essential', phonetic: '/ɪˈsenʃl/', meaning: 'adj. 必不可少的，本质的', example: 'Time management is essential for college life.', cat: '四级高频', mastered: false },

  // 六级核心 (15)
  { id: 'c6-1', word: 'ubiquitous', phonetic: '/juːˈbɪkwɪtəs/', meaning: 'adj. 无处不在的，普遍存在的', example: 'Smartphones have become ubiquitous on university campuses.', cat: '六级核心', mastered: false },
  { id: 'c6-2', word: 'pragmatic', phonetic: '/præɡˈmætɪk/', meaning: 'adj. 务实的，实用主义的', example: 'We need a pragmatic approach to finish this group project.', cat: '六级核心', mastered: false },
  { id: 'c6-3', word: 'resilient', phonetic: '/rɪˈzɪliənt/', meaning: 'adj. 有韧性的，能迅速恢复的', example: 'Students who stay resilient perform better under exam pressure.', cat: '六级核心', mastered: false },
  { id: 'c6-4', word: 'ambiguous', phonetic: '/æmˈbɪɡjuəs/', meaning: 'adj. 模棱两可的，含糊不清的', example: 'The instructions in the syllabus were slightly ambiguous.', cat: '六级核心', mastered: false },
  { id: 'c6-5', word: 'procrastinate', phonetic: '/prəˈkræstɪneɪt/', meaning: 'v. 拖延，耽搁', example: 'Try not to procrastinate when a paper deadline is approaching.', cat: '六级核心', mastered: false },
  { id: 'c6-6', word: 'alleviate', phonetic: '/əˈliːvieɪt/', meaning: 'v. 减轻，缓和', example: 'Listening to white noise can help alleviate study stress.', cat: '六级核心', mastered: false },
  { id: 'c6-7', word: 'coherent', phonetic: '/kəʊˈhɪərənt/', meaning: 'adj. 连贯的，条理清晰的', example: 'A good academic essay requires a coherent logical structure.', cat: '六级核心', mastered: false },
  { id: 'c6-8', word: 'versatile', phonetic: '/ˈvɜːsətaɪl/', meaning: 'adj. 多才多艺的，多功能的', example: 'Python is a versatile language used in AI and web development.', cat: '六级核心', mastered: false },
  { id: 'c6-9', word: 'deteriorate', phonetic: '/dɪˈtɪəriəreɪt/', meaning: 'v. 恶化，变坏', example: 'Air quality may deteriorate without strict regulations.', cat: '六级核心', mastered: false },
  { id: 'c6-10', word: 'discrepancy', phonetic: '/dɪˈskrepənsi/', meaning: 'n. 差异，不一致', example: 'There was a discrepancy between the experimental data and theory.', cat: '六级核心', mastered: false },
  { id: 'c6-11', word: 'fluctuate', phonetic: '/ˈflʌktʃueɪt/', meaning: 'v. 波动，起伏', example: 'Temperatures fluctuate wildly in early spring.', cat: '六级核心', mastered: false },
  { id: 'c6-12', word: 'incentive', phonetic: '/ɪnˈsentɪv/', meaning: 'n. 激励，动机', example: 'Scholarships provide a strong incentive to study hard.', cat: '六级核心', mastered: false },
  { id: 'c6-13', word: 'lucrative', phonetic: '/ˈluːkrətɪv/', meaning: 'adj. 利润丰厚的，赚钱的', example: 'He turned his hobby into a lucrative side business.', cat: '六级核心', mastered: false },
  { id: 'c6-14', word: 'meticulous', phonetic: '/məˈtɪkjələs/', meaning: 'adj. 一丝不苟的，极其细致的', example: 'She kept meticulous notes throughout the semester.', cat: '六级核心', mastered: false },
  { id: 'c6-15', word: 'plausible', phonetic: '/ˈplɔːzəbl/', meaning: 'adj. 看似合理的，有说服力的', example: 'His explanation sounded quite plausible at first.', cat: '六级核心', mastered: false },

  // 考研必备 (15)
  { id: 'ky-1', word: 'substantial', phonetic: '/səbˈstænʃl/', meaning: 'adj. 大量的，实质性的', example: 'She made substantial progress in her thesis research.', cat: '考研必备', mastered: false },
  { id: 'ky-2', word: 'inevitable', phonetic: '/ɪnˈevɪtəbl/', meaning: 'adj. 不可避免的，必然发生的', example: 'Making mistakes is an inevitable part of learning.', cat: '考研必备', mastered: false },
  { id: 'ky-3', word: 'comprehensive', phonetic: '/ˌkɒmprɪˈhensɪv/', meaning: 'adj. 全面的，综合的', example: 'We conducted a comprehensive review of past exam papers.', cat: '考研必备', mastered: false },
  { id: 'ky-4', word: 'consensus', phonetic: '/kənˈsensəs/', meaning: 'n. 共识，一致意见', example: 'Scientists have reached a broad consensus on climate change.', cat: '考研必备', mastered: false },
  { id: 'ky-5', word: 'controversial', phonetic: '/ˌkɒntrəˈvɜːʃl/', meaning: 'adj. 有争议的', example: 'AI-generated art remains a controversial topic.', cat: '考研必备', mastered: false },
  { id: 'ky-6', word: 'cultivate', phonetic: '/ˈkʌltɪveɪt/', meaning: 'v. 培养，耕作', example: 'Universities aim to cultivate critical thinking skills.', cat: '考研必备', mastered: false },
  { id: 'ky-7', word: 'diminish', phonetic: '/dɪˈmɪnɪʃ/', meaning: 'v. 减少，削弱', example: 'Nothing can diminish her enthusiasm for research.', cat: '考研必备', mastered: false },
  { id: 'ky-8', word: 'feasible', phonetic: '/ˈfiːzəbl/', meaning: 'adj. 可行的，行得通的', example: 'We need to verify whether this engineering plan is feasible.', cat: '考研必备', mastered: false },
  { id: 'ky-9', word: 'fundamental', phonetic: '/ˌfʌndəˈmentl/', meaning: 'adj. 基本的，根本的', example: 'Linear algebra is fundamental to machine learning.', cat: '考研必备', mastered: false },
  { id: 'ky-10', word: 'implement', phonetic: '/ˈɪmplɪment/', meaning: 'v. 实施，执行 n. 工具', example: 'The university decided to implement a new grading policy.', cat: '考研必备', mastered: false },
  { id: 'ky-11', word: 'indispensable', phonetic: '/ˌɪndɪˈspensəbl/', meaning: 'adj. 不可或缺的', example: 'A reliable dictionary is indispensable for translation.', cat: '考研必备', mastered: false },
  { id: 'ky-12', word: 'paradigm', phonetic: '/ˈpærədaɪm/', meaning: 'n. 范式，典范', example: 'Deep learning introduced a new paradigm in computer vision.', cat: '考研必备', mastered: false },
  { id: 'ky-13', word: 'pervasive', phonetic: '/pəˈveɪsɪv/', meaning: 'adj. 普遍的，渗透的', example: 'Social media has a pervasive influence on young people.', cat: '考研必备', mastered: false },
  { id: 'ky-14', word: 'scrutinize', phonetic: '/ˈskruːtənaɪz/', meaning: 'v. 仔细检查，审视', example: 'Reviewers scrutinize every detail of a submitted paper.', cat: '考研必备', mastered: false },
  { id: 'ky-15', word: 'unprecedented', phonetic: '/ʌnˈpresɪdentɪd/', meaning: 'adj. 史无前例的，空前的', example: 'Technology is evolving at an unprecedented pace.', cat: '考研必备', mastered: false },

  // 学术写作 (15)
  { id: 'ac-1', word: 'hypothesis', phonetic: '/haɪˈpɒθəsɪs/', meaning: 'n. 假设，假说', example: 'The experiment was designed to test our initial hypothesis.', cat: '学术写作', mastered: false },
  { id: 'ac-2', word: 'empirical', phonetic: '/ɪmˈpɪrɪkl/', meaning: 'adj. 实证的，经验的', example: 'Our conclusion is supported by strong empirical evidence.', cat: '学术写作', mastered: false },
  { id: 'ac-3', word: 'correlate', phonetic: '/ˈkɒrəleɪt/', meaning: 'v. 相互关联', example: 'Study hours strongly correlate with final exam performance.', cat: '学术写作', mastered: false },
  { id: 'ac-4', word: 'methodology', phonetic: '/ˌmeθəˈdɒlədʒi/', meaning: 'n. 方法论，研究方法', example: 'Section 3 describes our experimental methodology in detail.', cat: '学术写作', mastered: false },
  { id: 'ac-5', word: 'synthesise', phonetic: '/ˈsɪnθəsaɪz/', meaning: 'v. 综合，合成', example: 'A literature review synthesises findings from multiple studies.', cat: '学术写作', mastered: false },
  { id: 'ac-6', word: 'substantiate', phonetic: '/səbˈstænʃieɪt/', meaning: 'v. 证实，证明', example: 'Further experiments are needed to substantiate this claim.', cat: '学术写作', mastered: false },
  { id: 'ac-7', word: 'mitigate', phonetic: '/ˈmɪtɪɡeɪt/', meaning: 'v. 缓解，减轻', example: 'Regularization techniques help mitigate overfitting.', cat: '学术写作', mastered: false },
  { id: 'ac-8', word: 'benchmark', phonetic: '/ˈbentʃmɑːk/', meaning: 'n. 基准，标准 v. 评测', example: 'We evaluated our algorithm on three public benchmarks.', cat: '学术写作', mastered: false },
  { id: 'ac-9', word: 'preliminary', phonetic: '/prɪˈlɪmɪnəri/', meaning: 'adj. 初步的，预备的', example: 'These preliminary results look very promising.', cat: '学术写作', mastered: false },
  { id: 'ac-10', word: 'rigorous', phonetic: '/ˈrɪɡərəs/', meaning: 'adj. 严谨的，严格的', example: 'Mathematical proofs require rigorous logical deduction.', cat: '学术写作', mastered: false },
  { id: 'ac-11', word: 'quantitative', phonetic: '/ˈkwɒntɪtətɪv/', meaning: 'adj. 定量的，数量的', example: 'We performed both qualitative and quantitative analyses.', cat: '学术写作', mastered: false },
  { id: 'ac-12', word: 'implication', phonetic: '/ˌɪmplɪˈkeɪʃn/', meaning: 'n. 含义，影响，启示', example: 'The findings have important implications for education.', cat: '学术写作', mastered: false },
  { id: 'ac-13', word: 'explicit', phonetic: '/ɪkˈsplɪsɪt/', meaning: 'adj. 明确的，清晰的', example: 'The paper provides an explicit formulation of the problem.', cat: '学术写作', mastered: false },
  { id: 'ac-14', word: 'validate', phonetic: '/ˈvælɪdeɪt/', meaning: 'v. 验证，证实', example: 'Cross-validation was used to validate model stability.', cat: '学术写作', mastered: false },
  { id: 'ac-15', word: 'robust', phonetic: '/rəʊˈbʌst/', meaning: 'adj. 鲁棒的，稳健的', example: 'The proposed system remains robust under noisy inputs.', cat: '学术写作', mastered: false },
];

export const CampusVocab: React.FC = () => {
  const [words, setWords] = useState<WordCard[]>(() => loadStorage('campus_vocab_v2', DEFAULT_WORDS));
  const [cat, setCat] = useState<'全部' | VocabCat>('全部');
  const [mode, setMode] = useState<'card' | 'spell'>('card');
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);

  // Spelling quiz state
  const [spellInput, setSpellInput] = useState('');
  const [spellFeedback, setSpellFeedback] = useState<'idle' | 'right' | 'wrong'>('idle');

  const [newWord, setNewWord] = useState('');
  const [newMeaning, setNewMeaning] = useState('');

  const list = words.filter((w) => {
    const matchCat = cat === '全部' || w.cat === cat;
    const matchM = !onlyUnmastered || !w.mastered;
    return matchCat && matchM;
  });
  const current = list[idx % Math.max(1, list.length)];

  const speak = (text: string) => {
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = 0.92;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore
    }
  };

  const mark = (mastered: boolean) => {
    if (!current) return;
    const next = words.map((w) => (w.id === current.id ? { ...w, mastered } : w));
    setWords(next);
    saveStorage('campus_vocab_v2', next);
    setFlipped(false);
    setSpellInput('');
    setSpellFeedback('idle');
    setIdx((i) => i + 1);
  };

  const checkSpelling = () => {
    if (!current) return;
    if (spellInput.trim().toLowerCase() === current.word.toLowerCase()) {
      setSpellFeedback('right');
      audioEngine.playSfx('score');
    } else {
      setSpellFeedback('wrong');
      audioEngine.playSfx('gameover');
    }
  };

  const addCustom = () => {
    if (!newWord.trim() || !newMeaning.trim()) return;
    const next: WordCard[] = [
      {
        id: String(Date.now()),
        word: newWord.trim(),
        phonetic: '',
        meaning: newMeaning.trim(),
        example: '自定义生词本',
        cat: '自定义',
        mastered: false,
      },
      ...words,
    ];
    setWords(next);
    saveStorage('campus_vocab_v2', next);
    setNewWord('');
    setNewMeaning('');
    setCat('全部');
    setIdx(0);
    setFlipped(false);
  };

  const masteredCount = words.filter((w) => w.mastered).length;
  const pct = Math.round((masteredCount / Math.max(1, words.length)) * 100);

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Progress & Category Tabs */}
      <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs text-slate-400">四六级 / 考研 / 学术写作核心词库（共 {words.length} 词）</div>
            <div className="text-xl font-bold mt-0.5">
              已掌握 <span className="text-emerald-500">{masteredCount}</span> / {words.length}（{pct}%）
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => { setMode(mode === 'card' ? 'spell' : 'card'); setSpellFeedback('idle'); setSpellInput(''); }}
              className="px-3 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Keyboard className="w-3.5 h-3.5" /> {mode === 'card' ? '切换拼写听写' : '切换闪卡记忆'}
            </button>
            <label className="text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 cursor-pointer">
              <input type="checkbox" checked={onlyUnmastered} onChange={(e) => { setOnlyUnmastered(e.target.checked); setIdx(0); }} />
              仅看未掌握
            </label>
            <button
              onClick={() => {
                const reset = words.map((w) => ({ ...w, mastered: false }));
                setWords(reset);
                saveStorage('campus_vocab_v2', reset);
                setIdx(0);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> 重置
            </button>
          </div>
        </div>

        <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
          <div className="h-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['全部', '四级高频', '六级核心', '考研必备', '学术写作', '自定义'] as const).map((c) => (
            <button
              key={c}
              onClick={() => { setCat(c); setIdx(0); setFlipped(false); }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                cat === c ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Main Card / Spelling Mode */}
      {current ? (
        mode === 'card' ? (
          <div className="space-y-4">
            <div
              onClick={() => setFlipped((f) => !f)}
              className="min-h-[260px] p-8 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col items-center justify-center text-center gap-3 cursor-pointer select-none shadow-sm hover:border-zinc-400 transition-colors"
            >
              <span className="text-[11px] px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-400">{current.cat}</span>
              <div className="flex items-center gap-2">
                <h2 className="text-4xl font-extrabold tracking-tight">{current.word}</h2>
                <button
                  onClick={(e) => { e.stopPropagation(); speak(current.word); }}
                  className="p-2 rounded-full bg-slate-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
                  title="朗读发音"
                >
                  <Volume2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </button>
              </div>
              {current.phonetic && <div className="text-sm text-slate-400 font-mono">{current.phonetic}</div>}

              {flipped ? (
                <div className="mt-3 pt-4 border-t border-slate-800 w-full max-w-lg space-y-2">
                  <div className="text-lg font-bold text-emerald-500">{current.meaning}</div>
                  <p className="text-xs text-slate-400 italic leading-relaxed">{current.example}</p>
                </div>
              ) : (
                <p className="text-xs text-slate-400 mt-4">点击卡片翻转查看释义与例句</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => mark(false)}
                className="py-3 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" /> 还不熟，稍后再背
              </button>
              <button
                onClick={() => mark(true)}
                className="py-3 rounded-2xl bg-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" /> 已掌握，下一个
              </button>
            </div>
          </div>
        ) : (
          <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-5 text-center">
            <span className="text-[11px] px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-400">拼写听写自测 · {current.cat}</span>
            <div className="text-xl font-bold text-emerald-500">{current.meaning}</div>
            <button
              onClick={() => speak(current.word)}
              className="mx-auto px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="w-4 h-4 text-blue-600 dark:text-blue-400" /> 点击听发音 ({current.word.length} 个字母)
            </button>

            <div className="max-w-sm mx-auto flex gap-2">
              <input
                value={spellInput}
                onChange={(e) => { setSpellInput(e.target.value); setSpellFeedback('idle'); }}
                onKeyDown={(e) => e.key === 'Enter' && checkSpelling()}
                placeholder="输入英文单词后按回车..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-center font-mono text-base outline-none"
              />
              <button
                onClick={checkSpelling}
                className="px-4 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-bold cursor-pointer"
              >
                核对
              </button>
            </div>

            {spellFeedback === 'right' && (
              <div className="space-y-2">
                <div className="text-sm font-bold text-emerald-500">🎉 拼写完全正确：{current.word}</div>
                <button onClick={() => mark(true)} className="px-5 py-2 rounded-xl bg-emerald-500 text-white text-xs font-bold cursor-pointer">
                  标记已掌握并下一题 →
                </button>
              </div>
            )}
            {spellFeedback === 'wrong' && (
              <div className="space-y-2">
                <div className="text-sm font-bold text-rose-500">❌ 正确答案是：{current.word} {current.phonetic}</div>
                <button onClick={() => mark(false)} className="px-5 py-2 rounded-xl bg-slate-800 text-xs font-bold cursor-pointer">
                  跳过下一题 →
                </button>
              </div>
            )}
          </div>
        )
      ) : (
        <div className="p-12 rounded-3xl bg-slate-900 border border-slate-800 text-center space-y-2">
          <div className="text-4xl">🎉</div>
          <div className="font-bold">当前分类词表已全部掌握！</div>
        </div>
      )}

      {/* Add custom word */}
      <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          value={newWord}
          onChange={(e) => setNewWord(e.target.value)}
          placeholder="添加新单词（如：ephemeral）"
          className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none"
        />
        <input
          value={newMeaning}
          onChange={(e) => setNewMeaning(e.target.value)}
          placeholder="中文释义（如：adj. 短暂的）"
          className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm outline-none"
        />
        <button
          onClick={addCustom}
          className="py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-semibold flex items-center justify-center gap-1 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> 加入生词本
        </button>
      </div>
    </div>
  );
};
