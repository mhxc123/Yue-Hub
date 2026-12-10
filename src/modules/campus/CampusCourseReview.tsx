import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Star, Search } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

interface CourseNote {
  id: string;
  course: string;
  teacher: string;
  examType: string;
  rating: number;
  note: string;
}

const DEFAULT_NOTES: CourseNote[] = [
  {
    id: 'cn1',
    course: '西方经济学通识',
    teacher: '张教授',
    examType: '开卷 + 平时论文',
    rating: 5,
    note: '讲课幽默风趣，点名很少，期末给分非常友好，强推！',
  },
  {
    id: 'cn2',
    course: 'Python 数据分析实战',
    teacher: '李老师',
    examType: '课程大作业',
    rating: 4,
    note: '干货很多能学到真东西，作业量中等，适合刷项目经历。',
  },
];

export const CampusCourseReview: React.FC = () => {
  const [items, setItems] = useState<CourseNote[]>(() =>
    loadStorage('campus_course_review_v1', DEFAULT_NOTES)
  );
  const [query, setQuery] = useState('');
  const [course, setCourse] = useState('');
  const [teacher, setTeacher] = useState('');
  const [examType, setExamType] = useState('闭卷考试');
  const [rating, setRating] = useState(5);
  const [note, setNote] = useState('');

  useEffect(() => {
    saveStorage('campus_course_review_v1', items);
  }, [items]);

  const addItem = () => {
    if (!course.trim()) return;
    setItems([
      {
        id: `cn-${Date.now()}`,
        course: course.trim(),
        teacher: teacher.trim() || '未知教师',
        examType,
        rating,
        note: note.trim() || '暂无备注',
      },
      ...items,
    ]);
    setCourse('');
    setTeacher('');
    setNote('');
  };

  const remove = (id: string) => setItems((prev) => prev.filter((i) => i.id !== id));

  const q = query.trim().toLowerCase();
  const visible = items.filter(
    (i) =>
      !q ||
      i.course.toLowerCase().includes(q) ||
      i.teacher.toLowerCase().includes(q) ||
      i.note.toLowerCase().includes(q)
  );

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">📚 个人选课红黑榜笔记</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          把学长学姐推荐的“宝藏水课”和“给分杀手”随手记下来，下学期选课直接搜着选不踩坑
        </p>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <input
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            placeholder="课程名称"
            className="text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
          <input
            value={teacher}
            onChange={(e) => setTeacher(e.target.value)}
            placeholder="任课老师"
            className="text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
          <select
            value={examType}
            onChange={(e) => setExamType(e.target.value)}
            className="text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          >
            {['闭卷考试', '开卷考试', '课程论文', '大作业 / 答辩', '考查课'].map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          >
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>
                推荐度 {r} 星
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="记录点名频率、给分松紧、作业量等真实评价..."
            className="flex-1 text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
          />
          <button
            onClick={addItem}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium shrink-0"
          >
            <Plus className="w-3.5 h-3.5" /> 记一笔
          </button>
        </div>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索课程名、老师或关键词..."
          className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {visible.map((it) => (
          <div
            key={it.id}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-2"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{it.course}</div>
                <div className="text-xs text-zinc-500">
                  {it.teacher} · {it.examType}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center text-amber-500">
                  {Array.from({ length: it.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                  ))}
                </div>
                <button onClick={() => remove(it.id)} className="text-zinc-400 hover:text-rose-500">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{it.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
