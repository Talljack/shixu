"use client";

import { Map } from "lucide-react";

interface StrategyMapProps {
  eventId: string;
  dynastyId?: string;
}

interface MapPoint {
  x: number;
  y: number;
  name: string;
  sub: string;
  tone: "cinnabar" | "jade" | "amber" | "slate";
}

interface MapRoute {
  from: [number, number];
  to: [number, number];
  label: string;
  dashed?: boolean;
}

interface MapSpec {
  title: string;
  caption: string;
  points: MapPoint[];
  routes: MapRoute[];
}

const MAPS: Record<string, MapSpec> = {
  grandCanal: {
    title: "大明南北两京与京杭大运河态势图（2200 里生死竞速）",
    caption:
      "为什么汉王朱高煦能半路截杀？因为他的封地山东乐安刚好卡在南京→北京大运河的德州咽喉旁！",
    points: [
      { x: 16, y: 78, name: "南京（留都）", sub: "太子出发点", tone: "jade" },
      { x: 34, y: 66, name: "淮安", sub: "漕运总督驻地", tone: "slate" },
      { x: 52, y: 52, name: "济宁", sub: "运河水闸最高点", tone: "slate" },
      { x: 68, y: 38, name: "德州 / 乐安", sub: "汉王朱高煦伏兵处！", tone: "cinnabar" },
      { x: 84, y: 20, name: "北京（京师）", sub: "15天终点·登基", tone: "amber" },
    ],
    routes: [
      { from: [16, 78], to: [34, 66], label: "北上渡江" },
      { from: [34, 66], to: [52, 52], label: "抢过水闸" },
      { from: [52, 52], to: [68, 38], label: "避开汉王截杀", dashed: true },
      { from: [68, 38], to: [84, 20], label: "冲刺良乡入京" },
    ],
  },
  threeKingdoms: {
    title: "三国战略十字路口态势图（看懂为何必争荆州）",
    caption:
      "荆州位于正中心：往北直插曹操许昌，往东顺江直逼孙权建业，往西是刘备出川唯一东大门——丢了荆州，蜀汉只能被迫走险峻秦岭北伐。",
    points: [
      { x: 52, y: 18, name: "官渡 / 许昌", sub: "曹魏北方大本营", tone: "slate" },
      { x: 24, y: 34, name: "五丈原 / 汉中", sub: "诸葛亮北伐前线", tone: "cinnabar" },
      { x: 16, y: 66, name: "成都（益州）", sub: "蜀汉大后方", tone: "cinnabar" },
      { x: 46, y: 56, name: "荆州 / 夷陵", sub: "全图十字路口！", tone: "amber" },
      { x: 64, y: 66, name: "赤壁", sub: "孙刘火攻破曹", tone: "jade" },
      { x: 86, y: 56, name: "建业（南京）", sub: "东吴大本营", tone: "jade" },
    ],
    routes: [
      { from: [52, 18], to: [46, 56], label: "曹操南下", dashed: true },
      { from: [46, 56], to: [64, 66], label: "赤壁决战" },
      { from: [86, 56], to: [46, 56], label: "吕蒙白衣渡江", dashed: true },
      { from: [16, 66], to: [46, 56], label: "刘备东征夷陵" },
      { from: [16, 66], to: [24, 34], label: "诸葛亮北伐路线" },
    ],
  },
  silkRoad: {
    title: "汉武大帝 · 河西走廊与丝绸之路战略简图",
    caption:
      "霍去病两战河西打通“河西四郡”，既切断匈奴与羌人联系，又替张骞和后世千年商队打开通往中亚欧洲的黄金走廊。",
    points: [
      { x: 84, y: 66, name: "长安", sub: "西汉帝国首都", tone: "amber" },
      { x: 64, y: 56, name: "武威 / 张掖", sub: "河西走廊咽喉", tone: "jade" },
      { x: 42, y: 50, name: "敦煌 / 玉门关", sub: "出西域第一关", tone: "jade" },
      { x: 16, y: 46, name: "西域 / 大月氏", sub: "张骞凿空目的地", tone: "slate" },
      { x: 58, y: 20, name: "漠北 / 狼居胥山", sub: "霍去病封狼居胥", tone: "cinnabar" },
    ],
    routes: [
      { from: [84, 66], to: [64, 56], label: "河西走廊" },
      { from: [64, 56], to: [42, 50], label: "设河西四郡" },
      { from: [42, 50], to: [16, 46], label: "丝绸之路", dashed: true },
      { from: [64, 56], to: [58, 20], label: "卫霍北击匈奴", dashed: true },
    ],
  },
  warringStates: {
    title: "战国七雄与长平之战战略态势图",
    caption:
      "秦国借函谷关天险进可攻退可守；白起在长平坑杀赵军主力后，东方六国彻底失去与秦国正面抗衡的军事底牌。",
    points: [
      { x: 20, y: 54, name: "咸阳（秦）", sub: "商鞅变法大本营", tone: "cinnabar" },
      { x: 40, y: 50, name: "函谷关", sub: "一夫当关锁东方", tone: "amber" },
      { x: 52, y: 36, name: "长平 / 上党", sub: "公元前260年决战地", tone: "cinnabar" },
      { x: 64, y: 24, name: "邯郸（赵）", sub: "北方最后军事支柱", tone: "jade" },
      { x: 82, y: 38, name: "临淄（齐）", sub: "东方富庶大国", tone: "slate" },
      { x: 58, y: 76, name: "郢都（楚）", sub: "南方广袤强国", tone: "jade" },
    ],
    routes: [
      { from: [20, 54], to: [40, 50], label: "秦军东出" },
      { from: [40, 50], to: [52, 36], label: "白起决战长平" },
      { from: [64, 24], to: [52, 36], label: "赵括驰援上党", dashed: true },
      { from: [40, 50], to: [58, 76], label: "远交近攻灭楚", dashed: true },
      { from: [52, 36], to: [82, 38], label: "横扫六合终局", dashed: true },
    ],
  },
  anshiRebellion: {
    title: "安史之乱 · 范阳南下与潼关防线态势图",
    caption:
      "安禄山借范阳三镇精兵一路南下，仅用月余便破洛阳；唐玄宗急令哥舒翰出潼关野战惨败，长安失守，盛唐一夜转折。",
    points: [
      { x: 78, y: 18, name: "范阳（北京）", sub: "安禄山起兵原点", tone: "cinnabar" },
      { x: 64, y: 46, name: "洛阳", sub: "东都陷落", tone: "cinnabar" },
      { x: 48, y: 52, name: "潼关", sub: "关中最后铁门", tone: "amber" },
      { x: 34, y: 56, name: "长安 / 马嵬坡", sub: "玄宗西逃与兵变", tone: "jade" },
      { x: 22, y: 80, name: "成都", sub: "玄宗避难蜀中", tone: "slate" },
      { x: 26, y: 26, name: "灵武", sub: "唐肃宗登基反攻", tone: "jade" },
    ],
    routes: [
      { from: [78, 18], to: [64, 46], label: "十五万叛军南下" },
      { from: [64, 46], to: [48, 52], label: "潼关失守" },
      { from: [48, 52], to: [34, 56], label: "攻破长安", dashed: true },
      { from: [34, 56], to: [22, 80], label: "玄宗仓皇入蜀", dashed: true },
      { from: [26, 26], to: [34, 56], label: "郭子仪收复两京" },
    ],
  },
  songJin: {
    title: "宋金南北对峙与岳飞北伐态势图",
    caption:
      "靖康之耻后宋室南渡临安；岳飞从鄂州一路北伐打到距开封仅四十五里的朱仙镇，却被十二道金牌召回，最终以淮河—大散关为界南北分治。",
    points: [
      { x: 62, y: 26, name: "汴京（开封）", sub: "北宋故都 · 靖康沦陷", tone: "cinnabar" },
      { x: 56, y: 38, name: "朱仙镇", sub: "岳家军北伐最远点", tone: "jade" },
      { x: 40, y: 56, name: "襄阳 / 鄂州", sub: "岳飞驻军大本营", tone: "jade" },
      { x: 78, y: 68, name: "临安（杭州）", sub: "南宋偏安行在", tone: "amber" },
      { x: 20, y: 42, name: "大散关", sub: "宋金西部国界", tone: "slate" },
    ],
    routes: [
      { from: [62, 26], to: [78, 68], label: "金军南下与宋室南渡", dashed: true },
      { from: [40, 56], to: [56, 38], label: "岳飞四次北伐" },
      { from: [78, 68], to: [56, 38], label: "十二道金牌召回", dashed: true },
      { from: [20, 42], to: [72, 46], label: "淮河—大散关分界", dashed: true },
    ],
  },
  chinaChokepoints: {
    title: "中华地理咽喉与历代古都态势图",
    caption:
      "读懂中国史必须记住五大战略要冲：关中（秦汉隋唐龙兴地）、中原洛阳/开封（天下枢纽）、幽云十六州/北京（北防草原）、荆州（南北锁钥）、江南建康/临安（南朝两宋经济命脉）。",
    points: [
      { x: 14, y: 30, name: "河西走廊", sub: "通往西域唯一通道", tone: "slate" },
      { x: 34, y: 46, name: "关中（长安）", sub: "周秦汉隋唐都城", tone: "cinnabar" },
      { x: 56, y: 46, name: "中原（洛阳/开封）", sub: "天下之中 · 漕运枢纽", tone: "amber" },
      { x: 74, y: 20, name: "幽云（北京）", sub: "元明清帝国京师", tone: "cinnabar" },
      { x: 48, y: 70, name: "荆州 / 襄阳", sub: "南北兵家必争十字路口", tone: "jade" },
      { x: 80, y: 66, name: "江南（南京/杭州）", sub: "经济重心与财赋命脉", tone: "jade" },
      { x: 24, y: 74, name: "巴蜀（成都）", sub: "天府之国 · 战略大后方", tone: "slate" },
    ],
    routes: [
      { from: [14, 30], to: [34, 46], label: "丝路动脉", dashed: true },
      { from: [34, 46], to: [56, 46], label: "函谷/潼关东出" },
      { from: [74, 20], to: [80, 66], label: "京杭大运河", dashed: true },
      { from: [56, 46], to: [48, 70], label: "南下咽喉" },
      { from: [48, 70], to: [80, 66], label: "长江黄金水道" },
    ],
  },
};

const EVENT_TO_MAP: Record<string, keyof typeof MAPS> = {
  "yongle-relocation": "grandCanal",
  "hongxi-sudden": "grandCanal",
  "fifteen-days": "grandCanal",
  "gaoxu-rebellion": "grandCanal",
  guandu: "threeKingdoms",
  "sangu-maolu": "threeKingdoms",
  chibi: "threeKingdoms",
  "jingzhou-fall": "threeKingdoms",
  yiling: "threeKingdoms",
  wuzhangyuan: "threeKingdoms",
  "gaopingling-jin": "threeKingdoms",
  "han-wudi": "silkRoad",
  "zhangqian-silkroad": "silkRoad",
  "zhaojun-banchao": "silkRoad",
  "shangyang-reform": "warringStates",
  "changping-war": "warringStates",
  "qin-unification": "warringStates",
  "kaiyuan-prosperity": "anshiRebellion",
  "anshi-rebellion": "anshiRebellion",
  "late-tang-huangchao": "anshiRebellion",
  "jingkang-yuefei": "songJin",
  "chanyuan-treaty": "songJin",
  "song-commerce-yuan": "songJin",
};

const COLOR: Record<MapPoint["tone"], string> = {
  cinnabar: "#c94a3d",
  jade: "#3c947b",
  amber: "#c48a3a",
  slate: "#7a7267",
};

export function StrategyMap({ eventId, dynastyId }: StrategyMapProps) {
  const key: keyof typeof MAPS | undefined =
    EVENT_TO_MAP[eventId] ||
    (dynastyId === "jin-nanbei" ||
    dynastyId === "ming" ||
    dynastyId === "qing" ||
    dynastyId === "shang-zhou" ||
    dynastyId === "qin-han" ||
    dynastyId === "sui-tang" ||
    dynastyId === "song-yuan"
      ? "chinaChokepoints"
      : undefined);
  if (!key) return null;
  const spec = MAPS[key];
  const W = 720;
  const H = 260;

  return (
    <section className="space-y-3 rounded-2xl border border-border-warm bg-card/70 p-4 sm:p-5">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
        <Map className="h-3.5 w-3.5 text-cinnabar" />
        <span>{spec.title}</span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border-warm bg-paper p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto min-w-[520px] w-full select-none"
          role="img"
          aria-label={spec.title}
        >
          {/* Routes */}
          {spec.routes.map((r, i) => {
            const x1 = (r.from[0] / 100) * W;
            const y1 = (r.from[1] / 100) * H;
            const x2 = (r.to[0] / 100) * W;
            const y2 = (r.to[1] / 100) * H;
            const mx = (x1 + x2) / 2;
            const my = (y1 + y2) / 2 - 12;
            return (
              <g key={i}>
                <path
                  d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
                  fill="none"
                  stroke="var(--ink-muted)"
                  strokeWidth={1.8}
                  strokeDasharray={r.dashed ? "5 4" : undefined}
                  opacity={0.7}
                />
                <text
                  x={mx}
                  y={my - 2}
                  textAnchor="middle"
                  fontSize="10"
                  fill="var(--ink-muted)"
                >
                  {r.label}
                </text>
              </g>
            );
          })}

          {/* Locations */}
          {spec.points.map((pt) => {
            const cx = (pt.x / 100) * W;
            const cy = (pt.y / 100) * H;
            const c = COLOR[pt.tone];
            return (
              <g key={pt.name} transform={`translate(${cx}, ${cy})`}>
                <circle
                  r={7}
                  fill={c}
                  stroke="var(--bg-paper)"
                  strokeWidth={2}
                />
                <text
                  x={0}
                  y={-12}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="700"
                  fill="var(--ink-primary)"
                >
                  {pt.name}
                </text>
                <text
                  x={0}
                  y={20}
                  textAnchor="middle"
                  fontSize="9.5"
                  fill={c}
                >
                  {pt.sub}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <p className="text-xs leading-relaxed text-ink-secondary">
        {spec.caption}
      </p>
    </section>
  );
}
