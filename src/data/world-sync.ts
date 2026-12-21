export interface WorldSyncItem {
  worldYear: string;
  region: string;
  headline: string;
  compare: string;
}

/**
 * 同期世界坐标：帮读者跳出单一朝代视角，一眼看清中华文明与世界史的同频与错位。
 * 优先按具体事件 ID 匹配，未单独命中的事件自动按朝代 ID 回退。
 */
export const WORLD_SYNC_BY_EVENT: Record<string, WorldSyncItem> = {
  "xia-shang-origin": {
    worldYear: "约公元前 2000—前 1600 年",
    region: "两河流域 · 古埃及",
    headline: "古巴比伦《汉谟拉比法典》颁布，古埃及进入中王国时期",
    compare: "四大古文明几乎同时跨入青铜与文字门槛，唯独中华甲骨文一脉相承演化为今天的汉字。",
  },
  "shang-zhou-jiagu": {
    worldYear: "约公元前 1200 年",
    region: "地中海东岸",
    headline: "特洛伊战争与“青铜时代大崩溃”（赫梯帝国覆灭）",
    compare: "地中海旧帝国纷纷崩解陷入黑暗时代时，中原正完成商周鼎革并确立宗法礼乐秩序。",
  },
  "hundred-schools": {
    worldYear: "公元前 5 世纪—前 3 世纪",
    region: "古希腊 · 古印度",
    headline: "苏格拉底、柏拉图、亚里士多德与释迦牟尼同处“轴心时代”",
    compare: "东西方思想源头奇迹般同时爆发：希腊追问自然与城邦逻辑，诸子百家专注人伦与大一统治理。",
  },
  "qin-unification": {
    worldYear: "公元前 221—前 218 年",
    region: "地中海 · 罗马共和国",
    headline: "第二次布匿战争爆发，汉尼拔率战象翻越阿尔卑斯山攻打罗马",
    compare: "秦始皇已实现书同文、车同轨的大一统郡县制，而西方罗马仍在与迦太基争夺地中海霸权。",
  },
  "han-wudi": {
    worldYear: "公元前 140—前 87 年",
    region: "地中海 · 罗马",
    headline: "罗马刚毁灭迦太基与科林斯，正从共和国滑向内战与帝国",
    compare: "欧亚大陆东西两端同时出现大帝国雏形——西汉与罗马通过张骞打通的丝绸之路遥相呼应。",
  },
  "zhangqian-silkroad": {
    worldYear: "公元前 138—前 119 年",
    region: "中亚 · 帕提亚（安息）帝国",
    headline: "希腊化大夏王国刚被大月氏取代，安息帝国控制伊朗高原",
    compare: "张骞带回的不只是西域情报，更是把东亚、中亚希腊化世界与罗马贸易网首次连成一线。",
  },
  "cailun-zhangheng": {
    worldYear: "公元 105—132 年",
    region: "罗马帝国（图拉真与哈德良时期）",
    headline: "罗马帝国疆域达到历史极盛，修筑哈德良长城与万神殿",
    compare: "罗马还在用昂贵的莎草纸与羊皮纸写字时，东汉已率先普及廉价植物纤维“蔡侯纸”。",
  },
  "yellow-turban": {
    worldYear: "公元 180—192 年",
    region: "罗马帝国",
    headline: "“五贤帝”时代终结，罗马爆发安东尼大瘟疫并陷入三世纪危机",
    compare: "巧合的是，欧亚东西两大帝国几乎在同一十年遭遇大瘟疫与气候转冷，双双步入分裂动荡。",
  },
  chibi: {
    worldYear: "公元 208 年",
    region: "罗马帝国",
    headline: "罗马皇帝塞维鲁远征不列颠，帝国军阀化倾向加剧",
    compare: "曹操与孙刘在长江决战定鼎三分之时，罗马帝国也正逐渐进入“谁手握边军谁当皇帝”的乱局。",
  },
  "yongjia-sixteen": {
    worldYear: "公元 4 世纪",
    region: "欧洲 · 罗马帝国",
    headline: "匈人西迁触发欧洲“民族大迁徙”，罗马帝国分裂为东西两半",
    compare: "欧亚大陆草原气候剧变同时冲击东西两端：西罗马最终彻底瓦解再未统一，而中国在南北朝融合后迎来了隋唐再造。",
  },
  "xuanwumen-zhenguan": {
    worldYear: "公元 626—649 年",
    region: "阿拉伯半岛 · 拜占庭",
    headline: "阿拉伯帝国迅速崛起，欧洲正处中世纪早期分裂状态",
    compare: "盛唐长安成为当时地球上人口最多、商业与文化最开放的百万级国际大都市。",
  },
  "anshi-rebellion": {
    worldYear: "公元 755 年",
    region: "西欧 · 阿拉伯阿拔斯王朝",
    headline: "阿拔斯王朝刚建都巴格达，西欧法兰克王国处于查理曼崛起前夜",
    compare: "此前四年怛罗斯之战让中国造纸术西传阿拉伯世界，而安史之乱让大唐从此由盛转衰。",
  },
  "wanganshi-reform": {
    worldYear: "公元 1069—1085 年",
    region: "西欧 · 诺曼征服英国",
    headline: "威廉一世刚刚征服英格兰（1066），欧洲正处于封建庄园与十字军前夜",
    compare: "北宋已在发行世界最早纸币“交子”、展开国家级财政金融改革，城市商业远超同期欧洲。",
  },
  "mongol-dadu": {
    worldYear: "公元 1271—1368 年",
    region: "欧亚大陆 · 意大利",
    headline: "马可·波罗沿陆海丝路来到元大都，欧洲正酝酿文艺复兴萌芽",
    compare: "蒙古帝国打通了“蒙古和平”欧亚大通道，火药、指南针与印刷术加速西传，改写了世界史进程。",
  },
  "zhenghe-voyages": {
    worldYear: "公元 1405—1433 年",
    region: "欧洲 · 大航海前夜",
    headline: "比哥伦布发现美洲（1492）早 87 年，比达·伽马绕过好望角早 92 年",
    compare: "郑和宝船队规模碾压同期欧洲，但因追求朝贡政治威望而非商业回报，国库一紧便主动撤回海洋。",
  },
  "longqing-silver": {
    worldYear: "公元 1567—1600 年",
    region: "美洲 · 菲律宾马尼拉 · 西班牙",
    headline: "西班牙在波托西银矿大肆开采，开启“马尼拉大帆船”跨太平洋贸易",
    compare: "晚明其实是第一波全球化的最大受益者之一——全世界近半数白银通过丝绸与瓷器贸易流进了中国。",
  },
  "jiashen-1644": {
    worldYear: "公元 1642—1648 年",
    region: "英国 · 欧洲大陆",
    headline: "英国爆发资产阶级内战（1649 处死查理一世），欧洲刚结束三十年战争",
    compare: "全球小冰河期同时引爆欧亚动荡：英国由此走向议会宪政，而中国完成了明清王朝更替。",
  },
  "macartney-1793": {
    worldYear: "公元 1793 年",
    region: "英国 · 法国 · 美国",
    headline: "英国瓦特蒸汽机已大规模商用，法国大革命处死路易十六，华盛顿连任美国总统",
    compare: "乾隆视工业革命样品为“奇技淫巧”拒绝通商，这次礼仪之争背后是农耕帝国与工业文明的历史性错位。",
  },
  "opium-war": {
    worldYear: "公元 1840 年",
    region: "英国 · 维多利亚时代",
    headline: "英国已基本完成第一次工业革命，火车铁路成网、蒸汽铁甲舰横行全球",
    compare: "鸦片战争本质上是中世纪冷兵器农耕动员体系，与近代工业资本主义海权国家的正面撞击。",
  },
  "taiping-jiawu": {
    worldYear: "公元 1868—1895 年",
    region: "日本 · 德意志",
    headline: "日本 1868 年启动明治维新全面西化，普鲁士统一德意志帝国",
    compare: "同为东亚国家，中日几乎同时起步近代化，甲午海战成了“只改器物”与“全盘改制”的残酷期中考。",
  },
  "xinhai-1911": {
    worldYear: "公元 1911—1914 年",
    region: "欧洲 · 全球",
    headline: "第二次工业革命高潮（飞机、汽车、无线电普及），第一次世界大战爆发前夜",
    compare: "中国一举终结延续两千多年的帝制建立亚洲首个共和国，正式卷入现代全球化浪潮。",
  },
  "sanjia-fenjin": {
    worldYear: "公元前 404—前 307 年",
    region: "古希腊 · 马其顿",
    headline: "伯罗奔尼撒战争结束，雅典衰落，亚历山大大帝随后东征建立横跨欧亚非帝国",
    compare: "三家分晋揭开战国兼并大幕，几乎同期希腊城邦也在血腥内战后被北方马其顿强权整合。",
  },
  dujiangyan: {
    worldYear: "公元前 256 年",
    region: "地中海 · 罗马共和国",
    headline: "第一次布匿战争激战正酣，罗马与迦太基在西西里海面反复拉锯",
    compare: "罗马正忙着打造海军争夺地中海制海权时，秦国已在蜀地用无坝引水工程建起了永不枯竭的战略粮仓。",
  },
  "mobei-fenglangjuxu": {
    worldYear: "公元前 119 年",
    region: "罗马共和国",
    headline: "罗马刚经历格拉古兄弟土地改革流血失败，正处于马略军制改革前夜",
    compare: "西汉骑兵已深入漠北两千里封狼居胥，把匈奴逐出河西与漠南，重塑了整个欧亚草原力量版图。",
  },
  "simaqian-shiji": {
    worldYear: "公元前 104—前 91 年",
    region: "地中海 · 罗马",
    headline: "罗马同盟者战争爆发，史学家波利比乌斯刚完成《通史》不久",
    compare: "东西方几乎在同一世纪诞生了通史巨著：《史记》以纪传体贯通三千年，开创了中国官修二十四史范式。",
  },
  "caopi-jiupin": {
    worldYear: "公元 220 年",
    region: "罗马帝国 · 波斯",
    headline: "罗马塞维鲁王朝动荡，波斯安息帝国即将被萨珊王朝取代（224年）",
    compare: "曹魏以九品中正制换取世家大族支持完成禅代，也为接下来三百年门阀政治埋下了制度种子。",
  },
  "zuti-liuyu-beifa": {
    worldYear: "公元 313—420 年",
    region: "罗马帝国",
    headline: "君士坦丁颁布《米兰敕令》（313），410年西哥特人攻陷罗马城",
    compare: "就在罗马城沦陷于蛮族的同一十年，寒门悍将刘裕正率北府兵连灭南燕、后秦，一度收复洛阳长安。",
  },
  "xiaowendi-reform": {
    worldYear: "公元 485—499 年",
    region: "西欧 · 拜占庭",
    headline: "西罗马刚刚灭亡（476年），法兰克王国克洛维受洗建立墨洛温王朝",
    compare: "西欧在日耳曼诸王国割据中碎片化时，北魏孝文帝主动迁都洛阳全面汉化，把多民族融合推向大一统轨道。",
  },
  "yangyan-liangshui": {
    worldYear: "公元 780 年",
    region: "西欧 · 法兰克王国",
    headline: "查理曼大帝正四处征战扩张版图，西欧仍处于实物地租的封建庄园时代",
    compare: "唐德宗推行两税法，首次把国家财政从“按人头征税”转向“按资产土地计税”，领先欧洲税制数百年。",
  },
  "qingli-xinzheng": {
    worldYear: "公元 1043—1045 年",
    region: "西欧 · 拜占庭",
    headline: "欧洲正值中世纪封建领主林立，东西教会大分裂（1054年）前夜",
    compare: "范仲淹在北宋以文官士大夫身份推动裁冗官、明黜陟，勾勒出“与士大夫共治天下”的宋代政治气象。",
  },
  "xiangyang-yashan": {
    worldYear: "公元 1267—1279 年",
    region: "意大利 · 欧洲",
    headline: "马可·波罗正启程东行，托马斯·阿奎那撰写《神学大全》",
    compare: "南宋以一隅之地硬扛横扫欧亚的蒙古铁骑四十余年，襄阳城破与崖山海战成为冷兵器时代最悲壮的终章。",
  },
  "wangyangming-qijiguang": {
    worldYear: "公元 1519—1565 年",
    region: "欧洲 · 大航海与宗教改革",
    headline: "1519年麦哲伦船队开启首次环球航行，马丁·路德刚点燃欧洲宗教改革",
    compare: "就在欧洲用新教打破教廷思想垄断的同年，王阳明以“致良知”撼动程朱理学，而戚继光在东南沿海正面迎击全球海盗浪潮。",
  },
  "second-opium-yuanmingyuan": {
    worldYear: "公元 1856—1860 年",
    region: "美国 · 欧洲 · 印度",
    headline: "达尔文出版《物种起源》（1859），美国南北战争爆发前夜，英国吞并印度",
    compare: "英法联军火烧圆明园彻底打碎了天朝上国的最后幻觉，清廷被迫设立总理衙门迈入近代外交。",
  },
  "jiawu-maguan": {
    worldYear: "公元 1894—1895 年",
    region: "日本 · 欧洲列强",
    headline: "欧洲进入帝国主义瓜分世界高潮，日本借明治维新跃升为东亚首个工业军事强国",
    compare: "甲午一战不仅击沉了北洋水师，更用二亿两白银赔款改写了东亚两千年的力量天平，彻底惊醒中国知识界。",
  },
};

export const WORLD_SYNC_BY_DYNASTY: Record<string, WorldSyncItem> = {
  "shang-zhou": {
    worldYear: "公元前 1600—前 221 年",
    region: "古埃及 · 古希腊 · 轴心文明",
    headline: "古希腊城邦兴起、波斯帝国扩张与人类“轴心时代”思想大爆发",
    compare: "当西方在城邦民主与海洋贸易中探索时，华夏通过礼乐与百家争鸣完成了大一统文化认同。",
  },
  "qin-han": {
    worldYear: "公元前 221—公元 184 年",
    region: "罗马共和国与罗马帝国",
    headline: "罗马从地中海霸主迈向全盛帝国，欧亚东西双雄遥望",
    compare: "秦汉建立的郡县文官帝国与丝绸之路，在规模与治理精细度上与同期罗马帝国并驾齐驱。",
  },
  "three-kingdoms": {
    worldYear: "公元 184—280 年",
    region: "罗马三世纪危机 · 波斯萨珊王朝",
    headline: "罗马帝国陷入军阀混战与瘟疫，波斯萨珊王朝崛起",
    compare: "欧亚两端同时经历气候转冷与帝国撕裂，但中华大一统观念在乱世中反而更加牢固。",
  },
  "jin-nanbei": {
    worldYear: "公元 265—589 年",
    region: "欧洲民族大迁徙 · 拜占庭",
    headline: "西罗马帝国灭亡（476），欧洲进入长达千年的封建割据中世纪",
    compare: "同样经历游牧民族大迁徙，西欧再未重新统一，而中国通过南北朝胡汉融合孕育出更强盛的隋唐。",
  },
  "sui-tang": {
    worldYear: "公元 581—907 年",
    region: "阿拉伯帝国 · 查理曼欧洲",
    headline: "阿拉伯帝国黄金时代与欧洲中世纪封建庄园并立",
    compare: "科举制、三省六部与万国来朝的开放气度，让大唐成为当时东亚文明圈的绝对灯塔。",
  },
  "song-yuan": {
    worldYear: "公元 960—1368 年",
    region: "十字军东征 · 蒙古欧亚通道",
    headline: "欧洲处于中世纪盛期与大学初创，蒙古西征首次贯通欧亚陆路",
    compare: "两宋市民商业与科技（活字印刷、指南针、交子）领先世界数百年，元朝则把多民族疆域推向空前尺度。",
  },
  ming: {
    worldYear: "公元 1368—1644 年",
    region: "欧洲文艺复兴 · 大航海时代",
    headline: "欧洲经历文艺复兴、地理大发现、宗教改革与科学革命萌芽",
    compare: "明朝通过白银贸易深度卷入全球化，却在海禁与财政僵化中与工业前夜的技术跃迁擦肩而过。",
  },
  qing: {
    worldYear: "公元 1644—1919 年",
    region: "英法启蒙运动 · 工业革命 · 明治维新",
    headline: "蒸汽机、电力、现代民族国家与全球殖民体系重塑世界格局",
    compare: "康乾盛世达到传统农耕帝国的绝对天花板，也因此错过了工业革命窗口，直到近代痛定思痛开启千年大变局。",
  },
};

export function getWorldSync(eventId: string, dynastyId: string): WorldSyncItem | undefined {
  return WORLD_SYNC_BY_EVENT[eventId] || WORLD_SYNC_BY_DYNASTY[dynastyId];
}
