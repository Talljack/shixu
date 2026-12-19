"use client";

import React, { useMemo } from "react";
import { EVENTS } from "@/data/events";
import { CHARACTER_GRAPHS } from "@/data/graphs";

export interface EntityLinkTarget {
  type: "person" | "event";
  id: string;
  graphId?: string;
  label: string;
}

// Build a global alias dictionary once for fast client-side hyperlinking
function buildEntityIndex(): {
  regex: RegExp;
  lookup: Map<string, EntityLinkTarget>;
} {
  const lookup = new Map<string, EntityLinkTarget>();

  // 1. Curated Events + concise natural aliases (strictly mapped to exact dedicated chapters)
  const eventAliases: Record<string, string[]> = {
    "xia-shang-origin": ["二里头", "夏商断代"],
    "shang-zhou-jiagu": ["武王伐纣", "牧野之战", "殷墟甲骨"],
    "zhou-ritual": ["制礼作乐", "西周分封", "宗法制"],
    "fenghuo-xizhuhou": ["烽火戏诸侯", "平王东迁"],
    "spring-autumn-hegemons": ["春秋五霸", "礼崩乐坏"],
    "tianji-saima": ["围魏救赵", "田忌赛马", "马陵之战"],
    "woni-changdan": ["卧薪尝胆", "吴越争霸", "兔死狗烹"],
    "guanbao-tuibi": ["管鲍之交", "退避三舍", "城濮之战"],
    "hundred-schools": ["百家争鸣", "诸子百家"],
    "quyuan-miluo": ["屈原投江", "离骚", "汨罗江"],
    "shangyang-reform": ["商鞅变法", "军功爵制", "春秋战国"],
    "wanbi-fujing": ["完璧归赵", "负荆请罪", "将相和"],
    "maosui-zijian": ["毛遂自荐", "窃符救赵", "脱颖而出"],
    "changping-war": ["长平之战", "纸上谈兵"],
    "jingke-ciqin": ["图穷匕见", "荆轲刺秦"],
    "qin-unification": ["秦灭六国", "郡县制", "焚书坑儒", "书同文"],
    "zhilu-weima": ["指鹿为马", "沙丘之谋"],
    "chensheng-wuguang": ["大泽乡起义", "王侯将相宁有种乎", "揭竿而起"],
    "chu-han": ["楚汉之争", "垓下之战", "霸王别姬"],
    "hongmen-hanxin": ["鸿门宴", "明修栈道", "暗度陈仓", "背水一战"],
    "baideng-zhiwei": ["白登之围"],
    "wenjing-seven-states": ["文景之治", "七国之乱"],
    "han-wudi": ["汉武大帝", "推恩令", "封狼居胥"],
    "zhangqian-silkroad": ["丝绸之路", "张骞通西域", "凿空西域"],
    "suwu-muyang": ["苏武牧羊", "鸿雁传书"],
    "zhaojun-banchao": ["昭君出塞", "投笔从戎", "班超定西域"],
    "huoguang-feili": ["海昏侯", "昭宣中兴", "如芒在背"],
    "wangmang-xin": ["王莽改制", "绿林赤眉"],
    "guangwu-donghan": ["光武中兴", "昆阳之战"],
    "cailun-zhangheng": ["蔡侯纸", "候风地动仪"],
    "donghan-danggu": ["党锢之祸", "外戚宦官"],
    "yellow-turban": ["黄巾起义", "州牧放权", "废史立牧"],
    "dong-zhuo": ["董卓进京", "群雄讨董"],
    yidaizhao: ["衣带诏", "煮酒论英雄"],
    guandu: ["官渡之战", "奇袭乌巢"],
    "sangu-maolu": ["三顾茅庐", "隆中对"],
    chibi: ["赤壁之战", "火烧赤壁"],
    "guanyu-guagu": ["刮骨疗毒", "水淹七军", "威震华夏"],
    "jingzhou-fall": ["大意失荆州", "白衣渡江", "襄樊之战"],
    yiling: ["夷陵之战", "白帝城托孤", "火烧连营"],
    "qibushi-caozhi": ["七步成诗", "七步诗", "才高八斗"],
    wuzhangyuan: ["五丈原", "六出祁山", "空城计"],
    "gaopingling-jin": ["高平陵之变", "三国归晋", "司马昭之心"],
    "bawang-nandu": ["八王之乱", "王与马共天下"],
    "zhulin-guanglingsan": ["竹林七贤", "广陵散", "东床快婿", "青眼有加"],
    "yongjia-sixteen": ["永嘉之乱", "衣冠南渡", "五胡十六国"],
    "menfa-jiangnan": ["兰亭雅集"],
    feishui: ["淝水之战", "风声鹤唳"],
    "nanbeichao-fusion": ["北魏孝文帝改革", "孝文帝改革", "胡汉融合"],
    "lanlingwang-beichao": ["兰陵王入阵曲", "兰陵王"],
    "houjing-fubing": ["侯景之乱", "府兵制"],
    "sui-canal-keju": ["京杭大运河", "大运河", "科举制", "三省六部"],
    "xuanwumen-zhenguan": ["玄武门之变", "贞观之治"],
    "weizheng-shijian": ["十思疏", "兼听则明"],
    "xuanzang-wencheng": ["玄奘西行", "文成公主入藏", "万国来朝"],
    "wuzhou-empress": ["武周革命", "无字碑"],
    "qingjun-ruweng": ["请君入瓮", "罗织罪名"],
    "kaiyuan-prosperity": ["开元盛世", "长安的荔枝"],
    "anshi-rebellion": ["安史之乱", "马嵬坡兵变", "藩镇割据", "两税法"],
    "niuli-ganlu": ["牛李党争", "甘露之变"],
    "late-tang-huangchao": ["黄巢起义"],
    "five-dynasties": ["五代十国"],
    "chenqiao-song": ["陈桥兵变", "杯酒释兵权", "重文轻武"],
    "fusheng-zhuying": ["斧声烛影", "金匮之盟"],
    "chanyuan-treaty": ["澶渊之盟"],
    "baozheng-kaifeng": ["包青天", "开封府", "笑比河清"],
    "wanganshi-reform": ["王安石变法", "庆历新政", "新旧党争"],
    "wutai-shian": ["乌台诗案"],
    "jingkang-yuefei": ["靖康之耻", "靖康之变", "岳飞北伐"],
    "wen-tianxiang-zhengqi": ["正气歌", "过零丁洋", "留取丹心照汗青"],
    "song-commerce-yuan": ["崖山海战", "交子", "清明上河图"],
    "mongol-dadu": ["元大都", "行省制", "蒙古西征"],
    "ming-founding": ["洪武建国", "胡惟庸案", "废除宰相"],
    jingnan: ["靖难之役"],
    "zhenghe-voyages": ["郑和下西洋"],
    "yongle-relocation": ["永乐迁都", "南北两京"],
    "duodi-ming": ["永乐夺嫡"],
    "hongxi-sudden": ["洪熙骤崩"],
    "fifteen-days": ["两京十五日", "仁宣之治"],
    "gaoxu-rebellion": ["平定汉王之乱", "汉王之乱", "铜缸炙杀"],
    tumubao: ["土木堡之变", "北京保卫战"],
    "duomen-yuqian": ["夺门之变", "石灰吟"],
    "daliyi-yansong": ["大礼议", "大明王朝1566", "严嵩专权"],
    "renyin-gongbian": ["壬寅宫变"],
    "longqing-silver": ["隆庆开关", "隆庆和议"],
    "wanli-15": ["万历十五年", "张居正改革", "一条鞭法", "国本之争"],
    "wanli-three-wars": ["万历三大征", "抗倭援朝"],
    "mingmo-sanan": ["明末三大案", "梃击案", "红丸案", "移宫案"],
    "jiashen-1644": ["甲申之变", "煤山自缢", "山海关之战"],
    "zhengchenggong-taiwan": ["郑成功收复台湾", "热兰遮城", "国姓爷"],
    "qing-ruguan-sanfan": ["清兵入关", "三藩之乱", "收复台湾"],
    "nine-princes-junjichu": ["九子夺嫡", "军机处", "密折制"],
    "kangqian-shengshi": ["康乾盛世", "摊丁入亩", "改土归流"],
    "macartney-1793": ["马戛尔尼访华", "闭关锁国"],
    "heshen-diedao": ["和珅跌倒", "嘉庆吃饱"],
    "opium-war": ["鸦片战争", "虎门销烟"],
    "yangwu-movement": ["洋务运动", "中体西用"],
    "taiping-jiawu": ["太平天国", "甲午海战", "马关条约"],
    "wuxu-gengzi": ["戊戌变法", "百日维新", "庚子国变", "八国联军"],
    "xinhai-1911": ["辛亥革命", "武昌起义"],
    "beiyang-mayfourth": ["北洋军阀", "新文化运动", "五四运动"],
  };

  for (const ev of EVENTS) {
    lookup.set(ev.title, { type: "event", id: ev.id, label: ev.title });
    const aliases = eventAliases[ev.id] || [];
    for (const alias of aliases) {
      if (!lookup.has(alias)) {
        lookup.set(alias, { type: "event", id: ev.id, label: ev.title });
      }
    }
  }

  // 2. All curated persons across all 11 graphs
  const personExtraAliases: Record<string, string[]> = {
    "唐太宗李世民": ["李世民", "唐太宗"],
    "唐高祖李渊": ["李渊"],
    "唐玄宗李隆基": ["唐玄宗", "李隆基"],
    "宋太祖赵匡胤": ["赵匡胤", "宋太祖"],
    "宋徽宗赵佶": ["宋徽宗", "赵佶"],
    "元世祖忽必烈": ["忽必烈"],
    "隋文帝杨坚": ["杨坚", "隋文帝"],
    "隋炀帝杨广": ["杨广", "隋炀帝"],
    "商王武丁": ["武丁"],
    "嘉靖皇帝": ["嘉靖", "嘉靖帝"],
    "万历皇帝": ["万历", "万历帝"],
    "崇祯皇帝": ["崇祯", "崇祯帝"],
    "北魏孝文帝": ["孝文帝", "拓跋宏"],
    "诸葛亮": ["孔明"],
    "朱元璋": ["明太祖"],
    "朱棣": ["永乐帝", "明成祖"],
    "朱高炽": ["明仁宗", "洪熙帝"],
    "朱瞻基": ["明宣宗", "宣德帝"],
    "朱高煦": ["汉王"],
    "朱允炆": ["建文帝"],
    "朱祁镇": ["明英宗"],
    "慈禧太后": ["慈禧"],
  };

  for (const g of CHARACTER_GRAPHS) {
    for (const p of g.nodes) {
      const target: EntityLinkTarget = {
        type: "person",
        id: p.id,
        graphId: g.id,
        label: p.name,
      };
      // Register exact name & split parts if combined with " / " or " & "
      const parts = p.name.split(/\s*[/&]\s*/).map((s) => s.trim());
      for (const name of [p.name, ...parts]) {
        if (name.length >= 2 && !lookup.has(name)) {
          lookup.set(name, target);
        }
      }
      const extras = personExtraAliases[p.name] || [];
      for (const ex of extras) {
        if (!lookup.has(ex)) {
          lookup.set(ex, target);
        }
      }
    }
  }

  // Sort longest match first to prevent partial shadowing (e.g. 诸葛亮 before 诸葛)
  const terms = Array.from(lookup.keys()).sort((a, b) => b.length - a.length);
  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const regex = new RegExp(`(${escaped.join("|")})`, "g");

  return { regex, lookup };
}

let GLOBAL_INDEX = buildEntityIndex();
let INDEX_VERSION = 0;

export function registerDynamicEntities(
  extraEvents: { id: string; title: string }[],
  extraPersons: { graphId: string; person: { id: string; name: string } }[]
) {
  let changed = false;
  for (const ev of extraEvents) {
    const short = ev.title.split(/[：:]/)[0].trim();
    if (short.length >= 2 && !GLOBAL_INDEX.lookup.has(short)) {
      GLOBAL_INDEX.lookup.set(short, {
        type: "event",
        id: ev.id,
        label: ev.title,
      });
      changed = true;
    }
  }
  for (const item of extraPersons) {
    const name = item.person.name.trim();
    if (name.length >= 2 && !GLOBAL_INDEX.lookup.has(name)) {
      GLOBAL_INDEX.lookup.set(name, {
        type: "person",
        id: item.person.id,
        graphId: item.graphId,
        label: name,
      });
      changed = true;
    }
  }
  if (changed) {
    const terms = Array.from(GLOBAL_INDEX.lookup.keys()).sort(
      (a, b) => b.length - a.length
    );
    const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    GLOBAL_INDEX = {
      regex: new RegExp(`(${escaped.join("|")})`, "g"),
      lookup: GLOBAL_INDEX.lookup,
    };
    INDEX_VERSION += 1;
  }
}

interface LinkedHistoryTextProps {
  text: string;
  excludeId?: string;
  excludeName?: string;
  onNavigateEntity: (target: EntityLinkTarget) => void;
}

export function LinkedHistoryText({
  text,
  excludeId,
  excludeName,
  onNavigateEntity,
}: LinkedHistoryTextProps) {
  const version = INDEX_VERSION;
  const parts = useMemo(() => {
    if (!text) return [];
    void version;
    return text.split(GLOBAL_INDEX.regex);
  }, [text, version]);

  return (
    <>
      {parts.map((part, idx) => {
        const hit = GLOBAL_INDEX.lookup.get(part);
        if (
          !hit ||
          hit.id === excludeId ||
          (excludeName &&
            (hit.label === excludeName ||
              excludeName.includes(part) ||
              part.includes(excludeName)))
        ) {
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        }

        const isPerson = hit.type === "person";
        return (
          <button
            key={idx}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNavigateEntity(hit);
            }}
            title={
              isPerson
                ? `点击查看人物「${hit.label}」列传与关系网`
                : `点击阅读事件「${hit.label}」`
            }
            className={`mx-0.5 inline cursor-pointer border-b border-dashed pb-px font-medium transition ${
              isPerson
                ? "border-cinnabar/55 text-ink hover:border-cinnabar hover:text-cinnabar"
                : "border-jade/60 text-ink hover:border-jade hover:text-jade"
            }`}
          >
            {part}
          </button>
        );
      })}
    </>
  );
}
