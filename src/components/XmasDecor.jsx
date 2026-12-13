// Detalles navideños chiquitos para el inicio (solo en temporada).

export function XmasTrees({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 56 46" aria-hidden="true" focusable="false">
      <g fill="var(--color-sage, #a9b48f)">
        <path d="M20 8 L29 21 H25 L33 34 H7 L15 21 H11 Z" />
        <path d="M43 20 L49 29 H46.5 L52 38 H34 L39.5 29 H37 Z" />
      </g>
      <g fill="#8a6a5a">
        <rect x="18.4" y="34" width="3.2" height="6" rx="1" />
        <rect x="41.6" y="38" width="2.8" height="4.5" rx="1" />
      </g>
      <g fill="#943f56">
        <path d="M20 1.2 l1.5 3.1 3.4.4-2.5 2.3.7 3.3-3.1-1.7-3.1 1.7.7-3.3-2.5-2.3 3.4-.4z" />
        <circle cx="16" cy="27" r="1.4" />
        <circle cx="24" cy="23" r="1.3" />
        <circle cx="22" cy="30" r="1.4" />
        <circle cx="45.5" cy="33" r="1.2" />
      </g>
    </svg>
  );
}
