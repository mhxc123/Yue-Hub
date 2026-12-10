import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface Template {
  id: string;
  label: string;
  subject: string;
  body: (v: { name: string; school: string; major: string; receiver: string }) => string;
}

const TEMPLATES: Template[] = [
  {
    id: 'mentor',
    label: '保研 / 考研套磁信',
    subject: '【推免/考研咨询】{school}-{major}-{name}-个人简历附后',
    body: ({ name, school, major, receiver }) =>
      `尊敬的${receiver}老师：\n\n您好！我是${school}${major}专业的大三学生${name}。近期拜读了您课题组发表的相关研究论文，对您的研究方向抱有浓厚兴趣，希望能有机会申请攻读您的硕士研究生。\n\n本科期间我专业排名前 10%，具备扎实的数据分析与论文写作能力，曾参与多项学科竞赛与科研训练。随信附上我的个人简历与成绩单，恳请您在百忙之中拨冗指教！\n\n祝您身体健康，工作顺利！\n学生：${name}`,
  },
  {
    id: 'leave',
    label: '课程正式请假邮件',
    subject: '【请假申请】{major}-{name}-本周课程请假说明',
    body: ({ name, major, receiver }) =>
      `尊敬的${receiver}老师：\n\n您好！我是您本学期课程的学生${name}（专业：${major}）。因身体不适 / 参加重要比赛，实在无法按时参加本次课堂，特向您正式请假一次。\n\n课后我会第一时间向同学借阅笔记并完成全部课后作业，绝不落下课程进度。相关证明材料已附在邮件附件中，恳请老师批准！\n\n此致\n敬礼！\n学生：${name}`,
  },
  {
    id: 'intern',
    label: '实习求职自荐信',
    subject: '应聘【目标岗位实习生】-{name}-{school}-{major}-可立即到岗',
    body: ({ name, school, major, receiver }) =>
      `您好，${receiver}：\n\n我是来自${school}${major}专业的${name}，看到贵司正在招聘相关实习生岗位，非常期待能加入团队贡献力量。\n\n我具备良好的执行力与快速学习能力，熟练掌握办公软件与专业核心工具，每周可稳定出勤 4~5 天，持续实习 3 个月以上。个人简历已附在附件中，期待您的回复与面试机会！\n\n祝工作愉快！\n${name}`,
  },
  {
    id: 'lab',
    label: '本科生申请进课题组',
    subject: '【本科生科研申请】{major}-{name}申请加入课题组学习',
    body: ({ name, school, major, receiver }) =>
      `尊敬的${receiver}老师：\n\n您好！我是${school}${major}本科生${name}。本学期选修您的课程后收获颇丰，对您的研究领域产生了强烈兴趣。希望能有机会在课余时间加入您的课题组参与文献整理、数据清洗或辅助实验工作，锻炼科研思维。\n\n附件为我的成绩单与个人简介，期待能有机会当面向您请教！\n\n学生：${name}`,
  },
];

export const CampusEmailTemplate: React.FC = () => {
  const [tplId, setTplId] = useState(TEMPLATES[0].id);
  const [name, setName] = useState('林小满');
  const [school, setSchool] = useState('江西财经大学');
  const [major, setMajor] = useState('金融科技');
  const [receiver, setReceiver] = useState('王');
  const [copied, setCopied] = useState(false);

  const tpl = TEMPLATES.find((t) => t.id === tplId) || TEMPLATES[0];
  const subjectText = tpl.subject
    .replace('{school}', school)
    .replace('{major}', major)
    .replace('{name}', name);
  const bodyText = tpl.body({ name, school, major, receiver });

  const copyAll = async () => {
    await navigator.clipboard.writeText(`主题：${subjectText}\n\n${bodyText}`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">✉️ 联系导师 / 实习邮件模板</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            套磁信、请假条、进课题组、实习投递一键填充个人信息，得体规范不踩礼仪雷区
          </p>
        </div>
        <button
          onClick={copyAll}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? '已复制主题与正文' : '一键复制全文'}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {TEMPLATES.map((t) => (
          <button
            key={t.id}
            onClick={() => setTplId(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
              tplId === t.id
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div>
            <label className="text-xs text-zinc-500 block mb-1">你的姓名</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500 block mb-1">所在学校</label>
            <input
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500 block mb-1">专业名称</label>
            <input
              value={major}
              onChange={(e) => setMajor(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500 block mb-1">收件人姓氏/称呼</label>
            <input
              value={receiver}
              onChange={(e) => setReceiver(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
            />
          </div>
        </div>

        <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs">
          <span className="text-zinc-400">邮件主题：</span>
          <strong className="text-zinc-900 dark:text-zinc-100">{subjectText}</strong>
        </div>

        <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm leading-relaxed p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200">
          {bodyText}
        </pre>
      </div>
    </div>
  );
};
