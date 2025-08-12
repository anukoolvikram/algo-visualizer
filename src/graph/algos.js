export function* graphBFS(adj, start, setState) {
  const q = [start]; const seen = new Set([start]); setState({ active: start }); yield;
  while (q.length) {
    const cur = q.shift(); setState({ visit: cur }); yield;
    for (const { to } of adj.get(cur)) { setState({ edge: [cur, to] }); yield; if (!seen.has(to)) { seen.add(to); q.push(to); setState({ frontier: new Set(q) }); yield; } }
  }
}

export function* graphDFS(adj, start, setState) {
  const seen = new Set();
  function* dfs(u) { seen.add(u); setState({ visit: u }); yield; for (const { to } of adj.get(u)) { setState({ edge: [u,to] }); yield; if (!seen.has(to)) yield* dfs(to); } }
  yield* dfs(start);
}

export function* topoKahn(nodes, edges, setState) {
  // Treat edges as directed: u -> v based on edges array provided
  const indeg = new Map();
  for (const n of nodes) indeg.set(n.id, 0);
  for (const e of edges) indeg.set(e.v, (indeg.get(e.v) ?? 0) + 1);
  const q = nodes.filter((n) => (indeg.get(n.id) ?? 0) === 0).map((n) => n.id);
  const out = [];
  while (q.length) {
    const u = q.shift();
    out.push(u);
    setState({ visit: u, order: out.slice() });
    yield;
    for (const e of edges) {
      if (e.u !== u) continue;
      const v = e.v;
      indeg.set(v, (indeg.get(v) ?? 0) - 1);
      setState({ edge: [u, v] });
      yield;
      if ((indeg.get(v) ?? 0) === 0) q.push(v);
    }
  }
  setState({ order: out.slice() });
  yield;
}

export function* primMST(adj, start, setState) {
  const inMST = new Set([start]); const pq = []; const prev = new Map();
  for (const { to, w } of adj.get(start)) pq.push([w, start, to]);
  while (pq.length) { pq.sort((a,b)=>a[0]-b[0]); const [w,u,v] = pq.shift(); if (inMST.has(v)) continue; setState({ edge: [u,v], weight: w }); yield; inMST.add(v); prev.set(v,u); for (const { to, w } of adj.get(v)) if (!inMST.has(to)) pq.push([w, v, to]); }
  setState({ mst: prev }); yield;
}