import React, { useState } from 'react';
import { Trophy, Users, Calendar } from 'lucide-react';

interface Contest {
  name: string;
  field: '商科综合' | '数理建模' | '计算机' | '英语外语';
  level: string;
  time: string;
  team: string;
  desc: string;
}

const CONTESTS: Contest[] = [
  {
    name: '中国国际大学生创新大赛（原“互联网+”）',
    field: '商科综合',
    level: '教育部 A 类顶赛',
    time: '每年 4~10 月',
    team: '3~15 人',
    desc: '全学科含金量最高双创赛事，保研与综测加分大头，适合跨专业组队。',
  },
  {
    name: '“挑战杯”全国大学生课外学术科技作品竞赛',
    field: '商科综合',
    level: '国家级 A 类顶赛',
    time: '大挑奇数年 / 小挑偶数年',
    team: '1~8 人',
    desc: '分自然科学论文、哲学社科调研报告与科技发明三类，科研背书极强。',
  },
  {
    name: '全国大学生数学建模竞赛 (CUMCM)',
    field: '数理建模',
    level: '国家级 A 类',
    time: '每年 9 月中旬（3 天 3 夜）',
    team: '3 人组队',
    desc: '建模 + 编程 + 论文写作黄金铁三角，理工经管通吃。',
  },
  {
    name: '美国大学生数学建模竞赛 (MCM/ICM)',
    field: '数理建模',
    level: '国际知名赛事',
    time: '每年 1~2 月寒假（4 天）',
    team: '3 人组队',
    desc: '全英文撰写论文，适合锻炼科研英文写作与留学/保研背景提升。',
  },
  {
    name: '蓝桥杯全国软件和信息技术专业人才大赛',
    field: '计算机',
    level: '国家级 A 类',
    time: '每年 4 月省赛 / 6 月国赛',
    team: '个人赛',
    desc: 'C/C++、Java、Python 算法与 Web 开发组，适合大一大二拿奖入门。',
  },
  {
    name: '中国高校计算机大赛 / ACM-ICPC',
    field: '计算机',
    level: '国家级 / 国际顶级',
    time: '每年 9~12 月',
    team: '3 人一机',
    desc: '大厂研发岗与名校保研硬通货，极度考验数据结构与算法功底。',
  },
  {
    name: '全国大学生市场调查与分析大赛',
    field: '商科综合',
    level: '国家级 A 类',
    time: '每年 10 月网考 ~ 次年 5 月决赛',
    team: '3~5 人',
    desc: '经管、统计、财经类院校王牌赛事，全流程实战问卷调研与统计建模。',
  },
  {
    name: '“外研社·国才杯”全国大学生外语能力大赛',
    field: '英语外语',
    level: '国家级 A 类',
    time: '每年 9~12 月',
    team: '个人赛',
    desc: '涵盖演讲、阅读、写作、笔译口译赛道，英语特长生必冲。',
  },
];

const FIELDS = ['全部', '商科综合', '数理建模', '计算机', '英语外语'] as const;

export const CampusCompCalendar: React.FC = () => {
  const [field, setField] = useState<(typeof FIELDS)[number]>('全部');
  const visible = field === '全部' ? CONTESTS : CONTESTS.filter((c) => c.field === field);

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">🏆 大学生高含金量竞赛速查</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            精选高校保研/奖学金认可度最高的学科竞赛，一目了然掌握备赛时间线与组队要求
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FIELDS.map((f) => (
            <button
              key={f}
              onClick={() => setField(f)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                field === f
                  ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {visible.map((c) => (
          <div
            key={c.name}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="font-bold text-sm text-zinc-900 dark:text-zinc-100 leading-snug">{c.name}</div>
              <span className="shrink-0 text-[10px] px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 font-medium inline-flex items-center gap-1">
                <Trophy className="w-3 h-3" /> {c.level}
              </span>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{c.desc}</p>
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-zinc-100 dark:border-zinc-800 text-[11px] text-zinc-500">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> {c.time}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="w-3.5 h-3.5" /> {c.team}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
