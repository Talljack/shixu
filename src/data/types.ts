export type LayerKey = "official" | "romance" | "anecdote";

export interface HistoricalLayer {
  title: string;
  content: string;
  source: string;
}

export interface KeyFigure {
  name: string;
  role: string;
  faction?: string;
}

export interface IdiomAllusion {
  phrase: string;
  explanation: string;
}

export interface BookReference {
  title: string;
  author: string;
  kind: "原典史书" | "现代通俗" | "历史文学";
  note: string;
}

export interface TimelineBeat {
  year: string;
  title: string;
  detail: string;
}

export interface RelatedTopic {
  label: string;
  reason: string;
}

export interface HistoricalEvent {
  id: string;
  title: string;
  year: string;
  dynastyId: string;
  eraLabel: string;
  oneLiner: string;
  location: string;
  keyFigures: KeyFigure[];
  prevIds: string[];
  nextIds: string[];
  prevReason: string;
  nextImpact: string;
  plainSummary: string[];
  timeline?: TimelineBeat[];
  relatedTopics?: RelatedTopic[];
  layers: Record<LayerKey, HistoricalLayer>;
  idioms: IdiomAllusion[];
  books: BookReference[];
  graphId?: string;
  isGenerated?: boolean;
}

export interface DynastyNode {
  id: string;
  name: string;
  span: string;
  tagline: string;
  coreBook: string;
}

export interface GlossaryTerm {
  term: string;
  plain: string;
}

export interface CharacterCard {
  name: string;
  identity: string;
  relation: string;
  tag: string;
}

export interface CompanionPack {
  id: string;
  workTitle: string;
  subtitle: string;
  mediaType: string;
  eraCoordinate: string;
  hookQuestion: string;
  prequelIds: string[];
  storyEventId: string;
  spoilerIds: string[];
  graphId: string;
  characters: CharacterCard[];
  glossary: GlossaryTerm[];
}

export type RelationTone = "ally" | "rival" | "family" | "mentor" | "betray";

export interface GraphPerson {
  id: string;
  name: string;
  title: string;
  lifespan: string;
  faction: string;
  factionColor: "cinnabar" | "jade" | "amber" | "slate" | "indigo";
  /** Percentage coordinates 0..100 on responsive SVG canvas */
  x: number;
  y: number;
  bio: string;
  highlights: string[];
  quote: string;
  impression: string;
  eventIds: string[];
}

export interface GraphEdge {
  from: string;
  to: string;
  label: string;
  tone: RelationTone;
  detail: string;
}

export interface CharacterGraphData {
  id: string;
  title: string;
  subtitle: string;
  dynastyIds: string[];
  sourceBook: string;
  nodes: GraphPerson[];
  edges: GraphEdge[];
}
