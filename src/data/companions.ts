import { CompanionPack } from "./types";

export const COMPANION_PACKS: CompanionPack[] = [
  {
    id: "pack-two-capitals",
    workTitle: "《两京十五日》",
    subtitle: "马伯庸小说 / 影视改编 · 3 分钟无剧透前置补课包",
    mediaType: "历史悬疑小说 / 剧集",
    eraCoordinate: "公元 1425 年 · 明洪熙元年（永乐盛世刚落幕，宣德盛世未启）",
    hookQuestion:
      "为什么明朝同时有北京和南京？皇帝驾崩时，太子为什么偏偏在两千里外的南京，还要一路躲着亲叔叔逃命？",
    prequelIds: [
      "ming-founding",
      "jingnan",
      "yongle-relocation",
      "duodi-ming",
      "hongxi-sudden",
    ],
    storyEventId: "fifteen-days",
    spoilerIds: ["gaoxu-rebellion", "tumubao"],
    graphId: "graph-ming",
    characters: [
      {
        name: "朱瞻基（太子）",
        identity: "27 岁大明皇太子，后来的明宣宗",
        relation: "朱棣最宠爱的“好圣孙”，朱高炽长子",
        tag: "主角 · 生死竞速",
      },
      {
        name: "朱高炽（明仁宗）",
        identity: "刚登基 10 个月就骤崩的皇帝",
        relation: "朱瞻基之父，忍辱负重当了 20 年太子",
        tag: "导火索 · 突然驾崩",
      },
      {
        name: "朱高煦（汉王）",
        identity: "手握精兵的山东藩王",
        relation: "朱瞻基亲二叔，一心想复制靖难夺位",
        tag: "头号反派 · 半路截杀",
      },
      {
        name: "朱棣（永乐帝）",
        identity: "已故太宗皇帝（故事前一年病逝）",
        relation: "靖难夺位者、迁都北京者，所有暗流的制造者",
        tag: "前置背景核心",
      },
    ],
    glossary: [
      {
        term: "南北两京制",
        plain: "朱棣把首都搬到北京后，南京仍保留完整皇宫和六部班子叫“留都”，所以大明同时有两个首都。",
      },
      {
        term: "漕运与水闸",
        plain: "京杭大运河是大明的输血大动脉，每年把江南粮食运到北京；运河水位落差大，必须靠层层水闸放水通船，谁控水闸谁就掐住咽喉。",
      },
      {
        term: "靖难遗民",
        plain: "当年建文帝被朱棣推翻后，忠于建文帝的旧臣与家属遭清洗，大量潜伏在南京与江南民间，对永乐一脉怀恨在心。",
      },
      {
        term: "监国",
        plain: "皇帝外出打仗或不在首都时，由皇太子代理国政。朱高炽监国二十年，积累了极深厚的文官人脉。",
      },
    ],
  },
  {
    id: "pack-three-kingdoms",
    workTitle: "《三国》全脉络",
    subtitle: "94 版 / 新三国 / 演义入门 · 因果串联与防记混伴读包",
    mediaType: "古典名著 / 经典剧集",
    eraCoordinate: "公元 184—280 年 · 东汉末年群雄割据至西晋统一",
    hookQuestion:
      "大汉怎么一夜之间就散架了？官渡、赤壁、夷陵三大战役是怎么环环相扣的？哪些名场面其实是演义编的？",
    prequelIds: ["yellow-turban", "dong-zhuo", "guandu", "sangu-maolu"],
    storyEventId: "chibi",
    spoilerIds: ["jingzhou-fall", "yiling", "wuzhangyuan"],
    graphId: "graph-three-kingdoms",
    characters: [
      {
        name: "曹操（曹魏奠基）",
        identity: "挟天子以令诸侯的北方霸主",
        relation: "官渡灭袁绍统一北方，赤壁受挫无缘一统",
        tag: "曹魏 · 实力最强",
      },
      {
        name: "刘备 & 诸葛亮",
        identity: "草根逆袭的创业搭档",
        relation: "隆中对定三分战略，赤壁后占荆益，夷陵后转衰",
        tag: "蜀汉 · 悲情逆袭",
      },
      {
        name: "孙权 & 周瑜 / 陆逊",
        identity: "三代经营江东的守成与巧胜派",
        relation: "赤壁联刘抗曹，后背刺夺荆州，夷陵火烧连营",
        tag: "东吴 · 关键平衡手",
      },
      {
        name: "司马懿（终局赢家）",
        identity: "曹魏重臣、西晋奠基人",
        relation: "五丈原熬死诸葛亮，高平陵之变接管曹魏大权",
        tag: "终局 · 熬走所有人",
      },
    ],
    glossary: [
      {
        term: "州牧 vs 刺史",
        plain: "刺史原本只是中央派的“巡视员”，没兵没钱；黄巾起义后改设州牧，直接给兵权财权，瞬间养出一批军阀。",
      },
      {
        term: "挟天子以令诸侯",
        plain: "汉献帝虽没实权，但手握正统“公章”。曹操把他接到许昌，干啥都能盖大汉红章，对手瞬间变成叛逆。",
      },
      {
        term: "正史《三国志》vs《三国演义》",
        plain: "《三国志》是西晋陈寿写的官修正史；《三国演义》是明初罗贯中写的历史小说，讲究“七分实三分虚”。",
      },
      {
        term: "荆州为何必争",
        plain: "荆州地处长江中游正中心，往北直插曹操腹地，往东顺江直逼孙权老家，往西守住刘备入川大门。",
      },
    ],
  },
  {
    id: "pack-tang-song",
    workTitle: "《盛唐与两宋》",
    subtitle: "《长安的荔枝》《长安三万里》《清平乐》时代坐标伴读",
    mediaType: "盛唐到两宋大脉络",
    eraCoordinate: "公元 581—1279 年 · 运河科举开启盛唐，安史转折通向大宋",
    hookQuestion:
      "为什么安史之乱和东汉末年惊人相似？赵匡胤为什么宁愿“重文轻武”也要收走武将兵权？",
    prequelIds: ["bawang-nandu", "feishui", "sui-canal-keju"],
    storyEventId: "xuanwumen-zhenguan",
    spoilerIds: ["anshi-rebellion", "chenqiao-song", "jingkang-yuefei"],
    graphId: "graph-sui-tang",
    characters: [
      {
        name: "李世民 & 魏徵",
        identity: "玄武门夺位的明君与敢当面怼皇帝的谏臣",
        relation: "曾为政敌却成就千古君臣佳话",
        tag: "盛唐起点",
      },
      {
        name: "唐玄宗 & 安禄山",
        identity: "开元明君晚年倦政 vs 手握三镇兵权的胡将",
        relation: "君臣蜜月瞬间翻脸，八年战火打残大唐",
        tag: "盛衰转折",
      },
      {
        name: "赵匡胤（宋太祖）",
        identity: "黄袍加身建北宋，杯酒释兵权",
        relation: "用制度终结两百年武将兵变，却留下重文轻武",
        tag: "大宋定调",
      },
      {
        name: "岳飞 & 赵构",
        identity: "立志收复中原的战神 vs 宁愿偏安的皇帝",
        relation: "迎回二圣的口号触碰皇位底线，酿成风波亭悲剧",
        tag: "南宋悲歌",
      },
    ],
    glossary: [
      {
        term: "节度使",
        plain: "唐朝边疆军政财一把抓的大军区司令，相当于升级版的东汉“州牧”，最终演变成安史之乱和藩镇割据。",
      },
      {
        term: "杯酒释兵权",
        plain: "宋太祖请开国功臣喝酒，温和劝他们交出兵权回家养老，和平终结了唐末五代两百年武将造反循环。",
      },
    ],
  },
  {
    id: "pack-early-china",
    workTitle: "《史记 · 秦汉风云》",
    subtitle: "《大秦帝国》《汉武大帝》与信史起点 5 步速通",
    mediaType: "原典史书 / 秦汉大脉络",
    eraCoordinate: "公元前 1300—前 87 年 · 甲骨文信史 → 商鞅变法 → 秦汉大一统",
    hookQuestion:
      "中国有文字记载的历史从哪开始？秦国为什么能灭六国？刘邦一个草根亭长凭什么熬死战神项羽？",
    prequelIds: ["shang-zhou-jiagu", "shangyang-reform"],
    storyEventId: "qin-unification",
    spoilerIds: ["chu-han", "han-wudi"],
    graphId: "graph-qin-han",
    characters: [
      {
        name: "周公旦",
        identity: "西周制度总设计师",
        relation: "辅佐周武王灭商，创立分封礼乐制",
        tag: "礼乐奠基",
      },
      {
        name: "商鞅 & 秦始皇",
        identity: "变法铁腕改革者 & 首个大一统皇帝",
        relation: "隔代接力：商鞅造战争机器，秦始皇扫平六国",
        tag: "大一统",
      },
      {
        name: "刘邦 & 项羽",
        identity: "草根政治家 vs 贵族无双战神",
        relation: "先联手灭秦，再楚汉四年死磕，刘邦赢在会用人",
        tag: "楚汉双雄",
      },
      {
        name: "汉武帝 & 霍去病",
        identity: "雄才大略的皇帝 & 少年封狼居胥的骑兵天才",
        relation: "彻底扭转汉匈攻守，打通丝绸之路",
        tag: "强汉气象",
      },
    ],
    glossary: [
      {
        term: "分封制 vs 郡县制",
        plain: "分封制是把地分给亲戚世袭（容易尾大不掉）；郡县制是官员全由皇帝直接任免（中央集权雏形）。",
      },
      {
        term: "推恩令",
        plain: "汉武帝不硬抢诸侯封地，而是允许诸侯把地分给所有儿子，封地越分越小，和平解决割据隐患。",
      },
    ],
  },
  {
    id: "pack-1566",
    workTitle: "《大明王朝 1566》",
    subtitle: "国产剧天花板 · 嘉靖改稻为桑、严党与清流博弈前置补课",
    mediaType: "神级历史剧",
    eraCoordinate: "公元 1561—1566 年 · 明嘉靖四十至四十五年",
    hookQuestion:
      "为什么一个二十年不上朝炼丹的嘉靖皇帝，能把严嵩、徐阶和满朝文武玩弄于股掌？“改稻为桑”背后到底是谁在抢老百姓的田？",
    prequelIds: ["ming-founding", "tumubao"],
    storyEventId: "wanli-15",
    spoilerIds: ["jiashen-1644"],
    graphId: "graph-ming-jiajing",
    characters: [
      {
        name: "嘉靖皇帝",
        identity: "二十年居西苑炼丹修道的明世宗",
        relation: "严党与清流的终极棋手，用严嵩当财政白手套",
        tag: "幕后棋手",
      },
      {
        name: "严嵩 & 严世蕃",
        identity: "执掌内阁二十年的青词宰相父子",
        relation: "替嘉靖搞钱背锅，同时借机疯狂敛财",
        tag: "严党核心",
      },
      {
        name: "胡宗宪",
        identity: "浙直总督，夹缝里的抗倭实干派",
        relation: "名义严党却力保戚继光、苦护江南百姓",
        tag: "夹缝做事派",
      },
      {
        name: "海瑞 & 裕王（隆庆）",
        identity: "抬棺上疏的天下第一清官 & 未来继承人",
        relation: "直击嘉靖体制病根，倒严之后开启隆庆与万历新局",
        tag: "破局清流",
      },
    ],
    glossary: [
      {
        term: "改稻为桑",
        plain: "朝廷国库空虚想靠丝绸出口赚洋银，逼浙江农民把稻田改种桑树，却沦为官商勾结低价兼并民田的灾难。",
      },
      {
        term: "内阁票拟 vs 司礼监批红",
        plain: "明朝废宰相后，文官内阁写处理意见（票拟），太监司礼监替皇帝盖红章（批红），两权制衡都听皇帝的。",
      },
    ],
  },
  {
    id: "pack-lychee",
    workTitle: "《长安的荔枝》",
    subtitle: "马伯庸爆款中篇 / 剧集 · 天宝末年盛唐危机前置坐标",
    mediaType: "历史职场小说 / 剧集",
    eraCoordinate: "公元 752—755 年 · 唐玄宗天宝末年（安史之乱前夕）",
    hookQuestion:
      "一颗岭南鲜荔枝运到长安，为什么能把九品小吏李善德逼到绝境，甚至折射出整个大唐帝国的崩盘前兆？",
    prequelIds: ["sui-canal-keju", "xuanwumen-zhenguan"],
    storyEventId: "anshi-rebellion",
    spoilerIds: ["five-dynasties"],
    graphId: "graph-sui-tang",
    characters: [
      {
        name: "李善德",
        identity: "九品小吏“荔枝使”（小说虚构）",
        relation: "被迫接下不可能完成的皇家物流 KPI",
        tag: "主角 · 古代打工人",
      },
      {
        name: "杨国忠",
        identity: "权倾朝野的右相、杨贵妃堂兄",
        relation: "一手把持天宝后期朝政，也是安禄山起兵的借口",
        tag: "顶层权臣",
      },
      {
        name: "唐玄宗 & 杨贵妃",
        identity: "开元盛世缔造者晚年倦政享乐",
        relation: "一句话想吃鲜荔枝，下面跑死无数驿卒",
        tag: "盛极而衰",
      },
      {
        name: "安禄山",
        identity: "手握三镇精兵的边疆节度使",
        relation: "荔枝送到长安一年后，范阳起兵震碎盛唐",
        tag: "倒计时雷管",
      },
    ],
    glossary: [
      {
        term: "唐代驿站与脚力",
        plain: "原本用于传递军情的国家高速网络，天宝末年被滥用来运送皇家生鲜，直接榨干了沿途州县财政。",
      },
      {
        term: "天宝末年",
        plain: "盛唐最华丽也最危险的三年，表面万国来朝，底层早已民怨沸腾，紧接着就是公元 755 年安史之乱。",
      },
    ],
  },
  {
    id: "pack-yongzheng",
    workTitle: "《雍正王朝 / 甄嬛传》",
    subtitle: "九子夺嫡、摊丁入亩与康乾盛世权力交接伴读包",
    mediaType: "经典清宫权谋剧",
    eraCoordinate: "公元 1708—1735 年 · 康熙晚年至雍正十三年",
    hookQuestion:
      "康熙晚年九位皇子为什么斗得你死我活？四阿哥胤禛（雍正）登基后为什么非要得罪全天下读书人和功臣年羹尧？",
    prequelIds: ["jiashen-1644"],
    storyEventId: "kangqian-shengshi",
    spoilerIds: ["opium-war"],
    graphId: "graph-qing",
    characters: [
      {
        name: "康熙",
        identity: "晚年面临国库亏空与太子两废的千古一帝",
        relation: "九子夺嫡的裁判，晚年仁慈宽纵埋下吏治顽疾",
        tag: "晚年困局",
      },
      {
        name: "雍正（四阿哥）",
        identity: "铁腕工作狂皇帝，在位仅13年",
        relation: "斗赢八爷党继位，推行摊丁入亩与火耗归公",
        tag: "铁腕改革",
      },
      {
        name: "年羹尧",
        identity: "抚远大将军、雍正亲家与平青海功臣",
        relation: "从最亲密战友到居功骄横被罗列92罪赐死",
        tag: "功高震主",
      },
      {
        name: "乾隆（弘历）",
        identity: "秘密立储继位的十全老人",
        relation: "接过雍正攒下的六千万两白银，开启盛世顶点",
        tag: "红利继承者",
      },
    ],
    glossary: [
      {
        term: "九子夺嫡",
        plain: "康熙两废太子胤礽后，大阿哥、四阿哥、八阿哥、十四阿哥等九位皇子结党争位长达十余年。",
      },
      {
        term: "火耗归公与养廉银",
        plain: "雍正把地方官私吞的碎银融铸损耗税（火耗）收归国有，再统一发高薪（养廉银）堵死灰色腐败。",
      },
    ],
  },
  {
    id: "pack-chongzhen",
    workTitle: "《1644 · 明末风云》",
    subtitle: "《碧血剑》《鹿鼎记》与《明朝那些事儿》大结局前置",
    mediaType: "明清易代史诗",
    eraCoordinate: "公元 1627—1645 年 · 崇祯十七年与山海关剧变",
    hookQuestion:
      "崇祯皇帝穿补丁衣服天天熬夜批奏折，为什么还是亡了国？两个月内紫禁城为什么连换三个朝代的主人？",
    prequelIds: ["ming-founding", "tumubao", "wanli-15"],
    storyEventId: "jiashen-1644",
    spoilerIds: ["kangqian-shengshi"],
    graphId: "graph-ming-late",
    characters: [
      {
        name: "崇祯皇帝",
        identity: "17岁接烂摊子的末代皇帝",
        relation: "勤政却多疑急躁，错杀袁崇焕，煤山自缢",
        tag: "悲剧末帝",
      },
      {
        name: "袁崇焕",
        identity: "宁远大捷挡住后金的辽东督师",
        relation: "遭皇太极反间计与崇祯多疑凌迟处死",
        tag: "自毁长城",
      },
      {
        name: "李自成",
        identity: "陕西驿卒出身的闯王",
        relation: "攻破北京终结大明，却因进京拷饷42天速败",
        tag: "大顺闯王",
      },
      {
        name: "吴三桂 & 多尔衮",
        identity: "山海关总兵 & 满清摄政王",
        relation: "山海关开城引清军入关，改写中国三百年国运",
        tag: "易代转折",
      },
    ],
    glossary: [
      {
        term: "明末小冰河期",
        plain: "17世纪前半叶全球极端寒冷干旱，北方连年绝收闹饥荒与鼠疫，直接催生席卷全国的农民起义。",
      },
      {
        term: "三饷加派",
        plain: "辽饷、剿饷、练饷——朝廷向本就饿肚子的北方农民反复加税打仗，把百姓彻底逼成流民。",
      },
    ],
  },
  {
    id: "pack-daqin",
    workTitle: "《大秦帝国》",
    subtitle: "从商鞅变法、长平血战到横扫六合的崛起脉络",
    mediaType: "经典历史长篇 / 剧集",
    eraCoordinate: "公元前 356—前 221 年 · 战国中后期至大秦一统",
    hookQuestion:
      "偏居西北的弱秦，为什么能在一百三十年里彻底碾压富庶的齐楚魏赵，把分封制改写成大一统郡县帝国？",
    prequelIds: ["zhou-ritual", "spring-autumn-hegemons", "hundred-schools"],
    storyEventId: "shangyang-reform",
    spoilerIds: ["changping-war", "qin-unification", "chu-han"],
    graphId: "graph-shang-zhou",
    characters: [
      {
        name: "商鞅",
        identity: "法家铁腕改革家，秦孝公左庶长",
        relation: "废井田、立军功爵、推行县制，亲手给秦国装上战争发动机",
        tag: "制度奠基",
      },
      {
        name: "秦始皇",
        identity: "中国首位大一统皇帝",
        relation: "承六世余烈灭六国，推行书同文、车同轨、郡县制",
        tag: "千古一帝",
      },
      {
        name: "韩非子 / 李斯",
        identity: "法家集大成者与大秦丞相（同门师兄弟）",
        relation: "一个写下法术势理论，一个把它落地为帝国法度",
        tag: "法家双璧",
      },
      {
        name: "王翦",
        identity: "灭赵、灭燕、灭楚的秦国统帅",
        relation: "带走秦国全部六十万大军前故意索要良田美宅，消除始皇猜忌",
        tag: "善终名将",
      },
    ],
    glossary: [
      {
        term: "军功爵制",
        plain: "不管出身贵贱，战场上斩获敌人首级就能升官分地，彻底激活秦国底层士兵战斗力。",
      },
      {
        term: "郡县制",
        plain: "皇帝直接任命地方官且不能世袭，终结了西周以来诸侯割据的根源。",
      },
      {
        term: "合纵连横",
        plain: "六国联合抗秦叫“合纵”，秦国拉拢远国瓦解联盟叫“连横”。",
      },
    ],
  },
  {
    id: "pack-langyabang",
    workTitle: "《琅琊榜》原型 · 南朝梁",
    subtitle: "魏晋风度、门阀世家与南朝金陵朝局伴读包",
    mediaType: "架空权谋神剧（南朝梁原型）",
    eraCoordinate: "公元 317—557 年 · 东晋南朝（大梁建康城）",
    hookQuestion:
      "《琅琊榜》里的金陵城、门阀世家、北境大渝和萧景琰夺嫡，在真实历史里为什么一眼就能看出是“南朝梁”？",
    prequelIds: ["bawang-nandu", "yongjia-sixteen", "menfa-jiangnan"],
    storyEventId: "houjing-fubing",
    spoilerIds: ["sui-canal-keju"],
    graphId: "graph-jin-nanbei",
    characters: [
      {
        name: "萧衍（梁武帝）",
        identity: "南朝梁开国皇帝，在位 48 年的“菩萨皇帝”",
        relation: "剧里多疑老梁帝的历史原型，晚年三次舍身佛寺却被侯景饿死台城",
        tag: "梁帝原型",
      },
      {
        name: "王导 / 谢安",
        identity: "东晋顶级门阀“王与马”“乌衣巷谢家”代表",
        relation: "奠定南朝数百年“世家大族与皇权共治”的政治潜规则",
        tag: "门阀天花板",
      },
      {
        name: "嵇康 / 陶渊明",
        identity: "竹林七贤与田园诗祖，魏晋风度精神图腾",
        relation: "剧中文士风骨、赤子之心与归隐情怀的文化源头",
        tag: "魏晋风度",
      },
      {
        name: "陈霸先",
        identity: "平定侯景之乱、建立南朝陈的最后名将",
        relation: "在江南门阀毁灭后的废墟上守住南朝最后火种",
        tag: "乱世收官",
      },
    ],
    glossary: [
      {
        term: "九品中正制与门阀",
        plain: "按出身门第评定官品，造就了“上品无寒门，下品无势族”的顶级世家格局。",
      },
      {
        term: "建康（金陵）",
        plain: "东晋及宋齐梁陈南朝都城（今南京），六朝烟水与权谋风雅的中心。",
      },
    ],
  },
  {
    id: "pack-changan12",
    workTitle: "《长安十二时辰》",
    subtitle: "天宝三载上元节 · 盛唐百八坊与右相暗战伴读包",
    mediaType: "古装悬疑神剧 / 马伯庸小说",
    eraCoordinate: "公元 744 年 · 唐玄宗天宝三载上元节",
    hookQuestion:
      "距离安史之乱只剩十一年，为什么表面歌舞升平的长安城里，靖安司、右相林九郎、太子与西域狼卫已经暗流汹涌？",
    prequelIds: ["xuanwumen-zhenguan", "xuanzang-wencheng", "wuzhou-empress"],
    storyEventId: "kaiyuan-prosperity",
    spoilerIds: ["anshi-rebellion", "niuli-ganlu"],
    graphId: "graph-sui-tang",
    characters: [
      {
        name: "唐玄宗李隆基",
        identity: "缔造开元盛世却在天宝年间沉溺享乐的“圣人”",
        relation: "剧里逐渐放权给右相、猜忌太子的晚年帝王",
        tag: "盛极转折",
      },
      {
        name: "李林甫（林九郎原型）",
        identity: "“口蜜腹剑”的十九年权相",
        relation: "为防文臣入相，建议玄宗重用胡人节度使，间接养大安禄山",
        tag: "右相原型",
      },
      {
        name: "李泌（李必原型）",
        identity: "神童出身、侍奉四朝皇帝的道系谋臣",
        relation: "正史里真的辅佐太子在安史之乱中于灵武力挽狂澜",
        tag: "靖安司原型",
      },
      {
        name: "高力士",
        identity: "忠心侍奉玄宗一生的大内总管",
        relation: "剧中郭利仕原型，是玄宗晚年最信任的传话人",
        tag: "大内总管",
      },
    ],
    glossary: [
      {
        term: "长安一百零八坊与宵禁",
        plain: "唐代长安实行严格的里坊封闭管理，日落击鼓关坊门，只有上元灯节才破例取消宵禁三天。",
      },
      {
        term: "胡汉节度使",
        plain: "李林甫排挤汉将、提拔安禄山等胡人将领执掌重兵，埋下十一年后安史之乱的雷管。",
      },
    ],
  },
  {
    id: "pack-qingpingle",
    workTitle: "《清平乐 / 梦华录》· 风雅大宋",
    subtitle: "宋仁宗盛治、庆历新政与市民商业黄金时代",
    mediaType: "宋代历史剧 / 文化伴读",
    eraCoordinate: "公元 1022—1085 年 · 北宋仁宗至神宗朝",
    hookQuestion:
      "为什么说宋仁宗一朝聚集了半部《唐宋八大家》？范仲淹、欧阳修、包拯、苏轼、王安石怎么全挤在同一个朝堂里吵架？",
    prequelIds: ["chenqiao-song", "chanyuan-treaty"],
    storyEventId: "wanganshi-reform",
    spoilerIds: ["jingkang-yuefei", "song-commerce-yuan"],
    graphId: "graph-song-yuan",
    characters: [
      {
        name: "范仲淹",
        identity: "庆历新政发起人，《岳阳楼记》作者",
        relation: "提出“先天下之忧而忧”，拉开北宋改革序幕",
        tag: "士大夫典范",
      },
      {
        name: "欧阳修 / 苏轼",
        identity: "北宋文坛两代领袖，亦师亦友",
        relation: "欧阳修一眼相中青年苏轼，开启宋代诗文书画黄金期",
        tag: "文坛双绝",
      },
      {
        name: "包拯",
        identity: "铁面无私的开封府尹与枢密副使",
        relation: "正史里也是敢当面把唾沫星子喷到宋仁宗脸上的硬骨头御史",
        tag: "硬核谏臣",
      },
      {
        name: "王安石 / 司马光",
        identity: "变法激进派与守成稳健派两大领袖",
        relation: "私交甚好却因救国路径不同反目，引发北宋四十年新旧党争",
        tag: "路线对决",
      },
    ],
    glossary: [
      {
        term: "皇帝与士大夫共治天下",
        plain: "宋代确立“不杀士大夫及上书言事人”祖训，造就中国古代最宽松的言论与文化环境。",
      },
      {
        term: "瓦舍勾栏与夜市",
        plain: "宋代打破唐代宵禁与坊市分离，东京汴梁彻夜灯火通明，茶坊、戏楼、外卖全面兴起。",
      },
    ],
  },
  {
    id: "pack-kangxi",
    workTitle: "《康熙王朝》",
    subtitle: "少年智擒鳌拜、平三藩、收台湾与驱准保藏",
    mediaType: "经典历史长剧 / 二月河小说",
    eraCoordinate: "公元 1661—1722 年 · 康熙六十一年",
    hookQuestion:
      "八岁登基、十六岁擒鳌拜、二十岁顶住满朝反对坚持撤三藩——少年康熙是怎么把摇摇欲坠的清初政权打造成超级大帝国的？",
    prequelIds: ["jiashen-1644"],
    storyEventId: "qing-ruguan-sanfan",
    spoilerIds: ["nine-princes-junjichu", "kangqian-shengshi", "macartney-1793"],
    graphId: "graph-qing",
    characters: [
      {
        name: "康熙",
        identity: "在位 61 年的清圣祖，中国在位最长皇帝",
        relation: "擒鳌拜、平三藩、收台湾、三征噶尔丹，奠定现代中国版图骨架",
        tag: "千古一帝",
      },
      {
        name: "孝庄太后",
        identity: "辅佐顺治、康熙两代幼主的定海神针",
        relation: "关键时刻托底皇权，教会少年康熙政治隐忍与平衡",
        tag: "幕后导师",
      },
      {
        name: "鳌拜",
        identity: "“满洲第一勇士”、康熙初年专权辅政大臣",
        relation: "仗着军功目无幼主，被康熙用布库少年一举擒获",
        tag: "头号权臣",
      },
      {
        name: "施琅",
        identity: "熟知台海风向的福建水师提督",
        relation: "澎湖海战一举击溃郑氏水师，力主留台设府",
        tag: "平台名将",
      },
    ],
    glossary: [
      {
        term: "三藩之乱",
        plain: "吴三桂、尚可喜、耿精忠三位汉人降王坐拥西南半壁，康熙坚持撤藩引发八年苦战并最终大胜。",
      },
      {
        term: "雅克萨与《尼布楚条约》",
        plain: "清军击败沙俄侵略者后签订的中国首个平等近代边界条约，稳固了东北边疆。",
      },
    ],
  },
  {
    id: "pack-juexing",
    workTitle: "《觉醒年代》",
    subtitle: "从晚清危局、辛亥共和到新文化破晓的前置课",
    mediaType: "近代史口碑神剧",
    eraCoordinate: "公元 1895—1919 年 · 晚清末年至五四前夜",
    hookQuestion:
      "为什么辛亥革命明明已经推翻皇帝了，《觉醒年代》开场时陈独秀、李大钊、鲁迅却依然觉得中国危在旦夕？",
    prequelIds: ["opium-war", "yangwu-movement", "taiping-jiawu", "wuxu-gengzi"],
    storyEventId: "beiyang-mayfourth",
    spoilerIds: [],
    graphId: "graph-qing-late",
    characters: [
      {
        name: "孙中山",
        identity: "民主革命先驱、中华民国临时大总统",
        relation: "推翻两千年帝制，却面临北洋军阀窃国与护法困局",
        tag: "共和奠基",
      },
      {
        name: "袁世凯",
        identity: "掌握北洋新军的民国大总统",
        relation: "逼清帝退位后又妄图洪宪称帝，83 天众叛亲离",
        tag: "北洋枭雄",
      },
      {
        name: "梁启超 / 严复",
        identity: "戊戌维新健将与《天演论》译者",
        relation: "用“物竞天择”和《少年中国说》启蒙了整整一代青年",
        tag: "思想先声",
      },
      {
        name: "谭嗣同 / 秋瑾",
        identity: "以身殉道的维新与革命烈士",
        relation: "用鲜血证明改良与旧体制已无退路，直接震撼后来觉醒者",
        tag: "先驱风骨",
      },
    ],
    glossary: [
      {
        term: "从器物→制度→思想三层觉醒",
        plain: "洋务运动学枪炮（器物）→ 戊戌与辛亥改政体（制度）→ 新文化运动唤醒国民灵魂（思想）。",
      },
      {
        term: "巴黎和会与五四运动",
        plain: "一战战胜国中国却在和会上被列强转卖山东权益，彻底点燃青年与全民救亡怒火。",
      },
    ],
  },
  {
    id: "pack-chixie-rusong",
    workTitle: "《持械入宋》",
    subtitle: "宣和四年（1122）北宋末年穿越剧 · 靖康前夜硬核宋史前置课",
    mediaType: "爆款穿越短剧 / 网文",
    eraCoordinate: "公元 1122 年 · 北宋宣和四年（距靖康之变仅剩 5 年）",
    hookQuestion:
      "五名现代军警携带现代武器空降宣和四年的西北边陲，为什么北宋明明富甲天下、坐拥百万禁军，却在短短五年后被数万金兵打穿汴京、酿成靖康之耻？",
    prequelIds: ["chenqiao-song", "chanyuan-treaty", "wanganshi-reform"],
    storyEventId: "jingkang-yuefei",
    spoilerIds: ["song-commerce-yuan", "wen-tianxiang-zhengqi"],
    graphId: "graph-song-yuan",
    characters: [
      {
        name: "宋徽宗赵佶",
        identity: "宣和年间的北宋皇帝，书画奇才与“花石纲”缔造者",
        relation: "宠信蔡京、童贯等“六贼”，拍板“海上之盟”联金灭辽，亲手把北宋推向深渊",
        tag: "宣和帝王",
      },
      {
        name: "岳飞",
        identity: "公元 1122 年刚刚二十岁、初投真定府“敢战士”的青年将领",
        relation: "剧中现代小队重点结交的潜力股，正史里数年后撑起南宋半壁江山的战神",
        tag: "青年战神",
      },
      {
        name: "韩世忠",
        identity: "当时刚随童贯平定方腊起义、崭露头角的西北悍将",
        relation: "与岳飞同属南宋“中兴四将”，黄天荡一战困住金兀术四十八天",
        tag: "中兴悍将",
      },
      {
        name: "宋高宗 & 秦桧",
        identity: "彼时仍是康王的赵构与力主抗金的年轻御史秦桧",
        relation: "剧终真实历史里主导南宋偏安与绍兴和议的终极掌权组合",
        tag: "南渡枢纽",
      },
    ],
    glossary: [
      {
        term: "《宋刑统》禁兵器令与保甲法",
        plain: "宋朝严禁民间私藏甲胄、强弩等“禁兵器”，但西北与河北边境因战事频仍，借王安石保甲法与乡兵弓箭社存在一定练兵弹性，这正是剧中“持械”与“清河弩”落地的制度缝隙。",
      },
      {
        term: "海上之盟（1120—1122）",
        plain: "宋徽宗与新兴金朝约定南北夹击辽国以收回燕云十六州；结果公元 1122 年宋军攻打残辽惨败，彻底暴露北宋军事虚弱，直接诱发金军三年后南下灭宋。",
      },
      {
        term: "更戍法与“兵不知将、将不知兵”",
        plain: "宋初为防武将兵变，频繁轮换禁军驻地与统帅，加上“冗兵”充数，导致纸面百万大军到了宣和年间战力空心化。",
      },
      {
        term: "花石纲与方腊起义",
        plain: "宋徽宗大兴土木修艮岳，在江南强征奇花异石运往开封，1120 年激起方腊大起义，虽在 1121 年镇压，但已将北宋东南财赋与精锐禁军消耗大半。",
      },
    ],
  },
];
