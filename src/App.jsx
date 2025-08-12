  import React, { useState } from "react";
  import { AnimatePresence, motion } from "framer-motion";
  import SortingPanel from "./components/SortingPanel.jsx";
  import PathfindingPanel from "./components/PathfindingPanel.jsx";
  import GraphPanel from "./components/GraphPanel.jsx";
  import './App.css';

  function TabButton({ active, onClick, children }) {
    return (
      <button
        onClick={onClick}
        className={`px-4 py-2 rounded-2xl text-sm font-medium transition shadow-sm ${
          active ? "bg-black text-white" : "bg-white hover:bg-slate-100 border"
        }`}
      >
        {children}
      </button>
    );
  }

  export default function App() {
    const [tab, setTab] = useState("sorting");

    return (
      <div className="min-h-screen w-full" style={{background:"linear-gradient(180deg,#f8fafc,#eef2f7)"}}>
        <div className="max-w-6xl mx-auto p-6 space-y-6">
          <header className="flex items-center justify-between">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Algorithm Visualizer</h1>
            <div className="text-xs" style={{color:"#64748b"}}>Play • Pause • Step • Speed</div>
          </header>

          <div className="flex gap-2">
            <TabButton active={tab === "sorting"} onClick={() => setTab("sorting")}>Sorting</TabButton>
            <TabButton active={tab === "path"} onClick={() => setTab("path")}>Pathfinding</TabButton>
            <TabButton active={tab === "graph"} onClick={() => setTab("graph")}>Graph</TabButton>
          </div>

          <AnimatePresence mode="wait">
            {tab === "sorting" && (
              <motion.div key="sorting" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                <SortingPanel />
              </motion.div>
            )}
            {tab === "path" && (
              <motion.div key="path" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                <PathfindingPanel />
              </motion.div>
            )}
            {tab === "graph" && (
              <motion.div key="graph" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                <GraphPanel />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  }
