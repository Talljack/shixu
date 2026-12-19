import { CharacterGraphData } from "./types";
import { SHANG_ZHOU_GRAPH } from "./graphs/shang-zhou";
import { QIN_HAN_GRAPH } from "./graphs/qin-han";
import { THREE_KINGDOMS_GRAPH } from "./graphs/three-kingdoms";
import { JIN_NANBEI_GRAPH } from "./graphs/jin-nanbei";
import { SUI_TANG_GRAPH } from "./graphs/sui-tang";
import { SONG_YUAN_GRAPH } from "./graphs/song-yuan";
import { MING_GRAPH } from "./graphs/ming";
import { MING_JIAJING_WANLI_GRAPH } from "./graphs/ming-jiajing-wanli";
import { MING_LATE_GRAPH } from "./graphs/ming-late";
import { QING_EARLY_GRAPH } from "./graphs/qing-early";
import { QING_LATE_GRAPH } from "./graphs/qing-late";

export const CHARACTER_GRAPHS: CharacterGraphData[] = [
  SHANG_ZHOU_GRAPH,
  QIN_HAN_GRAPH,
  THREE_KINGDOMS_GRAPH,
  JIN_NANBEI_GRAPH,
  SUI_TANG_GRAPH,
  SONG_YUAN_GRAPH,
  MING_GRAPH,
  MING_JIAJING_WANLI_GRAPH,
  MING_LATE_GRAPH,
  QING_EARLY_GRAPH,
  QING_LATE_GRAPH,
];

export function getGraphById(id: string): CharacterGraphData {
  return CHARACTER_GRAPHS.find((g) => g.id === id) || CHARACTER_GRAPHS[0];
}
