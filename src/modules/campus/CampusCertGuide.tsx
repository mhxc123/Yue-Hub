import React, { useState, useEffect } from 'react';
import { loadStorage, saveStorage } from '../../utils/storage';

type CertState = '未开始' | '备考中' | '已拿证';

interface Cert {
  id: string;
  grade: string;
  name: string;
  desc: string;
  state: CertState;
}

const DEFAULT_CERTS: Cert[] = [
  { id: 'ct1', grade: '大一', name: '英语四级 (CET-4)', desc: '毕业/保研/求职最基础门槛，趁高中语感还在尽早高分通过', state: '已拿证' },
  { id: 'ct2', grade: '大一', name: '普通话水平测试 (二甲)', desc: '考教资、国企面试与播音主持社团常用', state: '未开始' },
  { id: 'ct3', grade: '大二', name: '英语六级 (CET-6)', desc: '名校保研与大厂简历筛选硬指标，尽量冲 500+', state: '备考中' },
  { id: 'ct4', grade: '大二', name: '全国计算机二级 (MS Office / Python)', desc: '国企央企与部分高校综测加分项', state: '未开始' },
  { id: 'ct5', grade: '大二/大三', name: '机动车驾驶证 (C1/C2)', desc: '趁寒暑假时间充裕拿下，工作后极难抽空练车', state: '未开始' },
  { id: 'ct6', grade: '大三', name: '初级会计 / 证券 / 基金从业', desc: '经管财经类专业求职银行、券商与实习的敲门砖', state: '未开始' },
  { id: 'ct7', grade: '大三', name: '中小学教师资格证', desc: '师范及非师范生热门兜底证书，每年上下半年两次考试', state: '未开始' },
  { id: 'ct8', grade: '大三/大四', name: '软考中级 / 雅思托福', desc: '计算机研发落户加分或申请海外名校必备', state: '未开始' },
];

export const CampusCertGuide: React.FC = () => {
  const [certs, setCerts] = useState<Cert[]>(() => loadStorage('campus_certs_v1', DEFAULT_CERTS));

  useEffect(() => {
    saveStorage('campus_certs_v1', certs);
  }, [certs]);

  const cycleState = (id: string) => {
    const order: CertState[] = ['未开始', '备考中', '已拿证'];
    setCerts((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, state: order[(order.indexOf(c.state) + 1) % order.length] } : c
      )
    );
  };

  const doneCount = certs.filter((c) => c.state === '已拿证').length;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">📜 大学四年高价值考证规划表</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            按大一到大四梳理最值得考的实用证书，点击右侧状态标签即可切换「未开始 → 备考中 → 已拿证」
          </p>
        </div>
        <span className="text-xs px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold">
          已拿证 {doneCount} / {certs.length}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {certs.map((c) => (
          <div
            key={c.id}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-col justify-between gap-3"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                  推荐阶段：{c.grade}
                </span>
                <button
                  onClick={() => cycleState(c.id)}
                  className={`text-xs px-2.5 py-1 rounded-full font-semibold transition cursor-pointer ${
                    c.state === '已拿证'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                      : c.state === '备考中'
                      ? 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300'
                      : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
                  }`}
                >
                  {c.state}
                </button>
              </div>
              <div className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{c.name}</div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">{c.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
