import { useEffect, useState } from "react";
import { FLOR_DE_CLUB, WHATSAPP_URL } from "../config.js";

// Illustrated card used while there is no video (or if it fails to load).
function ClubPoster() {
  return (
    <div className="club-poster" aria-hidden="true">
      <svg className="club-poster__frame" viewBox="0 0 300 220" preserveAspectRatio="xMidYMid meet">
        <path
          d="M40 40 Q70 40 82 22 Q150 6 218 22 Q230 40 260 40 Q262 70 286 84 Q292 110 286 136 Q262 150 260 180 Q230 180 218 198 Q150 214 82 198 Q70 180 40 180 Q38 150 14 136 Q8 110 14 84 Q38 70 40 40 Z"
          fill="#fdfaf2"
          stroke="#ecd3d6"
          strokeWidth="2"
        />
        <path
          d="M50 50 Q76 50 88 34 Q150 20 212 34 Q224 50 250 50 Q252 76 272 88 Q277 110 272 132 Q252 144 250 170 Q224 170 212 186 Q150 200 88 186 Q76 170 50 170 Q48 144 28 132 Q23 110 28 88 Q48 76 50 50 Z"
          fill="none"
          stroke="#f1dfe1"
          strokeWidth="1.4"
        />
      </svg>
      <p className="club-poster__name">
        <span>Flor de</span>
        <span>Club</span>
      </p>
    </div>
  );
}

function FlorDeClubBanner() {
  const [videoFailed, setVideoFailed] = useState(!FLOR_DE_CLUB.video);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(query.matches);
  }, []);

  if (!FLOR_DE_CLUB.active) return null;
  const whatsappHref = `${WHATSAPP_URL}?text=${encodeURIComponent(FLOR_DE_CLUB.whatsappMessage)}`;

  return (
    <section className="club-banner" aria-labelledby="club-banner-title" id="flor-de-club">
      <div className="club-banner__card">
        <div className="club-banner__media">
          {videoFailed ? (
            <ClubPoster />
          ) : (
            <video
              autoPlay={!reducedMotion}
              className="club-banner__video"
              controls={reducedMotion}
              loop
              muted
              onError={() => setVideoFailed(true)}
              playsInline
              poster={FLOR_DE_CLUB.poster}
              preload="metadata"
              src={FLOR_DE_CLUB.video}
            />
          )}
        </div>

        <div className="club-banner__panel">
          <p className="club-banner__eyebrow">Programa de fidelización</p>
          <h2 className="club-banner__title" id="club-banner-title">Flor de Club</h2>
          <div className="club-banner__divider" aria-hidden="true">
            <span />
            <svg viewBox="0 0 20 20"><path d="M10 2c1.6 2.4 1.6 4.6 0 6.2C8.4 6.6 8.4 4.4 10 2Zm0 16c-1.6-2.4-1.6-4.6 0-6.2 1.6 1.6 1.6 3.8 0 6.2ZM2 10c2.4-1.6 4.6-1.6 6.2 0C6.6 11.6 4.4 11.6 2 10Zm16 0c-2.4 1.6-4.6 1.6-6.2 0 1.6-1.6 3.8-1.6 6.2 0Z" /></svg>
            <span />
          </div>
          <p className="club-banner__lead">Cada compra suma puntos</p>
          <ul className="club-banner__steps">
            <li><strong>Sumás</strong> 1 punto por cada $1.000 de compra.</li>
            <li><strong>Nosotras</strong> los anotamos con tus compras, no tenés que hacer nada.</li>
            <li><strong>Canjeás</strong> productos de la tabla pagando 50% con dinero y 50% en puntos.</li>
          </ul>
          <a className="club-banner__cta" href={whatsappHref} rel="noopener noreferrer" target="_blank">
            Consultá tus puntos
          </a>
        </div>
      </div>
    </section>
  );
}

export default FlorDeClubBanner;
