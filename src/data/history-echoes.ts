export interface HistoryEchoCluster {
  id: string;
  theme: string;
  insight: string;
  eventIds: string[];
}

export const HISTORY_ECHO_CLUSTERS: HistoryEchoCluster[] = [
  {
    id: "echo-decentralize",
    theme: "地方放权与军阀反噬",
    insight:
      "每当中央财政与军事吃紧、把军政财权打包下放给地方强人救火时，火灭之后“分公司”往往会反过来架空“总公司”。",
    eventIds: [
      "yellow-turban",
      "anshi-rebellion",
      "five-dynasties",
      "taiping-jiawu",
    ],
  },
  {
    id: "echo-reform",
    theme: "帝国变法的成败密码",
    insight:
      "变法从来不只是算经济账，而是重新切蛋糕：有皇权绝对背书且顺应时代增量（商鞅、张居正）则成；激进折腾或得罪全部既得利益集团（王莽、王安石、戊戌）则败。",
    eventIds: [
      "shangyang-reform",
      "wangmang-xin",
      "qingli-xinzheng",
      "wanganshi-reform",
      "wanli-15",
      "wuxu-gengzi",
    ],
  },
  {
    id: "echo-short-unifier",
    theme: "短命大一统：替下一朝铺路",
    insight:
      "秦朝（15年）与隋朝（38年）惊人相似：都在数百年大分裂后强行完成超级基建与制度奠基（郡县制、大运河、科举制），透支民力速亡，却把百年红利留给了汉朝与唐朝。",
    eventIds: ["qin-unification", "sui-canal-keju", "mongol-dadu"],
  },
  {
    id: "echo-succession",
    theme: "皇位继承与宫廷夺嫡",
    insight:
      "嫡长子继承制虽减少内耗，但一旦出现雄才大略的次子/藩王（李世民、朱棣、雍正），继承规则就会在血火与权谋中被强行改写。",
    eventIds: [
      "xuanwumen-zhenguan",
      "jingnan",
      "duodi-ming",
      "nine-princes-junjichu",
    ],
  },
  {
    id: "echo-factions",
    theme: "党争、外戚与宦官内耗",
    insight:
      "当皇帝试图用“身边的家奴（宦官）”制衡“朝堂文官（清流/门阀）”时，往往演变成你死我活的党争，彻底耗尽帝国的自救窗口。",
    eventIds: [
      "donghan-danggu",
      "bawang-nandu",
      "niuli-ganlu",
      "daliyi-yansong",
      "jiashen-1644",
    ],
  },
  {
    id: "echo-open-close",
    theme: "开放互通 vs 主动闭锁",
    insight:
      "从张骞凿空、盛唐万国来朝、隆庆开关吸纳全球白银，到郑和停航与乾隆拒商，中原王朝对陆海贸易的态度直接决定了国运兴衰与近代代差。",
    eventIds: [
      "zhangqian-silkroad",
      "xuanzang-wencheng",
      "zhenghe-voyages",
      "longqing-silver",
      "macartney-1793",
    ],
  },
  {
    id: "echo-north-south",
    theme: "南北对峙与江南崛起",
    insight:
      "每次北方战乱都伴随衣冠南渡与江南开发；千余年间，中国政治中心在北方，而经济与财赋重心一步步南移至江南，催生了京杭大运河与南北两京。",
    eventIds: [
      "chibi",
      "yongjia-sixteen",
      "feishui",
      "jingkang-yuefei",
      "yongle-relocation",
    ],
  },
  {
    id: "echo-fiscal-collapse",
    theme: "财政透支与王朝终局",
    insight:
      "绝大多数大一统王朝并非亡于外敌一击，而是长期战争、土地兼并、气候灾荒与税制失灵共同把国库抽干，最终引发系统性崩盘。",
    eventIds: [
      "late-tang-huangchao",
      "wanli-three-wars",
      "jiashen-1644",
      "opium-war",
      "second-opium-yuanmingyuan",
      "jiawu-maguan",
    ],
  },
  {
    id: "echo-tax-selection",
    theme: "税制与选官：两千年帝国的底层算法",
    insight:
      "中国古代制度史的两条暗线：财政从“按人头算税”进化到“按田产白银算税”（两税法→一条鞭法→摊丁入亩）；选官从“门阀推荐”（九品中正）进化到“科举考试”。",
    eventIds: [
      "caopi-jiupin",
      "sui-canal-keju",
      "yangyan-liangshui",
      "wanli-15",
      "kangqian-shengshi",
    ],
  },
  {
    id: "echo-ethnic-fusion",
    theme: "草原与农耕：碰撞后的大融合",
    insight:
      "从胡服骑射、漠北之战、孝文帝汉化，到襄阳崖山与明清易代，长城南北两千年的拉锯最终把中华版图与民族格局越融越大。",
    eventIds: [
      "sanjia-fenjin",
      "mobei-fenglangjuxu",
      "xiaowendi-reform",
      "xiangyang-yashan",
      "qing-ruguan-sanfan",
    ],
  },
];

export function getEchoClustersForEvent(eventId: string): HistoryEchoCluster[] {
  return HISTORY_ECHO_CLUSTERS.filter((c) => c.eventIds.includes(eventId));
}
