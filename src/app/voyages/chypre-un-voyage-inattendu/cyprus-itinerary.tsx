import { useRef, useState, type MouseEventHandler } from "react";
import { X } from "lucide-react";
import { cyprusPanelLinks, cyprusPlaces, cyprusTransfers, opensPlacePanel } from "./itinerary-data";
import { cyprusCoastline } from "./cyprus-map-geography";
import shared from "../la-grande-boucle-de-l-ouest/itinerary-map.module.css";
import styles from "./itinerary-map.module.css";

export default function CyprusItinerary({ onNavigate }: {
  onNavigate: MouseEventHandler<HTMLAnchorElement>;
}) {
  const [selectedPlace, setSelectedPlace] = useState<(typeof cyprusPlaces)[number] | null>(null);
  const pin = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const hotel = cyprusPlaces.find((place) => place.key === "carina-hotel")!.position;
  const beach = cyprusPlaces.find((place) => place.key === "nissi-beach")!.position;

  function closePanel() {
    setSelectedPlace(null);
    pin.current?.focus({ preventScroll: true });
  }

  return <div className={styles.detail} onKeyDown={(event) => {
    if (event.key === "Escape" && selectedPlace) {
      event.preventDefault();
      closePanel();
    }
  }}>
    <div className={styles.detailFrame}>
      {/* Same aspect ratio for the SVG and its HTML overlay: no letterbox offset. */}
      <div className={styles.islandCanvas}>
        <svg viewBox="0 0 900 562.5" className={styles.island} role="img" aria-labelledby="cyprus-detail-title cyprus-detail-description">
          <title id="cyprus-detail-title">Notre séjour à Chypre</title>
          <desc id="cyprus-detail-description">Les repères ouvrent le récit. Les traits et les flèches indiquent des liaisons schématiques. L’étape 06 représente l’aller-retour d’Ayia Napa à Famagouste et Varosha via Deryneia. Le pointillé bleu indique la promenade à pied de l’étape 05 jusqu’à Nissi Beach. À l’étape 07, les flèches indiquent la voiture et les tirets violets la sortie en bateau. À l’étape 08, la flèche relie Ayia Napa à Nicosie.</desc>
          <defs>
            <marker id="cyprus-transfer-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M2 2L7 5L2 8" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </marker>
          </defs>
          <path d={cyprusCoastline} className={styles.coastline} />
          <g className={shared.route} aria-hidden="true">
            {cyprusTransfers.map((transfer) => {
              const from = cyprusPlaces.find((place) => place.key === transfer.from)!.position;
              const to = cyprusPlaces.find((place) => place.key === transfer.to)!.position;
              if (transfer.boating) {
                return <path key={transfer.key} data-transfer={transfer.key} className={styles.boating}
                  d={`M${from.x},${from.y}Q${to.x + 23},${from.y + 4} ${to.x},${to.y}Q${to.x + 35},${from.y + 12} ${from.x},${from.y}`} />;
              }
              // Passer sous les libellés de Famagouste et Deryneia, y compris sur tablette.
              if (transfer.key === "ayia-napa-nicosie") {
                return <path key={transfer.key} data-transfer={transfer.key}
                  d={`M${from.x},${from.y} Q580,350 540,348 Q440,343 ${to.x},${to.y}`}
                  markerMid="url(#cyprus-transfer-arrow)" />;
              }
              // Terminer la flèche avant le repère, pour garder le sens visible.
              return <path key={transfer.key} data-transfer={transfer.key} className={transfer.walking ? styles.walking : undefined}
                d={`M${from.x},${from.y}L${from.x + (to.x - from.x) * 0.7},${from.y + (to.y - from.y) * 0.7}L${to.x},${to.y}`}
                markerMid={transfer.walking || transfer.roundTrip ? undefined : "url(#cyprus-transfer-arrow)"} />;
            })}
          </g>
          <g aria-hidden="true">
            <text x="390" y="335" className={styles.islandName}>CHYPRE</text>
            <text x="490" y="520" className={styles.sea}>Méditerranée</text>
          </g>
        </svg>
        {cyprusPlaces.filter((place) => place.key !== "nissi-beach").map((place) => {
          const links = cyprusPanelLinks.filter((link) => link.placeKey === place.key);
          const marker = <>
            <span className={styles.pin} aria-hidden="true" />
            <span className={styles.pinLabel}>{place.key === "carina-hotel" ? "Ayia Napa" : place.name}</span>
          </>;
          return <div key={place.key} className={styles.place} data-place={place.key}
            style={{ left: `${place.position.x / 9}%`, top: `${place.position.y / 5.625}%` }}>
            {!opensPlacePanel(place.key, links.length) ? (
              <a className={styles.paphos} href={`#${links[0].anchor}`} onClick={onNavigate}>{marker}</a>
            ) : <button type="button" className={styles.paphos}
              aria-label={`${place.name} : voir les étapes`}
              aria-expanded={selectedPlace === place}
              aria-controls={selectedPlace === place ? "cyprus-step-panel" : undefined}
              onClick={(event) => {
                pin.current = event.currentTarget;
                setSelectedPlace(place);
                requestAnimationFrame(() => panel.current?.focus({ preventScroll: true }));
              }}>
              {marker}
            </button>}
          </div>;
        })}
      </div>
      {selectedPlace && <div className={`${shared.overlay} ${styles.detailOverlay}`} onClick={(event) => {
        if (event.target === event.currentTarget) closePanel();
      }}>
        <div id="cyprus-step-panel" ref={panel} tabIndex={-1}
          role="dialog" aria-labelledby="cyprus-step-panel-title" className={`${shared.panel} ${styles.stepPanel}`}>
          <div className={shared.panelHeader}>
            <h3 id="cyprus-step-panel-title">{selectedPlace.name}</h3>
            <button type="button" onClick={closePanel} aria-label="Fermer le panneau des étapes"><X size={18} /></button>
          </div>
          <ul className={`${shared.placeList} ${styles.compactLinks}`}>
            {cyprusPanelLinks.filter((link) => link.placeKey === selectedPlace.key).map((link) => <li key={link.key}>
              <a href={`#${link.anchor}`} onClick={(event) => {
                if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) setSelectedPlace(null);
                onNavigate(event);
              }}><span>{link.label}</span><span aria-hidden="true">↗</span></a>
            </li>)}
          </ul>
        </div>
      </div>}
    </div>
    <div className={styles.detailCaption}>
      <div className={styles.walkingDetail}>
        <svg viewBox={`${beach.x - 1} ${beach.y - 1} ${hotel.x - beach.x + 2} 2`} width="92" height="32"
          role="img" aria-label="Liaison piétonne schématique du Carina Hotel Apartment à Nissi Beach">
          <path d={`M${hotel.x},${hotel.y}L${beach.x},${beach.y}`} className={styles.walkingPreview} />
          <circle cx={hotel.x} cy={hotel.y} r=".18" />
          <circle cx={beach.x} cy={beach.y} r=".18" />
        </svg>
        <span>Carina Hotel Apartment → Nissi Beach</span>
      </div>
      <p>Étape 05 · Flèches pour les liaisons en voiture, pointillé bleu pour la promenade jusqu’à Nissi Beach.</p>
      <p>Étape 06 · Aller-retour schématique Ayia Napa ↔ Deryneia ↔ Famagouste – Varosha, en voiture, en taxi et à pied.</p>
      <p>Étape 07 · Flèches pour la voiture (Ayia Napa → Protaras → Lefkara → Ayia Napa), tirets violets pour la sortie en bateau (tracé schématique au départ de Protaras).</p>
      <p>Étape 08 · En voiture : Ayia Napa → Nicosie.</p>
      <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Fond : Natural Earth · 1:10m</a>
    </div>
  </div>;
}
