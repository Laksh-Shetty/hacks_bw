import { useEffect, useRef, useState } from "react";
import Retro from "./Retro.jsx";
import { EVENT, FORM, STEPS, STILLS } from "./data.js";

const LINKS = [["Warning", "#warning"], ["Survive", "#survive"], ["Photos", "#photographs"], ["Facts", "#facts"]];
const pic = (k) => `${import.meta.env.BASE_URL}img/mac-${k}.png`;

function MenuBar({ onEnter }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="mb">
      <a href="#top" onClick={() => setOpen(false)}><span className="apple" aria-hidden="true" />TSEC HACKS</a>
      <nav className={"links" + (open ? " open" : "")} aria-label="Main">
        {LINKS.map(([t, h]) => <a key={h} href={h} onClick={() => setOpen(false)}>{t}</a>)}
      </nav>
      <span className="spacer" />
      <button className="burger" aria-expanded={open} onClick={() => setOpen(!open)}>Menu</button>
      <button className="go" onClick={onEnter}>Enter the village</button>
    </header>
  );
}

function Hero({ onEnter }) {
  return (
    <section className="hero" id="top" aria-labelledby="hero-h">
      <div className="win">
        <h2 className="win-title red"><span>TSEC HACKS</span></h2>
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="presents">CodeCell presents</p>
            <h1 id="hero-h">
              <span className="dont">DON'T GO</span>
              <span className="sub">to the village.</span>
            </h1>
            <div className="hero-actions">
              <a className="mbtn red big" href="#warning">Why not?</a>
              <button className="mbtn big" onClick={onEnter}>I'm going anyway</button>
            </div>
          </div>
          <figure className="beast" aria-label="An antlered shape watching from the pines">
            <div className="beast-frame">
              <img src={pic("beast")} alt="" width="640" height="480" />
              <i className="eye l" /><i className="eye r" />
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}

function Photos() {
  const rail = useRef();
  // circular: past the last photograph it loops to the first, and back
  const step = (d) => {
    const r = rail.current, max = r.scrollWidth - r.clientWidth;
    if (d > 0 && r.scrollLeft >= max - 80) r.scrollTo({ left: 0, behavior: "smooth" });
    else if (d < 0 && r.scrollLeft <= 6) r.scrollTo({ left: max, behavior: "smooth" });
    else r.scrollBy({ left: d * r.clientWidth * 0.8, behavior: "smooth" });
  };
  return (
    <section className="block" id="photographs" aria-labelledby="ph-h">
      <div className="win">
        <h2 className="win-title"><span>Photographs</span></h2>
        <div className="win-body">
          <h3 id="ph-h" className="h">Photographs from the village</h3>
          <p className="lede">Taken by the last team. The camera was recovered. The team was not asked about it.</p>
        </div>
        <ul className="rail" ref={rail} tabIndex={0} aria-label="Photographs">
          {STILLS.map((s) => (
            <li key={s.img}>
              <figure>
                <div className="shot"><img src={pic(s.img)} alt="" width="640" height="363" /></div>
                <figcaption>{s.cap}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <div className="rail-bar">
          <button className="mbtn sq" aria-label="Previous photograph" onClick={() => step(-1)}><i className="tri l" /></button>
          <button className="mbtn sq" aria-label="Next photograph" onClick={() => step(1)}><i className="tri r" /></button>
        </div>
      </div>
    </section>
  );
}

export default function Home({ onEnter }) {
  return (
    <div className="home">
      <MenuBar onEnter={onEnter} />
      <main className="page">
        <Hero onEnter={onEnter} />

        <section className="block" id="warning" aria-labelledby="w-h">
          <div className="win">
            <h2 className="win-title"><span>Read me first</span></h2>
            <div className="win-body">
              <h3 id="w-h" className="h">Someone left a note on the road</h3>
              <p className="lede">Read it before you decide. The pack on the left is what you would take with you.</p>
            </div>
          </div>
          <div className="gap" />
          <Retro onEnter={onEnter} />
        </section>

        <section className="block" id="survive" aria-labelledby="s-h">
          <div className="win">
            <h2 className="win-title"><span>Survive</span></h2>
            <div className="win-body">
              <h3 id="s-h" className="h"><span className="r">To survive the night,</span> you must</h3>
            </div>
          </div>
          <ol className="steps">
            {STEPS.map((s) => (
              <li key={s.n} className="win">
                <h4 className="win-title"><span>Step {s.n}</span></h4>
                <div className="win-body">
                  <h5>{s.head}</h5>
                  <p>{s.text}</p>
                  {s.act && (s.act[1] === "form"
                    ? <a className="mbtn" href={FORM}>{s.act[0]}</a>
                    : <button className="mbtn red" onClick={onEnter}>{s.act[0]}</button>)}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <Photos />

        <section className="block facts" id="facts" aria-labelledby="f-h">
          <article className="win info">
            <h2 className="win-title"><span>Get Info: TSEC Hacks</span></h2>
            <div className="win-body">
              <p className="who">CodeCell, TSEC presents</p>
              <p className="prod">A TSEC HACKS production</p>
              <dl>
                <div><dt>When</dt><dd>{EVENT.when}</dd></div>
                <div><dt>Where</dt><dd>{EVENT.where}</dd></div>
                <div><dt>Format</dt><dd>24 hours, no internet</dd></div>
                <div><dt>Who</dt><dd>Students from any college, in teams of 2 to 4</dd></div>
                <div><dt>Cost</dt><dd>Free, food included</dd></div>
                <div><dt>Hosted by</dt><dd>{EVENT.host}</dd></div>
              </dl>
            </div>
          </article>
          <article className="win alert">
            <h2 className="win-title red"><span>Warning</span></h2>
            <div className="win-body">
              <div className="alert-row">
                <span className="bang" aria-hidden="true">!</span>
                <div>
                  <h3 id="f-h" className="h sm">You read it. You're still here.</h3>
                  <p>Contains sudden scares, flashing light and loud sound. You can switch them off once you are inside.</p>
                </div>
              </div>
              <div className="alert-actions"><button className="mbtn red big" onClick={onEnter}>Enter the village</button></div>
            </div>
          </article>
        </section>
      </main>

      <footer className="foot">
        <p>© 2027 CodeCell, TSEC. All rights reserved by whatever lives in the village.</p>
        <p>Questions? <a href={`mailto:${EVENT.email}`}>{EVENT.email}</a></p>
      </footer>
    </div>
  );
}
