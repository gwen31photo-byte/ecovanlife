"use client";

import { useRef, useState, type MouseEvent } from "react";
import { X } from "lucide-react";
import CyprusItinerary from "./cyprus-itinerary";
import local from "./itinerary-map.module.css";
import MobileItinerary from "./mobile-itinerary";
import { countries } from "./trip-map-geography";
import styles from "../la-grande-boucle-de-l-ouest/itinerary-map.module.css";
import { points, regions, stops, routeSegments, cyprusSteps } from "./itinerary-data";
const chronology = stops;

export default function ItineraryMap() {
  const [view, setView] = useState<"overview" | "cyprus">("overview");
  const [selection, setSelection] = useState<(typeof regions)[number] | null>(null);
  const viewToggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLButtonElement | null>(null);

  function jumpToStep(event: MouseEvent<HTMLAnchorElement | SVGAElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
      event.ctrlKey || event.shiftKey || event.altKey) return;
    const hash = event.currentTarget.getAttribute("href");
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (!target) return;

    event.preventDefault();
    if (window.location.hash !== hash) {
      window.history.pushState(null, "", hash);
    }
    const scrollStyles = [document.documentElement, document.body].map((element) => ({
      style: element.style,
      value: element.style.getPropertyValue("scroll-behavior"),
      priority: element.style.getPropertyPriority("scroll-behavior"),
    }));
    try {
      // Disable CSS smooth scrolling before focus and scrolling on mobile too.
      scrollStyles.forEach(({ style }) => style.setProperty("scroll-behavior", "auto", "important"));
      // Preserve keyboard navigation to the destination without another scroll.
      const tabIndex = target.getAttribute("tabindex");
      if (tabIndex === null) {
        target.setAttribute("tabindex", "-1");
        // Removing tabindex immediately can blur a heading in Chromium.
        target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
      }
      target.focus({ preventScroll: true });
      const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const top = Math.max(0, window.scrollY + target.getBoundingClientRect().top - offset);
      window.scrollTo({ top, left: window.scrollX, behavior: "auto" });
    } finally {
      scrollStyles.forEach(({ style, value, priority }) => {
        if (value) style.setProperty("scroll-behavior", value, priority);
        else style.removeProperty("scroll-behavior");
      });
    }
  }


  function closePanel() {
    setSelection(null);
    returnFocus.current?.focus({ preventScroll: true });
  }

  return (
    <div className={`${styles.map} ${local.map}`}>
      <div className={local.toolbar}>
        <p aria-live="polite">{view === "overview" ? "Notre voyage" : "Explorer Chypre"}</p>
        <button ref={viewToggle} type="button" aria-controls="chypre-map-view" onClick={() => {
          setSelection(null);
          setView(view === "overview" ? "cyprus" : "overview");
        }}>{view === "overview" ? "🔎 Explorer Chypre" : "← Vue générale"}</button>
      </div>
      <nav className={local.chapterIndex} aria-label="Sommaire du carnet">
        <ol>
          <li><a href="#etape-1-title" onClick={jumpToStep}>01 · Manchester</a></li>
          {cyprusSteps.map((step) => <li key={step.key}>
            <a href={`#${step.anchor}`} onClick={jumpToStep}>{step.chapter} · {step.title}</a>
          </li>)}
        </ol>
      </nav>
      <div id="chypre-map-view" className={local.mapView}>
        {view === "cyprus" ? <CyprusItinerary onNavigate={jumpToStep} /> : <div className={local.overview}>
          <div className={styles.frame} onKeyDown={(event) => {
            if (event.key === "Escape" && selection) { event.preventDefault(); closePanel(); }
          }}>
            <svg preserveAspectRatio="none" viewBox="250 100 1200 750" className={styles.svg} role="img" aria-labelledby="chypre-map-title chypre-map-description">
              <title id="chypre-map-title">De Toulouse à Paphos, en passant par Manchester</title>
              <desc id="chypre-map-description">Liaisons aériennes indicatives de Toulouse à Manchester, puis à Paphos. Toulouse mène directement au récit et Manchester propose deux passages ; Paphos ouvre la carte détaillée de Chypre, avec Cape Aspro, le monastère de Kykkos et Throni.</desc>
              <defs>
                <marker id="chypre-map-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                  <path d="M2 2L7 5L2 8" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </marker>
              </defs>
              <g className={styles.geography} aria-hidden="true">
                {countries.map((country) => <path key={country.name} d={country.path} />)}
                <text x="650" y="470" className={styles.country}>FRANCE</text>
                <text x="570" y="160" className={styles.region}>Royaume-Uni</text>
                <text x="900" y="740" className={styles.sea}>Méditerranée</text>
                <text x="1220" y="730" className={styles.region}>Chypre</text>
              </g>
              <g className={styles.route} aria-hidden="true">
                {routeSegments.map((segment) => <g key={segment.key}>
                  <path d={segment.path} />
                  {segment.arrow && <path d={segment.arrow} markerEnd="url(#chypre-map-arrow)" />}
                </g>)}
              </g>
            </svg>
            {regions.map((region) => {
              const point = points.find((point) => point.key === region.point)!;
              const className = `${styles.landmark} ${region.side === "left" ? styles.labelLeft : styles.labelRight}`;
              const position = { left: `${(point.x - 250) / 12}%`, top: `${(point.y - 100) / 7.5}%` };
              const links = stops.filter((stop) => region.keys.includes(stop.key));
              const opensIsland = region.point === "paphos";
              const marker = <><span className={styles.pin} aria-hidden="true" />
                <span className={`${styles.landmarkLabel} ${opensIsland ? local.zoomLabel : ""}`}>
                  {region.name}{opensIsland && <span className={local.zoomIcon} aria-hidden="true">🔎</span>}
                </span></>;
              if (!opensIsland && links.length === 1) {
                return <a key={region.name} className={`${className} ${local.directMarker}`} style={position}
                  href={`#${links[0].anchor}`} onClick={jumpToStep}>{marker}</a>;
              }
              return <button key={region.name} type="button" className={className} style={position}
                aria-label={region.point === "paphos" ? "Paphos : explorer Chypre" : `${region.name} : voir les lieux et les étapes`}
                aria-expanded={region.point === "paphos" ? undefined : selection === region}
                aria-controls={region.point === "paphos" ? "chypre-map-view" : selection === region ? "chypre-place-panel" : undefined}
                onClick={(event) => {
                  if (region.point === "paphos") {
                    setSelection(null);
                    setView("cyprus");
                    requestAnimationFrame(() => viewToggle.current?.focus({ preventScroll: true }));
                    return;
                  }
                  returnFocus.current = event.currentTarget;
                  setSelection(region);
                  requestAnimationFrame(() => panel.current?.focus({ preventScroll: true }));
                }}>{marker}</button>;
            })}
            {selection && <div className={styles.overlay} onClick={(event) => { if (event.target === event.currentTarget) closePanel(); }}>
              <div id="chypre-place-panel" ref={panel} tabIndex={-1} role="dialog" aria-labelledby="chypre-place-title" className={styles.panel}>
                <div className={styles.panelHeader}>
                  <div><p>AU FIL DU VOYAGE</p><h3 id="chypre-place-title">{selection.name}</h3></div>
                  <button type="button" aria-label="Fermer la fenêtre de région" onClick={closePanel}><X size={18} /></button>
                </div>
                <ul className={styles.placeList}>
                  {chronology.filter((visit) => selection.keys.includes(visit.key)).map((visit, index) => <li key={`${visit.anchor}-${index}`}>
                    <a href={`#${visit.anchor}`} onClick={(event) => {
                      if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) setSelection(null);
                      jumpToStep(event);
                    }}>{visit.name}<span aria-hidden="true"> ↗</span></a>
                  </li>)}
                </ul>

              </div>
            </div>}
          </div>
          <div className={styles.caption}>
            <a href="https://www.naturalearthdata.com/" className={styles.credit} target="_blank" rel="noreferrer">Fond : Natural Earth</a>
          </div>
        </div>}
      </div>
      <MobileItinerary onNavigate={jumpToStep} />
    </div>
  );
}
