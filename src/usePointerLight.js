import { useEffect } from "react";
import { TOUCH } from "./env.js";

/* Pointer position -> CSS variables (--px/--py, -1..1) used only by the creature's eyes.
   Cheap by design: nothing runs on touch screens, and on desktop the loop only runs
   while the pointer is moving or still settling (no work while idle). */
export function usePointerLight() {
  useEffect(() => {
    if (TOUCH) return; // phones: eyes stay centred, the page does no per-frame work
    let tx = 0, ty = 0, cx = 0, cy = 0, id = 0;
    const st = document.documentElement.style;
    const tick = () => {
      cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
      st.setProperty("--px", cx.toFixed(3));
      st.setProperty("--py", cy.toFixed(3));
      id = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.004 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e) => {
      tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2;
      if (!id) id = requestAnimationFrame(tick);
    };
    addEventListener("pointermove", move, { passive: true });
    return () => { cancelAnimationFrame(id); removeEventListener("pointermove", move); };
  }, []);
}
