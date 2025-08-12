import React, { useEffect, useState } from "react";
import useStepRunner from "../hooks/useStepRunner.js";
import { PATH_ALGOS, gridIndex } from "../pathfinding/algos.js";

export default function PathfindingPanel() {
  const [rows, setRows] = useState(20);
  const [cols, setCols] = useState(34);
  const [allowDiag, setAllowDiag] = useState(false);
  const [algo, setAlgo] = useState("A*");

  const [start, setStart] = useState(gridIndex(2, 2, cols));
  const [end, setEnd] = useState(gridIndex(rows - 3, cols - 3, cols));
  const [walls, setWalls] = useState(new Set());
  const [dragMode, setDragMode] = useState(null); // 'start' | 'end' | 'wall'
  const [state, setState] = useState({});

  const runner = useStepRunner({ speedMs: 10 });

  useEffect(() => {
    setStart(gridIndex(2, 2, cols));
    setEnd(gridIndex(rows - 3, cols - 3, cols));
    setWalls(new Set());
    setState({});
    runner.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, cols]);

  function runAlgo() {
    const gen = PATH_ALGOS[algo](
      { rows, cols, start, end, walls, allowDiag },
      (s) => setState((prev) => ({ ...prev, ...s }))
    );
    runner.setGenerator(gen);
    runner.play();
  }

  function cellFromEvent(e) { return +e.currentTarget.getAttribute("data-idx"); }
  function handleMouseDown(e) {
    const idx = cellFromEvent(e);
    if (idx === start) setDragMode("start");
    else if (idx === end) setDragMode("end");
    else { setDragMode("wall"); setWalls((w) => new Set(w).add(idx)); }
  }
  function handleMouseEnter(e) {
    if (!dragMode) return; const idx = cellFromEvent(e);
    if (dragMode === "start") setStart(idx); else if (dragMode === "end") setEnd(idx); else setWalls((w) => new Set(w).add(idx));
  }
  function handleMouseUp() { setDragMode(null); }

  const grid = []; for (let r=0;r<rows;r++) for(let c=0;c<cols;c++) grid.push([r,c]);

  return (
    <div className="space-y-4 select-none">
      <div className="flex flex-wrap items-center gap-3">
        <select className="px-3 py-2 rounded-xl border" value={algo} onChange={(e) => setAlgo(e.target.value)}>
          {Object.keys(PATH_ALGOS).map((k) => (<option key={k}>{k}</option>))}
        </select>
        <label className="text-sm">Rows: {rows}</label>
        <input type="range" min={8} max={50} value={rows} onChange={(e) => setRows(+e.target.value)} />
        <label className="text-sm">Cols: {cols}</label>
        <input type="range" min={8} max={60} value={cols} onChange={(e) => setCols(+e.target.value)} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={allowDiag} onChange={(e) => setAllowDiag(e.target.checked)} />Diagonals</label>
        <button className="px-3 py-2 rounded-xl bg-emerald-600 text-white" onClick={runAlgo}>Play</button>
        <button className="px-3 py-2 rounded-xl bg-amber-600 text-white" onClick={() => runner.pause()}>Pause</button>
        <button className="px-3 py-2 rounded-xl bg-slate-200" onClick={() => { const gen = PATH_ALGOS[algo]({ rows, cols, start, end, walls, allowDiag }, (s)=>setState((p)=>({...p,...s}))); runner.setGenerator(gen); runner.step(); }}>Step</button>
        <button className="px-3 py-2 rounded-xl bg-black text-white" onClick={() => { setWalls(new Set()); setState({}); runner.stop(); }}>Clear</button>
        <label className="text-sm">Speed (ms): {runner.speed}</label>
        <input type="range" min={0} max={250} value={runner.speed} onChange={(e) => runner.setSpeed(+e.target.value)} />
      </div>

      <div className="grid bg-white rounded-2xl p-2 shadow-inner" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }} onMouseLeave={handleMouseUp}>
        {grid.map(([r, c]) => {
          const idx = gridIndex(r, c, cols);
          const isWall = walls.has(idx);
          const isStart = idx === start;
          const isEnd = idx === end;
          const isFrontier = state.frontier?.has(idx);
          const isVisit = state.visit === idx;
          const isPath = state.path?.has(idx);
          let bg = "bg-slate-100";
          if (isWall) bg = "bg-slate-800"; else if (isPath) bg = "bg-emerald-500"; else if (isVisit) bg = "bg-amber-400"; else if (isFrontier) bg = "bg-sky-400";
          if (isStart) bg = "bg-indigo-600"; if (isEnd) bg = "bg-rose-600";
          return (
            <div key={idx} data-idx={idx} onMouseDown={handleMouseDown} onMouseEnter={handleMouseEnter} onMouseUp={handleMouseUp} className={`aspect-square m-[1px] rounded-md ${bg} cursor-crosshair`} title={`${r},${c}`} />
          );
        })}
      </div>
      <div className="text-xs" style={{color:"#64748b"}}>Tip: drag Start (indigo) or End (rose); click/drag to draw walls.</div>
    </div>
  );
}