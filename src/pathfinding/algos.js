const DIRS4 = [ [1,0], [-1,0], [0,1], [0,-1] ];
const DIRS8 = [...DIRS4, [1,1], [1,-1], [-1,1], [-1,-1]];

export const gridIndex = (r, c, cols) => r * cols + c;
const reconstructPath = (parent, endKey) => {
  const path = []; let cur = endKey;
  while (cur != null) { path.push(cur); cur = parent.get(cur) ?? null; }
  return path.reverse();
};
const heuristic = (a, b, cols) => {
  const ar = Math.floor(a/cols), ac = a%cols, br = Math.floor(b/cols), bc = b%cols;
  return Math.abs(ar-br) + Math.abs(ac-bc);
};

function* bfsGrid({ rows, cols, start, end, walls, allowDiag }, set) {
  const dirs = allowDiag ? DIRS8 : DIRS4;
  const q = [start]; const seen = new Set([start]); const parent = new Map();
  set({ frontier: new Set(q) }); yield;
  while (q.length) {
    const cur = q.shift(); set({ visit: cur }); yield; if (cur === end) break;
    const r = Math.floor(cur / cols), c = cur % cols;
    for (const [dr, dc] of dirs) {
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      const ni = gridIndex(nr, nc, cols);
      if (seen.has(ni) || walls.has(ni)) continue;
      seen.add(ni); parent.set(ni, cur); q.push(ni); set({ frontier: new Set(q) }); yield;
    }
  }
  set({ path: new Set(reconstructPath(parent, end)) }); yield;
}

function* dijkstraGrid({ rows, cols, start, end, walls }, set) {
  const dist = new Map([[start, 0]]), parent = new Map(), pq = [[0, start]], seen = new Set();
  while (pq.length) {
    pq.sort((a,b)=>a[0]-b[0]); const [d, cur] = pq.shift(); if (seen.has(cur)) continue; seen.add(cur);
    set({ visit: cur }); yield; if (cur === end) break;
    const r = Math.floor(cur / cols), c = cur % cols;
    for (const [dr, dc] of DIRS4) {
      const nr = r + dr, nc = c + dc; if (nr<0||nr>=rows||nc<0||nc>=cols) continue;
      const ni = gridIndex(nr, nc, cols); if (walls.has(ni)) continue;
      const nd = d + 1; if (nd < (dist.get(ni) ?? Infinity)) { dist.set(ni, nd); parent.set(ni, cur); pq.push([nd, ni]); set({ frontier: new Set(pq.map(x=>x[1])) }); yield; }
    }
  }
  set({ path: new Set(reconstructPath(parent, end)) }); yield;
}

function* aStarGrid({ rows, cols, start, end, walls, allowDiag }, set) {
  const g = new Map([[start, 0]]), f = new Map([[start, heuristic(start,end,cols)]]), parent = new Map();
  const open = new Set([start]), closed = new Set(); const dirs = allowDiag ? DIRS8 : DIRS4;
  const lowestF = () => { let best=null, bestF=Infinity; for (const n of open){const fv=f.get(n)??Infinity; if(fv<bestF){bestF=fv; best=n;}} return best; };
  while (open.size) {
    const cur = lowestF(); open.delete(cur); closed.add(cur); set({ visit: cur, frontier: new Set(open) }); yield; if (cur===end) break;
    const r = Math.floor(cur/cols), c = cur%cols;
    for (const [dr, dc] of dirs) {
      const nr=r+dr, nc=c+dc; if(nr<0||nr>=rows||nc<0||nc>=cols) continue; const ni = gridIndex(nr,nc,cols);
      if (closed.has(ni) || walls.has(ni)) continue;
      const tentativeG = (g.get(cur) ?? Infinity) + 1;
      if (!open.has(ni) || tentativeG < (g.get(ni) ?? Infinity)) {
        parent.set(ni, cur); g.set(ni, tentativeG); f.set(ni, tentativeG + heuristic(ni,end,cols)); open.add(ni); set({ frontier: new Set(open) }); yield;
      }
    }
  }
  set({ path: new Set(reconstructPath(parent, end)) }); yield;
}

export const PATH_ALGOS = { BFS: bfsGrid, Dijkstra: dijkstraGrid, "A*": aStarGrid };
