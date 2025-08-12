import { useEffect, useRef, useState } from "react";

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

export default function useStepRunner({ speedMs = 50, onFinished }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(speedMs);
  const [stepCount, setStepCount] = useState(0);
  const generatorRef = useRef(null);

  useEffect(() => {
    let stop = false;
    async function run() {
      while (!stop && isPlaying && generatorRef.current) {
        const { done } = generatorRef.current.next();
        if (done) {
          setIsPlaying(false);
          onFinished && onFinished();
          break;
        }
        setStepCount((c) => c + 1);
        await sleep(clamp(speed, 0, 2000));
      }
    }
    run();
    return () => { stop = true; };
  }, [isPlaying, speed, onFinished]);

  return {
    isPlaying,
    speed,
    stepCount,
    setSpeed,
    setGenerator(gen) { generatorRef.current = gen; setStepCount(0); },
    play() { if (generatorRef.current) setIsPlaying(true); },
    pause() { setIsPlaying(false); },
    step() {
      if (!generatorRef.current) return;
      const { done } = generatorRef.current.next();
      if (done) { setIsPlaying(false); onFinished && onFinished(); }
      else setStepCount((c) => c + 1);
    },
    stop() { setIsPlaying(false); generatorRef.current = null; setStepCount(0); },
  };
}