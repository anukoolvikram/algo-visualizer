import React, { useMemo, useState } from "react";
import useStepRunner from "../hooks/useStepRunner.js";
import { graphBFS, graphDFS, topoKahn, primMST } from "../graph/algos.js";

export default function GraphPanel() {
  const [nodes, setNodes] = useState(() => [
    { id: 0, x: 120, y: 120 },
    { id: 1, x: 340, y: 120 },
    { id: 2, x: 230, y: 260 },
  ]);
  const [edges, setEdges] = useState(() => [
    { u: 0, v: 1, w: 1 },
    { u: 1, v: 2, w: 2 },
    { u: 0, v: 2, w: 4 },
  ]);
  const [algo, setAlgo] = useState("BFS");
  const [state, setState] = useState({});
  const [dragId, setDragId] = useState(null);
  const [newEdge, setNewEdge] = useState({ u: 0, v: 1, w: 1 });
  const runner = useStepRunner({ speedMs: 200 });

  const adj = useMemo(() => {
    const map = new Map(); for (const n of nodes) map.set(n.id, []);
    for (const e of edges) { map.get(e.u).push({ to: e.v, w: e.w }); map.get(e.v).push({ to: e.u, w: e.w }); }
    return map;
  }, [nodes, edges]);

  const ALGOS = useMemo(() => ({
    BFS: (start) => graphBFS(adj, start, setState),
    DFS: (start) => graphDFS(adj, start, setState),
    "Topological Sort": () => topoKahn(nodes, edges, setState),
    "Prim (MST)": (start) => primMST(adj, start, setState),
  }), [adj, nodes, edges]);

  function run() { const gen = ALGOS[algo](nodes[0]?.id ?? 0); runner.setGenerator(gen); runner.play(); }

  function onMouseDown(_, id) { setDragId(id); }
  function onMouseMove(e) {
    if (dragId == null) return; const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top; setNodes((ns) => ns.map((n) => (n.id === dragId ? { ...n, x, y } : n)));
  }
  function onMouseUp() { setDragId(null); }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <select className="px-3 py-2 rounded-xl border" value={algo} onChange={(e) => setAlgo(e.target.value)}>
          {Object.keys(ALGOS).map((k) => (<option key={k}>{k}</option>))}
        </select>
        <button className="px-3 py-2 rounded-xl bg-emerald-600 text-white" onClick={run}>Play</button>
        <button className="px-3 py-2 rounded-xl bg-amber-600 text-white" onClick={() => runner.pause()}>Pause</button>
        <button className="px-3 py-2 rounded-xl bg-slate-200" onClick={() => { const gen = ALGOS[algo](nodes[0]?.id ?? 0); runner.setGenerator(gen); runner.step(); }}>Step</button>
        <div className="h-6 w-px" style={{background:'#cbd5e1'}} />
        <div className="flex items-center gap-2 text-sm">
          <span>Add node</span>
          <button className="px-2 py-1 rounded-lg border" onClick={() => setNodes((ns) => ([ ...ns, { id: ns.length ? ns[ns.length - 1].id + 1 : 0, x: 80 + ns.length * 40, y: 80 } ]))}>+</button>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span>Add edge</span>
          <select className="px-2 py-1 rounded-lg border" value={newEdge.u} onChange={(e) => setNewEdge((s) => ({ ...s, u: +e.target.value }))}>
            {nodes.map((n) => (<option key={n.id} value={n.id}>{n.id}</option>))}
          </select>
          <span>→</span>
          <select className="px-2 py-1 rounded-lg border" value={newEdge.v} onChange={(e) => setNewEdge((s) => ({ ...s, v: +e.target.value }))}>
            {nodes.map((n) => (<option key={n.id} value={n.id}>{n.id}</option>))}
          </select>
          <input type="number" className="w-16 px-2 py-1 rounded-lg border" value={newEdge.w} onChange={(e) => setNewEdge((s) => ({ ...s, w: +e.target.value }))} />
          <button className="px-2 py-1 rounded-lg border" onClick={() => setEdges((es) => [...es, newEdge])}>Add</button>
        </div>
        <div className="h-6 w-px" style={{background:'#cbd5e1'}} />
        <label className="text-sm">Speed (ms): {runner.speed}</label>
        <input type="range" min={0} max={800} value={runner.speed} onChange={(e) => runner.setSpeed(+e.target.value)} />
      </div>

      <svg className="w-full h-[380px] bg-white rounded-2xl shadow-inner" onMouseMove={onMouseMove} onMouseUp={onMouseUp}>
        {edges.map((e, idx) => {
          const u = nodes.find((n) => n.id === e.u); const v = nodes.find((n) => n.id === e.v); if (!u || !v) return null;
          const isActive = (state.edge && ((state.edge[0] === e.u && state.edge[1] === e.v) || (state.edge[0] === e.v && state.edge[1] === e.u))) || false;
          return (
            <g key={idx}>
              <line x1={u.x} y1={u.y} x2={v.x} y2={v.y} stroke={isActive ? "#f59e0b" : "#94a3b8"} strokeWidth={isActive ? 4 : 2} />
              <text x={(u.x + v.x) / 2} y={(u.y + v.y) / 2 - 6} fontSize="12" fill="#334155">{e.w}</text>
            </g>
          );
        })}
        {nodes.map((n) => {
          const isVisit = state.visit === n.id; const inFrontier = state.frontier?.has?.(n.id); const inMST = state.mst?.has?.(n.id);
          const fill = isVisit ? "#f43f5e" : inFrontier ? "#38bdf8" : inMST ? "#10b981" : "#4f46e5";
          return (
            <g key={n.id} onMouseDown={(e) => onMouseDown(e, n.id)} className="cursor-move">
              <circle cx={n.x} cy={n.y} r={18} fill={fill} />
              <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="12" fill="white">{n.id}</text>
            </g>
          );
        })}
      </svg>
      {state.order && (<div className="text-sm">Order: {state.order.join(", ")}</div>)}
    </div>
  );
}
