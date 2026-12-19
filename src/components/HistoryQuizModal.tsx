"use client";

import { useState } from "react";
import { X, CheckCircle2, XCircle, RotateCcw, ArrowRight, Share2, Award } from "lucide-react";

interface QuizItem {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  eventId: string;
  eventLabel: string;
}

const QUIZ_BANK: QuizItem[] = [
  {
    question: "《三国演义》里诸葛亮“草船借箭”脍炙人口，正史中这件事的真实原型是谁？",
    options: ["诸葛亮", "孙权", "周瑜", "鲁肃"],
    answerIndex: 1,
    explanation:
      "据《三国志·吴主传》注引《魏略》，公元213年濡须口之战，孙权乘大雾驾大船侦察曹营，一侧受箭差点倾覆，下令掉头另一侧受箭平衡——这才是草船借箭的真实原型。",
    eventId: "chibi",
    eventLabel: "赤壁之战",
  },
  {
    question: "《两京十五日》里，为什么明朝同时拥有北京和南京两套完整的朝廷班子？",
    options: [
      "朱元璋定下的双首都制",
      "朱棣靖难迁都北京后，保留南京作为“留都”",
      "洪熙帝为了躲避汉王临时建的",
      "明朝中后期土木堡之变后被迫分设",
    ],
    answerIndex: 1,
    explanation:
      "朱棣公元1421年正式迁都北京“天子守国门”，但为安抚江南并留作后路，将南京设为“留都”保留完整六部与皇宫，靠京杭大运河相连。",
    eventId: "yongle-relocation",
    eventLabel: "永乐迁都与“南北两京”",
  },
  {
    question: "正史《三国志》中，当年在安喜县把督邮绑起来抽了两百下、挂印弃官的其实是？",
    options: ["张飞", "关羽", "刘备", "赵云"],
    answerIndex: 2,
    explanation:
      "《三国志·先主传》明确记载是刘备亲手怒鞭督邮！《三国演义》为了维持刘备仁厚形象，把这口锅甩给了暴脾气的张飞。",
    eventId: "yellow-turban",
    eventLabel: "黄巾起义与州牧放权",
  },
  {
    question: "唐朝安史之乱爆发的深层制度原因，和 570 年前东汉末年的哪件事如出一辙？",
    options: [
      "推行科举制",
      "中央把军政财权打包下放给地方强人（州牧 → 节度使）",
      "废除宰相制度",
      "大兴文字狱",
    ],
    answerIndex: 1,
    explanation:
      "东汉末年“废史立牧”养出割据军阀，唐玄宗设集军政财于一身的边疆“节度使”养出安禄山，历史制度回响惊人相似。",
    eventId: "anshi-rebellion",
    eventLabel: "安史之乱与藩镇割据",
  },
  {
    question: "《两京十五日》结束后仅仅一年，汉王朱高煦真的造反了，他最终的结局是？",
    options: [
      "逃往蒙古草原",
      "被朱瞻基御驾亲征秒杀，后因伸脚绊皇帝遭铜缸炙杀",
      "夺位成功称帝",
      "被发配南京养老",
    ],
    answerIndex: 1,
    explanation:
      "宣德元年朱高煦起兵造反，被朱瞻基亲征乐安迅速平定；圈禁北京后他故意伸脚绊倒探监的皇帝，遭三百斤大铜缸扣住炭火炙杀。",
    eventId: "gaoxu-rebellion",
    eventLabel: "宣德平定汉王之乱",
  },
  {
    question: "正史中“温酒斩华雄”、第一个冲进洛阳扑灭皇宫大火的讨董急先锋其实是？",
    options: ["关羽", "吕布", "孙坚", "袁绍"],
    answerIndex: 2,
    explanation:
      "据《三国志·孙破虏讨逆传》，真正斩杀华雄、击败吕布、杀进洛阳修缮汉陵的是孙权之父孙坚，演义把战功嫁接给了关羽。",
    eventId: "dong-zhuo",
    eventLabel: "董卓进京与群雄讨董",
  },
  {
    question: "为什么历史学家把商朝（而非夏朝）称为中国“信史时代”的起点？",
    options: [
      "因为商朝疆域比夏朝大",
      "因为殷墟出土了大量可与文献互证的甲骨文",
      "因为夏朝从未在任何史书中出现过",
      "因为商朝发明了造纸术",
    ],
    answerIndex: 1,
    explanation:
      "殷墟甲骨文把《史记·殷本纪》记载的商王世系几乎逐一印证，让中国历史有了第一手同时代文字实锤。",
    eventId: "xia-shang-origin",
    eventLabel: "夏商起源与信史起点",
  },
  {
    question: "汉武帝用什么办法“不费一兵一卒”就把蠢蠢欲动的诸侯王彻底削弱了？",
    options: ["直接出兵抄家", "推恩令：允许诸侯把封地平分给所有儿子", "废除所有诸侯爵位", "把诸侯全部流放西域"],
    answerIndex: 1,
    explanation:
      "主父偃献计“推恩令”，名义上是皇帝施恩让诸侯庶子也能分地，实则两三代下来王国越拆越小，堪称古代最优雅的阳谋。",
    eventId: "han-wudi",
    eventLabel: "汉武帝与推恩令",
  },
  {
    question: "“焚书坑儒”里，秦始皇当年活埋的四百六十多人主要是什么身份？",
    options: ["全部是儒家圣贤", "欺骗始皇求仙药却逃跑的方士与部分妄议朝政的儒生", "六国投降的将军", "拒绝修长城的民夫"],
    answerIndex: 1,
    explanation:
      "据《史记》，秦始皇被卢生、侯生等方士骗光钱财还遭背后嘲讽，盛怒下处死四百六十余名涉案方士及牵连儒生，并非屠尽天下儒生。",
    eventId: "qin-unification",
    eventLabel: "秦灭六国与大一统",
  },
  {
    question: "张骞第一次出使西域历时十三年，他出发时最初的真实KPI其实是？",
    options: ["推广中国丝绸和瓷器", "寻找大月氏结盟，夹击匈奴", "去印度取佛经", "考察葡萄和核桃种植"],
    answerIndex: 1,
    explanation:
      "汉武帝原本只想找西迁的大月氏夹击匈奴，没想到虽然盟没结成，张骞却“凿空西域”，意外打通了连接东西方两千年的丝绸之路。",
    eventId: "zhangqian-silkroad",
    eventLabel: "张骞凿空西域与丝绸之路开通",
  },
  {
    question: "东晋“王与马，共天下”这句民谣说明当时真正的权力结构是？",
    options: [
      "皇室司马家与顶级门阀琅琊王氏合伙执政",
      "皇帝和武将平分兵权",
      "西晋和东晋同时并存",
      "北方少数民族与汉人共治",
    ],
    answerIndex: 0,
    explanation:
      "衣冠南渡后，司马睿在江南毫无根基，全靠王导拉拢世家大族、王敦手握上游重兵才坐稳皇位，形成门阀与皇权共治格局。",
    eventId: "bawang-nandu",
    eventLabel: "八王之乱与衣冠南渡",
  },
  {
    question: "北宋“澶渊之盟”每年给辽国三十万岁币，从财政角度看其实是？",
    options: [
      "彻底掏空了北宋国库",
      "不到年度军费的 2%，换来了宋辽一百二十年和平与贸易顺差",
      "导致北宋三年后灭亡",
      "辽国倒贴给北宋钱粮",
    ],
    answerIndex: 1,
    explanation:
      "北宋年财政收入逾六千万贯，三十万岁币连军费零头都不到，而且通过边境榷场贸易很快赚回，换来了北宋文化黄金世纪。",
    eventId: "chanyuan-treaty",
    eventLabel: "澶渊之盟与宋辽百年和平",
  },
  {
    question: "今天中国各省（如陕西、江苏、河南）的行政区划格局，最早是由哪个朝代创立的？",
    options: ["秦朝郡县制", "唐朝道州制", "元朝行中书省制", "清朝督抚制"],
    answerIndex: 2,
    explanation:
      "元朝首创“行省制”，并故意“犬牙交错”打破山川地理割据，直接画出了今天中国省级版图的骨架。",
    eventId: "mongol-dadu",
    eventLabel: "蒙古崛起、元大都与行省多民族大一统",
  },
  {
    question: "明朝之所以出现著名的“内阁大学士”与“司礼监太监专权”，最根本的源头是？",
    options: [
      "朱元璋废除延续千年的宰相制度，皇帝一个人实在批不完奏折",
      "明朝法律规定太监必须当宰相",
      "受蒙古元朝制度影响",
      "万历皇帝三十年不上朝才临时发明的",
    ],
    answerIndex: 0,
    explanation:
      "朱元璋借胡惟庸案废除宰相，后世皇帝忙不过来只好让文官内阁帮忙写意见（票拟），又怕内阁独大就让太监司礼监替自己盖章（批红）。",
    eventId: "ming-founding",
    eventLabel: "洪武建国与废除宰相",
  },
  {
    question: "清朝民间盛传雍正把康熙遗诏“传位十四子”改成“传位于四子”，历史实证的结果是？",
    options: [
      "确有其事，故宫能看到涂改痕迹",
      "纯属谣言：繁体“於”无法由“十”改写，且满文遗诏写明传位皇四子",
      "康熙根本没写过遗诏",
      "是乾隆后来帮父亲改的",
    ],
    answerIndex: 1,
    explanation:
      "现存故宫与辽宁档案馆的康熙遗诏有满汉蒙三语对照，且清代称“皇四子”而非“四子”，改诏之说纯属八爷党散布的政治谣言。",
    eventId: "nine-princes-junjichu",
    eventLabel: "九子夺嫡、雍正密折与军机处确立",
  },
  {
    question: "1793 年英国马戛尔尼使团访华、乾隆拒绝通商时，欧洲世界正处于什么阶段？",
    options: [
      "中世纪黑死病时期",
      "刚刚开始发现美洲大陆",
      "英国蒸汽机已大规模商用，法国爆发大革命，华盛顿连任美国总统",
      "第一次世界大战前夜",
    ],
    answerIndex: 2,
    explanation:
      "康乾盛世达到传统农耕帝国的绝对顶峰，但同一年的西方已轰鸣着跨入工业与现代政治时代，礼仪之争背后是文明代差的错位。",
    eventId: "macartney-1793",
    eventLabel: "马戛尔尼访华与康乾盛世的错位",
  },
];

const ROUND_SIZE = 5;

interface HistoryQuizModalProps {
  open: boolean;
  onClose: () => void;
  onJumpToEventId: (eventId: string) => void;
}

export function HistoryQuizModal({
  open,
  onClose,
  onJumpToEventId,
}: HistoryQuizModalProps) {
  const [startIdx, setStartIdx] = useState(0);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [missedItems, setMissedItems] = useState<QuizItem[]>([]);
  const [copiedShare, setCopiedShare] = useState(false);

  if (!open) return null;

  const round = Array.from({ length: ROUND_SIZE }, (_, i) => {
    return QUIZ_BANK[(startIdx + i) % QUIZ_BANK.length];
  });
  const finished = step >= round.length;
  const current = round[Math.min(step, round.length - 1)];

  const rankBadge =
    score === ROUND_SIZE
      ? { title: "太史公亲传", desc: "正史与演义泾渭分明，完全没被电视剧绕晕！" }
      : score >= ROUND_SIZE - 1
        ? { title: "资治通鉴段位", desc: "历史基本功很扎实，只差一步就能全盘打通。" }
        : score >= 3
          ? { title: "史海初窥", desc: "大脉络很清楚，但有几处被演义和野史悄悄带偏啦。" }
          : { title: "演义重度受害者", desc: "正史和电视剧反差真的超大！顺着错题去正史长卷翻翻真相吧。" };

  const handlePick = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    if (idx === current.answerIndex) {
      setScore((s) => s + 1);
    } else {
      setMissedItems((prev) =>
        prev.some((m) => m.eventId === current.eventId) ? prev : [...prev, current]
      );
    }
  };

  const handleNext = () => {
    setPicked(null);
    setStep((s) => s + 1);
  };

  const handleRestart = () => {
    setStartIdx((i) => (i + ROUND_SIZE) % QUIZ_BANK.length);
    setStep(0);
    setPicked(null);
    setScore(0);
    setMissedItems([]);
    setCopiedShare(false);
  };

  const handleCopyShare = async () => {
    const text = `我在「史绪 · 中国通史伴读志」30秒正史防记混小测拿了 ${score}/${ROUND_SIZE}，获得称号【${rankBadge.title}】！你也来测测自己被演义骗了多少 👉 https://shixu-drab.vercel.app`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2200);
    } catch {}
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-border-warm bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border-warm bg-paper px-5 py-3.5">
          <div>
            <h2 className="font-serif-cn text-base font-bold text-ink">
              30 秒正史防记混小测
            </h2>
            <p className="text-[11px] text-ink-muted">
              {finished
                ? "本轮完成"
                : `第 ${step + 1} / ${round.length} 题 · 分清正史与演义`}
            </p>
          </div>
          <button
            type="button"
            aria-label="关闭小测"
            onClick={onClose}
            className="rounded-lg p-1 text-ink-muted hover:bg-subtle hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          {finished ? (
            <div className="space-y-4 py-2 text-center">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-cinnabar/35 bg-cinnabar-soft px-3 py-1 text-xs font-semibold text-cinnabar">
                <Award className="h-3.5 w-3.5" />
                <span>{rankBadge.title}</span>
              </div>
              <div className="font-serif-cn text-3xl font-bold text-cinnabar">
                {score} / {round.length}
              </div>
              <p className="text-sm text-ink-secondary">{rankBadge.desc}</p>

              {missedItems.length > 0 && (
                <div className="rounded-xl border border-border-warm bg-paper p-3 text-left">
                  <div className="mb-2 text-[11px] font-semibold text-ink-muted">
                    本轮被演义带偏的考点（点一下直达正史三层对照）：
                  </div>
                  <div className="space-y-1.5">
                    {missedItems.map((m) => (
                      <button
                        key={m.eventId}
                        type="button"
                        onClick={() => {
                          onJumpToEventId(m.eventId);
                          onClose();
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-lg border border-border-warm bg-card px-3 py-2 text-left text-xs text-ink transition hover:border-cinnabar hover:text-cinnabar"
                      >
                        <span className="truncate font-medium">
                          {m.eventLabel}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] text-cinnabar">
                          <span>读正史</span>
                          <ArrowRight className="h-3 w-3" />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleCopyShare}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cinnabar/40 bg-cinnabar-soft px-3.5 py-2 text-xs font-medium text-cinnabar transition hover:bg-cinnabar hover:text-paper"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>{copiedShare ? "已复制战绩！" : "复制段位战绩"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cinnabar px-4 py-2 text-xs font-medium text-paper transition hover:opacity-90"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>换 {ROUND_SIZE} 题再测</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-border-warm bg-paper px-4 py-2 text-xs text-ink-secondary hover:text-ink"
                >
                  继续读史
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="font-serif-cn text-base font-bold leading-relaxed text-ink">
                {current.question}
              </p>

              <div className="space-y-2">
                {current.options.map((opt, idx) => {
                  const isCorrect = idx === current.answerIndex;
                  const isPicked = idx === picked;
                  let style =
                    "border-border-warm bg-paper text-ink hover:border-cinnabar/70";
                  if (picked !== null) {
                    if (isCorrect) {
                      style = "border-jade bg-jade-soft text-jade font-medium";
                    } else if (isPicked) {
                      style =
                        "border-cinnabar bg-cinnabar-soft text-cinnabar";
                    } else {
                      style = "border-border-warm bg-paper text-ink-muted opacity-60";
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={picked !== null}
                      onClick={() => handlePick(idx)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${style}`}
                    >
                      <span>{opt}</span>
                      {picked !== null && isCorrect && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-jade" />
                      )}
                      {picked !== null && isPicked && !isCorrect && (
                        <XCircle className="h-4 w-4 shrink-0 text-cinnabar" />
                      )}
                    </button>
                  );
                })}
              </div>

              {picked !== null && (
                <div className="space-y-3 rounded-xl border border-border-warm bg-paper p-3.5">
                  <p className="text-xs leading-relaxed text-ink-secondary">
                    {current.explanation}
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToEventId(current.eventId);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-cinnabar hover:underline"
                    >
                      <span>精读：{current.eventLabel}</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      className="rounded-lg bg-ink px-3 py-1.5 text-xs font-medium text-paper hover:opacity-90"
                    >
                      {step === round.length - 1 ? "看成绩" : "下一题"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
