import type { GraphEdge, GraphPerson } from "@/data/types";

export interface RelationPathStep {
  from: GraphPerson;
  to: GraphPerson;
  edge: GraphEdge;
}

export interface RelationPathResult {
  nodeIds: string[];
  steps: RelationPathStep[];
}

/**
 * Pure client-side BFS shortest-path finder between any two figures in a character graph.
 * Treats edges as undirected so users can trace any real historical connection chain (A -> ... -> B).
 */
export function findRelationPath(
  nodes: GraphPerson[],
  edges: GraphEdge[],
  fromId: string,
  toId: string
): RelationPathResult | null {
  if (!fromId || !toId || fromId === toId) return null;

  const nodeMap = new Map<string, GraphPerson>();
  for (const n of nodes) nodeMap.set(n.id, n);
  if (!nodeMap.has(fromId) || !nodeMap.has(toId)) return null;

  const adj = new Map<string, { neighborId: string; edge: GraphEdge }[]>();
  for (const e of edges) {
    if (!nodeMap.has(e.from) || !nodeMap.has(e.to)) continue;
    if (!adj.has(e.from)) adj.set(e.from, []);
    if (!adj.has(e.to)) adj.set(e.to, []);
    adj.get(e.from)!.push({ neighborId: e.to, edge: e });
    adj.get(e.to)!.push({ neighborId: e.from, edge: e });
  }

  const visited = new Set<string>([fromId]);
  const parent = new Map<string, { prevId: string; edge: GraphEdge }>();
  const queue: string[] = [fromId];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (curr === toId) break;
    const neighbors = adj.get(curr) || [];
    for (const { neighborId, edge } of neighbors) {
      if (visited.has(neighborId)) continue;
      visited.add(neighborId);
      parent.set(neighborId, { prevId: curr, edge });
      queue.push(neighborId);
    }
  }

  if (!parent.has(toId)) return null;

  const nodeIds: string[] = [];
  const steps: RelationPathStep[] = [];
  let cursor = toId;
  while (cursor !== fromId) {
    const link = parent.get(cursor)!;
    nodeIds.push(cursor);
    steps.push({
      from: nodeMap.get(link.prevId)!,
      to: nodeMap.get(cursor)!,
      edge: link.edge,
    });
    cursor = link.prevId;
  }
  nodeIds.push(fromId);
  nodeIds.reverse();
  steps.reverse();

  return { nodeIds, steps };
}

/**
 * Picks up to 3 interesting non-adjacent (2-4 hop) pairs in the current graph as 1-tap relation chain presets.
 */
export function getInterestingPairs(
  nodes: GraphPerson[],
  edges: GraphEdge[],
  limit = 3
): { from: GraphPerson; to: GraphPerson; hops: number }[] {
  const results: { from: GraphPerson; to: GraphPerson; hops: number }[] = [];
  const used = new Set<string>();
  const sample = nodes.slice(0, Math.min(nodes.length, 16));

  for (let i = 0; i < sample.length && results.length < limit; i++) {
    for (let j = sample.length - 1; j > i && results.length < limit; j--) {
      const a = sample[i];
      const b = sample[j];
      if (used.has(a.id) || used.has(b.id)) continue;
      if (a.faction === b.faction) continue;
      const path = findRelationPath(nodes, edges, a.id, b.id);
      if (path && path.steps.length >= 2 && path.steps.length <= 4) {
        results.push({ from: a, to: b, hops: path.steps.length });
        used.add(a.id);
        used.add(b.id);
      }
    }
  }
  return results;
}
