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

export function XmasBow({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 80 66" aria-hidden="true" focusable="false">
      <g fill="#7d2a35">
        <path d="M37 30 L25 60 L32 56 L35 63 L41 33 Z" />
        <path d="M43 30 L55 60 L48 56 L45 63 L39 33 Z" />
        <path d="M40 27 C31 10 7 5 7 20 C7 33 29 33 40 29 Z" />
        <path d="M40 27 C49 10 73 5 73 20 C73 33 51 33 40 29 Z" />
      </g>
      <g fill="none" stroke="#fbfaf3" strokeOpacity=".35" strokeWidth="1.6" strokeLinecap="round">
        <path d="M34 25 C27 15 15 13 14 20" />
        <path d="M46 25 C53 15 65 13 66 20" />
      </g>
      <ellipse cx="40" cy="28" rx="6.5" ry="6" fill="#943f56" />
      <ellipse cx="38.6" cy="26.4" rx="2.2" ry="1.6" fill="#fbfaf3" fillOpacity=".35" />
    </svg>
  );
}
