import React, { useState } from 'react';
import { ExternalLink, Plus, Search, Trash2 } from 'lucide-react';
import { loadStorage, saveStorage } from '../../utils/storage';

interface Bookmark {
  id: string;
  name: string;
  url: string;
  group: string;
  desc: string;
}

const DEFAULT_BOOKMARKS: Bookmark[] = [
  // 论文科研 (6)
  { id: '1', name: '中国知网 CNKI', url: 'https://www.cnki.net/', group: '论文科研', desc: '中文期刊、硕博论文检索必备' },
  { id: '2', name: 'Google Scholar', url: 'https://scholar.google.com/', group: '论文科研', desc: '全球外文学术文献与引用搜索' },
  { id: '3', name: 'arXiv 预印本', url: 'https://arxiv.org/', group: '论文科研', desc: 'AI、计算机、物理最新论文免费看' },
  { id: '4', name: 'Connected Papers', url: 'https://www.connectedpapers.com/', group: '论文科研', desc: '一键可视化相关论文知识图谱' },
  { id: '5', name: 'Zotero 文献管理', url: 'https://www.zotero.org/', group: '论文科研', desc: '开源免费的论文管理与一键引用插件' },
  { id: '6', name: '万方数据', url: 'https://www.wanfangdata.com.cn/', group: '论文科研', desc: '国内学位论文、期刊与专利库' },

  // 公开课自学 (5)
  { id: '7', name: '中国大学 MOOC', url: 'https://www.icourse163.org/', group: '公开课自学', desc: '国内名校国家精品课程免费学' },
  { id: '8', name: 'Bilibili 学习区', url: 'https://www.bilibili.com/', group: '公开课自学', desc: '高数、线代、考研、编程野生宝藏课' },
  { id: '9', name: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/', group: '公开课自学', desc: '麻省理工学院全套免费公开课' },
  { id: '10', name: 'Coursera', url: 'https://www.coursera.org/', group: '公开课自学', desc: '世界顶尖高校专业课与证书' },
  { id: '11', name: '学堂在线', url: 'https://www.xuetangx.com/', group: '公开课自学', desc: '清华大学发起的高校在线学习平台' },

  // 编程与AI (6)
  { id: '12', name: 'GitHub', url: 'https://github.com/', group: '编程与AI', desc: '全球开源项目与代码托管平台' },
  { id: '13', name: '力扣 LeetCode', url: 'https://leetcode.cn/', group: '编程与AI', desc: '算法刷题与大厂技术面试必备' },
  { id: '14', name: 'MDN Web Docs', url: 'https://developer.mozilla.org/zh-CN/', group: '编程与AI', desc: '最权威的前端 HTML/CSS/JS 文档' },
  { id: '15', name: '菜鸟教程', url: 'https://www.runoob.com/', group: '编程与AI', desc: '零基础快速入门各类编程语言' },
  { id: '16', name: 'Hugging Face', url: 'https://huggingface.co/', group: '编程与AI', desc: '全球最大的开源 AI 模型与数据集社区' },
  { id: '17', name: 'CSDN / 掘金', url: 'https://juejin.cn/', group: '编程与AI', desc: '中文开发者技术博客与排错社区' },

  // 设计与办公 (5)
  { id: '18', name: 'ProcessOn', url: 'https://www.processon.com/', group: '设计与办公', desc: '在线画流程图、思维导图与架构图' },
  { id: '19', name: 'Canva 可画', url: 'https://www.canva.cn/', group: '设计与办公', desc: '社团海报、答辩 PPT 免费高颜值模板' },
  { id: '20', name: '阿里 Iconfont', url: 'https://www.iconfont.cn/', group: '设计与办公', desc: '海量免费矢量图标，做 PPT/网页神器' },
  { id: '21', name: 'Unsplash 无版权图', url: 'https://unsplash.com/', group: '设计与办公', desc: '高清免费商用摄影图库' },
  { id: '22', name: 'Overleaf LaTeX', url: 'https://www.overleaf.com/', group: '设计与办公', desc: '在线 LaTeX 论文排版协作平台' },

  // 求职与实习 (4)
  { id: '23', name: '牛客网', url: 'https://www.nowcoder.com/', group: '求职与实习', desc: '校招笔试真题、面经与求职交流' },
  { id: '24', name: '实习僧', url: 'https://www.shixiseng.com/', group: '求职与实习', desc: '面向大学生的垂直实习招聘平台' },
  { id: '25', name: '超级简历 WonderCV', url: 'https://www.wondercv.com/', group: '求职与实习', desc: '名企规范求职简历模板参考' },
  { id: '26', name: '国家大学生就业服务平台', url: 'https://www.ncss.cn/', group: '求职与实习', desc: '教育部官方校园招聘与就业信息' },

  // 考试与语言 (2)
  { id: '27', name: '中国教育考试网 (四六级)', url: 'https://cet.neea.edu.cn/', group: '考试与语言', desc: '四六级、计算机等级考试报名查分官网' },
  { id: '28', name: '研招网', url: 'https://yz.chsi.com.cn/', group: '考试与语言', desc: '全国硕士研究生招生考试官方平台' },
];

export const CampusBookmarks: React.FC = () => {
  const [items, setItems] = useState<Bookmark[]>(() => loadStorage('campus_bookmarks_v2', DEFAULT_BOOKMARKS));
  const [filterGroup, setFilterGroup] = useState('全部');
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [group, setGroup] = useState('我的校园');
  const [desc, setDesc] = useState('');

  const add = () => {
    if (!name.trim() || !url.trim()) return;
    const cleanUrl = /^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`;
    const next = [
      { id: String(Date.now()), name: name.trim(), url: cleanUrl, group: group.trim() || '常用', desc: desc.trim() || '自定义收藏' },
      ...items,
    ];
    setItems(next);
    saveStorage('campus_bookmarks_v2', next);
    setName('');
    setUrl('');
    setDesc('');
  };

  const remove = (id: string) => {
    const next = items.filter((i) => i.id !== id);
    setItems(next);
    saveStorage('campus_bookmarks_v2', next);
  };

  const allGroups = ['全部', ...Array.from(new Set(items.map((i) => i.group)))];
  const q = search.trim().toLowerCase();
  const visible = items.filter((i) => {
    const matchG = filterGroup === '全部' || i.group === filterGroup;
    const matchQ = !q || i.name.toLowerCase().includes(q) || i.desc.toLowerCase().includes(q) || i.group.toLowerCase().includes(q);
    return matchG && matchQ;
  });
  const visibleGroups = Array.from(new Set(visible.map((i) => i.group)));

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Filter & Search bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {allGroups.map((g) => (
            <button
              key={g}
              onClick={() => setFilterGroup(g)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                filterGroup === g ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'bg-slate-800'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`搜索 ${items.length} 个常用网站...`}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-sm outline-none"
          />
        </div>
      </div>

      {/* Add custom bookmark */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-2.5">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="自定义网站名（如：学校教务处）"
          className="sm:col-span-3 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs outline-none"
        />
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="网址（如：jwxt.xxx.edu.cn）"
          className="sm:col-span-4 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs outline-none"
        />
        <input
          value={group}
          onChange={(e) => setGroup(e.target.value)}
          placeholder="分组"
          className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs outline-none"
        />
        <input
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="简短备注"
          className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs outline-none"
        />
        <button
          onClick={add}
          className="sm:col-span-1 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold flex items-center justify-center cursor-pointer"
          title="添加书签"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Grouped Cards */}
      <div className="space-y-6">
        {visibleGroups.map((g) => (
          <div key={g} className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">{g}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {visible
                .filter((i) => i.group === g)
                .map((b) => (
                  <div
                    key={b.id}
                    className="group p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-zinc-400 transition-all flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <a
                        href={b.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-sm hover:underline flex items-center gap-1.5"
                      >
                        <span>{b.name}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      </a>
                      <button
                        onClick={() => remove(b.id)}
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500 cursor-pointer"
                        title="删除"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-1">{b.desc}</p>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
