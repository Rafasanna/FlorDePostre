import { CHRISTMAS_SEASON, WHATSAPP_URL } from "../config.js";

const isChristmasSeason = () => {
  if (!CHRISTMAS_SEASON.active) return false;
  const today = new Date();
  const until = new Date(`${CHRISTMAS_SEASON.until}T23:59:59-03:00`);
  return today <= until;
};

// Jagged "torn paper" edge, generated once (deterministic) so it doesn't change between renders.
const tornEdge = (() => {
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const top = [];
  const bottom = [];
  for (let x = 0; x <= 100; x += 2.5) {
    top.push(`${x}% ${(rnd() * 14).toFixed(1)}px`);
    bottom.push(`${100 - x}% calc(100% - ${(rnd() * 14).toFixed(1)}px)`);
  }
  return `polygon(${[...top, ...bottom].join(", ")})`;
})();

function ChristmasPattern() {
  return (
    <svg aria-hidden="true" className="xmas-pattern" focusable="false">
      <defs>
        <pattern id="xmas-icons" width="232" height="150" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.3">
            {/* tree with bows */}
            <g transform="translate(18 12) scale(0.72)">
              <path d="M30 6 L6 70 Q30 78 54 70 Z" />
              <path d="M18 34 q4 -4 8 0 q4 -4 8 0 M14 52 q5 -4 10 0 q5 -4 10 0 q5 -4 10 0" />
              <path d="M27 78 v8 h6 v-8" />
              <path d="M30 0 l2 4 4 1 -3 3 1 4 -4 -2 -4 2 1 -4 -3 -3 4 -1 z" fill="currentColor" />
            </g>
            {/* bow */}
            <g transform="translate(120 20) scale(0.8)">
              <path d="M24 12 C10 0 0 6 6 16 C10 22 20 16 24 12 C28 16 38 22 42 16 C48 6 38 0 24 12 Z" />
              <path d="M22 14 L14 34 M26 14 L34 34" />
            </g>
            {/* wreath */}
            <g transform="translate(176 84) scale(0.75)">
              <circle cx="26" cy="26" r="24" strokeDasharray="2 4" />
              <circle cx="26" cy="26" r="15" />
              <path d="M20 4 q6 -6 12 0 M26 -1 v6" />
            </g>
            {/* ornament */}
            <g transform="translate(86 92) scale(0.8)">
              <circle cx="20" cy="24" r="18" />
              <path d="M4 18 Q20 26 36 18 M3 28 Q20 36 37 28" />
              <rect x="16" y="2" width="8" height="5" rx="1" />
            </g>
          </g>
          <g fill="currentColor">
            <circle cx="70" cy="36" r="1.8" />
            <circle cx="196" cy="34" r="1.6" />
            <circle cx="40" cy="128" r="1.6" />
            <path d="M160 70 l1.4 3 3.2 .4 -2.3 2.3 .5 3.2 -2.8 -1.5 -2.8 1.5 .5 -3.2 -2.3 -2.3 3.2 -.4 z" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#xmas-icons)" />
    </svg>
  );
}

function ChristmasBanner({ onOpenMenu }) {
  if (!isChristmasSeason()) return null;
  const whatsappHref = `${WHATSAPP_URL}?text=${encodeURIComponent(CHRISTMAS_SEASON.whatsappMessage)}`;

  return (
    <section className="xmas-banner" aria-labelledby="xmas-banner-title">
      <div className="xmas-banner__card">
        <ChristmasPattern />
        <div className="xmas-banner__paper" style={{ clipPath: tornEdge }}>
          <p className="xmas-banner__eyebrow">Navidad en Flor de Postre</p>
          <h2 className="xmas-banner__title" id="xmas-banner-title">
            Pedidos navideños abiertos
          </h2>
          <p className="xmas-banner__text">
            Agendá tu pedido hasta el <strong>martes 22</strong> para Navidad y hasta el <strong>martes 29</strong> para Año Nuevo.
            Retirás el 24 o el 31 hasta las 14&nbsp;h.
          </p>
          <div className="xmas-banner__actions">
            <a className="xmas-banner__cta" href={whatsappHref} rel="noopener noreferrer" target="_blank">
              Agendá tu pedido
            </a>
            {onOpenMenu && (
              <button className="xmas-banner__link" type="button" onClick={onOpenMenu}>
                Ver menú navideño
              </button>
            )}
          </div>
          <p className="xmas-banner__note">Con una seña del 50%</p>
        </div>
      </div>
    </section>
  );
}

export default ChristmasBanner;
