import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import useStepRunner from "../hooks/useStepRunner.js";
import { mulberry32 } from "../utils/index.js";
import { SORTS } from "../sorting/algos.js";

export default function SortingPanel() {
  const [size, setSize] = useState(40);
  const [seed, setSeed] = useState(1);
  const [algo, setAlgo] = useState("Quick");
  const rng = useMemo(() => mulberry32(seed), [seed]);
  const initial = useMemo(
    () => Array.from({ length: size }, () => Math.floor(rng() * 95) + 5),
    [size, rng]
  );
  const [arr, setArr] = useState(initial);
  const [state, setState] = useState({});

  const runner = useStepRunner({ speedMs: 20 });

  useEffect(() => {
    setArr(initial);
    setState({});
    runner.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial]);

  function start() {
    const gen = SORTS[algo](arr, (s) => setState((prev) => ({ ...prev, ...s })));
    runner.setGenerator(gen);
    runner.play();
  }

  function step() {
    const gen = SORTS[algo](arr, (s) => setState((prev) => ({ ...prev, ...s })));
    runner.setGenerator(gen);
    runner.step();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <select className="px-3 py-2 rounded-xl border" value={algo} onChange={(e) => setAlgo(e.target.value)}>
          {Object.keys(SORTS).map((k) => (<option key={k}>{k}</option>))}
        </select>
        <label className="text-sm">Size: {size}</label>
        <input type="range" min={10} max={150} value={size} onChange={(e) => setSize(+e.target.value)} />
        <button className="px-3 py-2 rounded-xl bg-black text-white" onClick={() => setSeed((s) => s + 1)}>Randomize</button>
        <button className="px-3 py-2 rounded-xl bg-emerald-600 text-white" onClick={start}>Play</button>
        <button className="px-3 py-2 rounded-xl bg-amber-600 text-white" onClick={() => runner.pause()}>Pause</button>
        <button className="px-3 py-2 rounded-xl bg-slate-200" onClick={() => step()}>Step</button>
        <label className="text-sm">Speed (ms): {runner.speed}</label>
        <input type="range" min={0} max={400} value={runner.speed} onChange={(e) => runner.setSpeed(+e.target.value)} />
        <div className="text-xs" style={{color:"#64748b"}}>Steps: {runner.stepCount}</div>
      </div>

      <div className="h-64 w-full bg-white rounded-2xl shadow-inner p-2 flex items-end gap-1 overflow-hidden">
        {(state.array ?? arr).map((v, i) => {
          const isCompare = state.compare && state.compare.includes(i);
          const isSwap = state.swap && state.swap.includes(i);
          const isPivot = state.pivot === i;
          const height = `${v}%`;
          const color = isPivot ? "bg-purple-500" : isSwap ? "bg-rose-500" : isCompare ? "bg-amber-500" : "bg-blue-500";
          return (
            <motion.div key={i} layout animate={{ height }} transition={{ type: "spring", stiffness: 100, damping: 20 }} className={`flex-1 rounded-t-xl ${color}`} />
          );
        })}
      </div>
    </div>
  );
}