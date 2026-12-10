import React, { useState } from 'react';
import { Plus, Trash2, Target } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';
import { useApp } from '../../context/AppContext';

interface Course {
  id: string;
  name: string;
  credit: number;
  score: number;
}

type GpaScale = 'standard4' | 'pku4' | 'five';

function scoreToGpa(score: number, scale: GpaScale): number {
  if (score < 60) return 0;
  if (scale === 'five') return Math.min(5, Math.max(0, (score - 50) / 10));
  if (scale === 'pku4') return Number((4 - (3 * (100 - score) ** 2) / 1600).toFixed(3));
  // Standard 4.0
  if (score >= 90) return 4.0;
  if (score >= 85) return 3.7;
  if (score >= 82) return 3.3;
  if (score >= 78) return 3.0;
  if (score >= 75) return 2.7;
  if (score >= 72) return 2.3;
  if (score >= 68) return 2.0;
  if (score >= 64) return 1.5;
  return 1.0;
}

const DEFAULT_COURSES: Course[] = [
  { id: '1', name: '高等数学', credit: 5, score: 88 },
  { id: '2', name: '大学英语', credit: 3, score: 92 },
  { id: '3', name: '程序设计基础', credit: 4, score: 95 },
  { id: '4', name: '线性代数', credit: 3, score: 83 },
];

export const CampusGpa: React.FC = () => {
  const { darkMode } = useApp();
  const [courses, setCourses] = useState<Course[]>(() => loadStorage('gpa_courses', DEFAULT_COURSES));
  const [scale, setScale] = useState<GpaScale>('standard4');
  const [targetGpa, setTargetGpa] = useState('3.8');
  const [nextCredits, setNextCredits] = useState('20');

  const updateCourses = (next: Course[]) => {
    setCourses(next);
    saveStorage('gpa_courses', next);
  };

  const addCourse = () => {
    updateCourses([...courses, { id: String(Date.now()), name: `课程 ${courses.length + 1}`, credit: 2, score: 85 }]);
  };

  const totalCredits = courses.reduce((s, c) => s + (Number(c.credit) || 0), 0);
  const weightedGpa =
    totalCredits > 0
      ? courses.reduce((s, c) => s + scoreToGpa(c.score, scale) * c.credit, 0) / totalCredits
      : 0;
  const weightedAvg =
    totalCredits > 0 ? courses.reduce((s, c) => s + c.score * c.credit, 0) / totalCredits : 0;

  const maxScale = scale === 'five' ? 5.0 : 4.0;
  const tgt = parseFloat(targetGpa) || 0;
  const nc = parseFloat(nextCredits) || 0;
  const neededNextGpa = nc > 0 ? (tgt * (totalCredits + nc) - weightedGpa * totalCredits) / nc : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-sm">
          <div className="text-xs opacity-75">当前加权 GPA（满分 {maxScale.toFixed(1)}）</div>
          <div className="text-4xl font-extrabold mt-1">{weightedGpa.toFixed(3)}</div>
        </div>
        <div className={`p-5 rounded-3xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="text-xs text-slate-400">加权平均分</div>
          <div className="text-3xl font-extrabold text-emerald-400 mt-1">{weightedAvg.toFixed(2)}</div>
        </div>
        <div className={`p-5 rounded-3xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="text-xs text-slate-400">已修总学分</div>
          <div className="text-3xl font-extrabold text-amber-400 mt-1">{totalCredits.toFixed(1)}</div>
        </div>
      </div>

      {/* Algorithm Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'standard4', label: '标准 4.0 制' },
            { id: 'pku4', label: '北大 4.0 连续算法' },
            { id: 'five', label: '国内高校 5.0 制' },
          ].map((s) => (
            <button
              key={s.id}
              onClick={() => setScale(s.id as GpaScale)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                scale === s.id ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <button
          onClick={addCourse}
          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> 添加课程
        </button>
      </div>

      {/* Course Table */}
      <div className={`p-5 rounded-3xl border space-y-2.5 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="grid grid-cols-12 gap-2 text-xs text-slate-400 px-2 font-semibold">
          <div className="col-span-5">课程名称</div>
          <div className="col-span-2">学分</div>
          <div className="col-span-2">百分成绩</div>
          <div className="col-span-2 text-center">单科绩点</div>
          <div className="col-span-1"></div>
        </div>
        {courses.map((c) => (
          <div key={c.id} className="grid grid-cols-12 gap-2 items-center">
            <input
              value={c.name}
              onChange={(e) => updateCourses(courses.map((x) => (x.id === c.id ? { ...x, name: e.target.value } : x)))}
              className="col-span-5 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm outline-none"
            />
            <input
              type="number"
              step="0.5"
              min="0"
              value={c.credit}
              onChange={(e) => updateCourses(courses.map((x) => (x.id === c.id ? { ...x, credit: parseFloat(e.target.value) || 0 } : x)))}
              className="col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm outline-none"
            />
            <input
              type="number"
              min="0"
              max="100"
              value={c.score}
              onChange={(e) => updateCourses(courses.map((x) => (x.id === c.id ? { ...x, score: parseFloat(e.target.value) || 0 } : x)))}
              className="col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm outline-none"
            />
            <div className="col-span-2 text-center font-bold text-indigo-400 text-sm">
              {scoreToGpa(c.score, scale).toFixed(2)}
            </div>
            <button
              onClick={() => updateCourses(courses.filter((x) => x.id !== c.id))}
              className="col-span-1 p-2 text-slate-500 hover:text-rose-400 cursor-pointer flex justify-center"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Target GPA Solver */}
      <div className={`p-5 rounded-3xl border space-y-3 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <h3 className="font-bold text-sm flex items-center gap-2">
          <Target className="w-4 h-4 text-amber-400" /> 目标 GPA 反推计算器
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="text-xs text-slate-400">期望达到的总 GPA</label>
            <input
              type="number"
              step="0.05"
              value={targetGpa}
              onChange={(e) => setTargetGpa(e.target.value)}
              className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400">下学期预计修读学分</label>
            <input
              type="number"
              value={nextCredits}
              onChange={(e) => setNextCredits(e.target.value)}
              className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm outline-none"
            />
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
            <div className="text-slate-400">下学期平均需达到：</div>
            <div className={`text-lg font-extrabold mt-0.5 ${neededNextGpa > maxScale ? 'text-rose-400' : 'text-emerald-400'}`}>
              {neededNextGpa > maxScale
                ? `${neededNextGpa.toFixed(2)}（超过满分，需多学期拉升）`
                : neededNextGpa <= 0
                ? '已达标！继续保持 🎉'
                : `GPA ${neededNextGpa.toFixed(2)}`}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
