import { Suspense, lazy, useCallback, useRef, useState } from "react";
import Home from "./Home.jsx";
import { usePointerLight } from "./usePointerLight.js";
import { sleep } from "./env.js";

// The village is its own chunk: the website loads fast and the village loads on demand.
const loadVillage = () => import("./Village.jsx");
const Village = lazy(loadVillage);

export default function App() {
  const [mode, setMode] = useState("site"); // site | village
  const [veil, setVeil] = useState(""); // "" | "on" | "flash"
  const y = useRef(0);
  const busy = useRef(false);
  usePointerLight();

  /* cross between the two worlds: a paper-white flash, then black, like a screen refresh */
  const cross = useCallback(async (to) => {
    if (busy.current) return;
    busy.current = true;
    if (to === "village") {
      y.current = scrollY;
      loadVillage();
      setVeil("flash"); await sleep(140);
      setVeil("on"); await sleep(500);
      document.documentElement.classList.add("in-village");
      setMode("village"); await sleep(120);
      setVeil("");
    } else {
      setVeil("flash"); await sleep(140);
      setVeil("on"); await sleep(400);
      document.documentElement.classList.remove("in-village");
      setMode("site");
      requestAnimationFrame(() => scrollTo({ top: y.current, behavior: "instant" }));
      await sleep(120); setVeil("");
    }
    busy.current = false;
  }, []);

  const village = mode === "village";
  return (
    <>
      <div className="site" inert={village ? "" : undefined} aria-hidden={village || undefined}>
        <Home onEnter={() => cross("village")} />
      </div>
      {village && (
        <Suspense fallback={<div className="curtain on" />}>
          <div className="village-root"><Village onLeave={() => cross("site")} /></div>
        </Suspense>
      )}
      <div className={"curtain" + (veil ? " " + veil : "")} />
    </>
  );
}
