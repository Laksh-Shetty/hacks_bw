import { useCallback, useEffect, useRef, useState } from "react";
import { SC, ROAD, FORM, EVENT } from "./data.js";
import { Icon } from "./icons.jsx";
import * as A from "./audio.js";
import { RM } from "./env.js";

/* The village as a 1-bit Macintosh adventure: verbs, a picture, exits and a text window.
   Exits are directions on a compass; the rooms are the same ones as before. */

const pic = (k) => `${import.meta.env.BASE_URL}img/mac-${k}.png`;
const IMG = { gate: "ext" }; // the gate's picture file is called ext
const NAME = { gate: "Gate", doors: "Front doors", foyer: "Foyer", corridor: "Corridor", parlor: "Parlor", nursery: "Nursery", kitchen: "Kitchen", banquet: "Banquet", attic: "Attic" };
const ex = (id, label) => [id, label];
const EXITS = {
  gate: { N: ex("doors", "The front doors") },
  doors: { N: ex("foyer", "Go inside"), S: ex("gate", "Back to the gate") },
  foyer: { N: ex("corridor", "The corridor"), S: ex("gate", "Back to the gate") },
  corridor: { N: ex("attic", "The attic"), NW: ex("kitchen", "The kitchen"), NE: ex("banquet", "The banquet"), W: ex("parlor", "The parlor"), E: ex("nursery", "The nursery"), S: ex("foyer", "The foyer") },
  parlor: { W: ex("banquet", "The banquet"), E: ex("nursery", "The nursery"), S: ex("corridor", "The corridor") },
  nursery: { W: ex("parlor", "The parlor"), E: ex("kitchen", "The kitchen"), S: ex("corridor", "The corridor") },
  kitchen: { W: ex("nursery", "The nursery"), E: ex("banquet", "The banquet"), S: ex("corridor", "The corridor") },
  banquet: { W: ex("kitchen", "The kitchen"), E: ex("parlor", "The parlor"), S: ex("corridor", "The corridor") },
  attic: { S: ex("corridor", "The corridor") },
};
const ORDER = ["NW", "N", "NE", "W", "E", "SW", "S", "SE"];
const KEYDIR = { ArrowUp: "N", ArrowDown: "S", ArrowLeft: "W", ArrowRight: "E" };

const LOOK = {
  gate: "The house watches from the hill. One window glows green.",
  doors: "Carved skulls. Someone has polished the handles.",
  foyer: "The guest book is open. Your team's name is already in it.",
  corridor: "The twins at the end have not moved. They have not blinked either.",
  parlor: "The static forms a face if you stop looking for one.",
  nursery: "The rocking chair is still moving.",
  kitchen: "The pot is warm. Nobody is home.",
  banquet: "Every chair is pulled out, for you.",
  attic: "The circle is drawn in chalk. The chalk is still wet.",
};
const VERBS = [["examine", "Examine"], ["open", "Open"], ["speak", "Speak"], ["consume", "Consume"], ["hit", "Hit"], ["go", "Go"]];

/* the words for a room, as lines of the text window */
function lines(id) {
  if (id === "doors") return ["Nobody knocks.", "The front doors are shut. Try the Open verb."];
  if (id === "corridor") return ["Choose a door.", "Five doors. The ones at the end are not alone."];
  const c = SC[id];
  return [c.title + ".", c.tag, ...(c.rows || []).map((r) => `${r[0]}: ${r[1]}`)];
}

function Line({ text, onTick }) {
  const [n, setN] = useState(RM ? text.length : 0);
  useEffect(() => {
    if (RM) return;
    const id = setInterval(() => setN((v) => { if (v >= text.length) { clearInterval(id); return v; } return v + 3; }), 30);
    return () => clearInterval(id);
  }, [text]);
  useEffect(() => onTick?.(), [n]);
  return <p>{text.slice(0, n)}</p>;
}

export default function Village({ onLeave }) {
  const [stage, setStage] = useState("warn"); // warn: the alert box, in: exploring
  const [cur, setCur] = useState("gate");
  const [log, setLog] = useState([]);
  const [opened, setOpened] = useState(false);
  const [snd, setSnd] = useState(true), [scares, setScares] = useState(!RM);
  const [menu, setMenu] = useState(null);
  const [wipe, setWipe] = useState(false), [jumping, setJumping] = useState(false);
  const [picked, setPicked] = useState(null);
  const R = useRef({ busy: false, scared: false, timer: 0, scares: !RM, cur: "gate", opened: false, idx: {} });
  const pane = useRef();
  R.current.scares = scares; R.current.opened = opened;

  const say = (...t) => setLog((l) => [...l, ...t.map((x) => ({ id: Math.random(), t: x }))].slice(-14));
  const stick = () => { const p = pane.current; if (p) p.scrollTop = p.scrollHeight; };

  const jump = useCallback(() => {
    if (!R.current.scares) return;
    setJumping(true); A.scream();
    setTimeout(() => setJumping(false), 900);
  }, []);

  /* move to a room: the picture flashes to negative for a moment, like an old screen redraw */
  const enter = useCallback((id) => {
    const r = R.current;
    if (r.busy) return;
    r.busy = true; clearTimeout(r.timer); setWipe(true); setPicked(null);
    setTimeout(() => {
      r.cur = id; setCur(id); setLog(lines(id).map((t) => ({ id: Math.random(), t })));
      setWipe(false); r.busy = false;
      if (id === "attic" && r.scares && !RM) setTimeout(() => { A.thud(); jump(); }, 700);
      if (id === "nursery" && !r.scared && r.scares) { r.scared = true; r.timer = setTimeout(() => R.current.cur === "nursery" && jump(), 4500); }
    }, RM ? 0 : 170);
  }, [jump]);

  const go = (dir) => {
    const t = EXITS[R.current.cur]?.[dir];
    if (!t || R.current.busy) return;
    if (R.current.cur === "doors" && dir === "N" && !R.current.opened) return say("The doors are shut.");
    A.knock(); enter(t[0]);
  };

  const verb = (k) => {
    const r = R.current, c = r.cur;
    setPicked(null);
    if (k === "examine") return say(LOOK[c]);
    if (k === "open") {
      if (c === "doors" && !r.opened) {
        A.creak(); r.opened = r.busy = true; setOpened(true);
        say("The doors swing open on their own.");
        r.timer = setTimeout(() => { r.busy = false; if (R.current.cur === "doors") enter("foyer"); }, RM ? 300 : 1900);
        return;
      }
      return say(c === "doors" ? "They are already open." : "There is nothing here to open. Not yet.");
    }
    if (k === "go") return say("Use the exits, or the arrow keys.");
    const set = { speak: ["Nobody answers. Something listens.", "\"Welcome,\" says the room. You did not hear it, you felt it."], consume: [c === "kitchen" || c === "banquet" ? "Eat. You will need it. Meals and midnight snacks are provided." : "You have nothing to eat. The village will take care of that."], hit: ["You hit the wall. The wall hits back, softly."] }[k];
    const i = (r.idx[k] || 0) % set.length; r.idx[k] = i + 1; say(set[i]);
  };
  const item = (it) => { setPicked(it.id); say(`${it.name}. ${it.text}`); };

  const begin = () => { A.initAudio(); A.setSound(snd); setStage("in"); setLog(lines("gate").map((t) => ({ id: Math.random(), t }))); };
  const leave = () => { clearTimeout(R.current.timer); A.stopAudio(); onLeave(); };

  useEffect(() => {
    if (stage !== "in") return;
    const kd = (e) => {
      if (e.key === "Escape") return setMenu(null);
      const d = KEYDIR[e.key]; if (d) { e.preventDefault(); go(d); }
    };
    addEventListener("keydown", kd);
    return () => removeEventListener("keydown", kd);
  }, [stage]);

  const exits = EXITS[cur] || {};
  const locked = (dir) => cur === "doors" && dir === "N" && !opened;

  return (
    <div className={"v" + (jumping ? " shake" : "")} onClick={(e) => { if (!e.target.closest(".mb-item")) setMenu(null); }}>
      <header className="mb">
        <span className="mb-item"><button aria-expanded={menu === "file"} onClick={() => setMenu(menu === "file" ? null : "file")}><span className="apple" aria-hidden="true" />File</button>
          {menu === "file" && <div className="mb-menu"><button onClick={leave}>Leave the village</button></div>}</span>
        <button className="dim" tabIndex={-1} aria-hidden="true">Edit</button>
        <span className="mb-item"><button aria-expanded={menu === "special"} onClick={() => setMenu(menu === "special" ? null : "special")}>Special</button>
          {menu === "special" && <div className="mb-menu">
            <button onClick={() => { setSnd(!snd); A.setSound(!snd); }}><span>Sound</span><b>{snd ? "On" : "Off"}</b></button>
            <button onClick={() => setScares(!scares)}><span>Scares</span><b>{scares ? "On" : "Off"}</b></button>
          </div>}</span>
        <button className="dim" tabIndex={-1} aria-hidden="true">Font</button>
        <span className="spacer" />
        <button className="go" onClick={leave}>Leave</button>
      </header>

      <div className="v-body">
        <div className="v-grid">
          <section className="win inv" aria-label="Inventory">
            <h3 className="win-title"><span>Inventory</span></h3>
            <div className="inv-items">
              {ROAD.items.map((it) => (
                <button key={it.id} className={"item" + (picked === it.id ? " on" : "")} onClick={() => item(it)} aria-label={it.name} title={it.name}><Icon id={it.id} /></button>
              ))}
            </div>
          </section>

          <div className="stage">
            <div className="verbs" role="group" aria-label="Actions">
              {VERBS.map(([k, l]) => <button key={k} onClick={() => verb(k)}>{l}</button>)}
            </div>
            <h2 className="scene-title">{NAME[cur]}</h2>
            <div className={"scene-img" + (wipe ? " cut" : "")}>
              {cur === "doors" ? (
                /* flat layers only: two halves of the doors slide apart over the foyer (no 3D, no filters) */
                <div className={"doorstage" + (opened ? " open" : "")} onClick={() => verb("open")} role="img" aria-label="The carved front doors">
                  <img className="behind" src={pic("foyer")} alt="" width="640" height="363" />
                  <i className="leaf l" style={{ backgroundImage: `url(${pic("doors")})` }} />
                  <i className="leaf r" style={{ backgroundImage: `url(${pic("doors")})` }} />
                </div>
              ) : <img key={cur} src={pic(IMG[cur] || cur)} alt="" width="640" height="363" />}
            </div>
          </div>

          <section className="win exits" aria-label="Exits">
            <h3 className="win-title"><span>Exits</span></h3>
            <div className="compass">
              {ORDER.map((d) => exits[d]
                ? <button key={d} className={"c-" + d + (locked(d) ? " lock" : " open")} disabled={locked(d)} onClick={() => go(d)} aria-label={`${d}: ${exits[d][1]}`} />
                : <i key={d} className={"c-" + d + " none"} />)}
            </div>
            <ul className="legend">
              {ORDER.filter((d) => exits[d]).map((d) => (
                <li key={d}><button disabled={locked(d)} onClick={() => go(d)}><b>{d}</b> {exits[d][1]}</button></li>
              ))}
            </ul>
          </section>
        </div>

        <section className="win mac-text">
          <h3 className="win-title"><span>{NAME[cur]}.txt</span></h3>
          <div className="log" ref={pane} aria-live="polite">
            {log.map((l) => <Line key={l.id} text={l.t} onTick={stick} />)}
            {cur === "attic" && <a className="mbtn red" href={FORM} onClick={(e) => e.stopPropagation()}>Sign the guest book</a>}
            {cur === "attic" && <p className="small">Questions? {EVENT.email}</p>}
          </div>
        </section>
      </div>

      <div className={"jump" + (jumping ? " on" : "")} aria-hidden="true"><img src={pic("face")} alt="" /></div>

      {stage === "warn" && (
        <div className="alert-wrap" role="dialog" aria-labelledby="warn-h">
          <div className="win alert-box">
            <h2 className="win-title red"><span>Last chance</span></h2>
            <div className="win-body">
              <div className="alert-row">
                <span className="bang" aria-hidden="true">!</span>
                <div>
                  <h3 id="warn-h">Headphones on. Open every door. Something will notice.</h3>
                  <p>Contains sudden scares, flashing light and loud sound.</p>
                  <button className="mbtn" onClick={() => setScares(!scares)} aria-pressed={scares}>Scares: {scares ? "on" : "off"}</button>
                </div>
              </div>
              <div className="alert-actions">
                <button className="mbtn" onClick={leave}>Turn back</button>
                <button className="mbtn red default" onClick={begin}>Step inside</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
