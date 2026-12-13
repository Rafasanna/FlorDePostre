// Celular de Flor de Postre. Para wa.me se usa el formato internacional sin +, espacios ni guiones.
export const FLOR_DE_POSTRE_PHONE = "3442667650";
export const FLOR_DE_POSTRE_WHATSAPP_PHONE = `549${FLOR_DE_POSTRE_PHONE}`;
export const WHATSAPP_URL = `https://wa.me/${FLOR_DE_POSTRE_WHATSAPP_PHONE}`;
export const INSTAGRAM_URL = "https://www.instagram.com/flordepostre.ok/";

// Temporada navideña: el banner se muestra hasta esta fecha (inclusive) y después se oculta solo.
// Para apagarlo antes, poné `active: false`.
export const CHRISTMAS_SEASON = {
  active: true,
  until: "2026-12-31",
  whatsappMessage: "Hola! Quiero agendar un pedido navideño 🎄",
  // Frases que se suman a la barra que se mueve (arriba del header) durante la temporada.
  barMessages: [
    "🎄 Pedidos navideños abiertos",
    "Navidad: pedí hasta el martes 22",
    "Año Nuevo: pedí hasta el martes 29",
    "Retirás el 24 o el 31 hasta las 14 h",
    "Seña del 50% por WhatsApp o en el local",
  ],
};

export const isChristmasSeason = (now = new Date()) => {
  if (!CHRISTMAS_SEASON.active) return false;
  return now <= new Date(`${CHRISTMAS_SEASON.until}T23:59:59-03:00`);
};

// Flor de Club: subí el video a public/videos/flor-de-club.mp4 (vertical, 9:16).
// Mientras no exista, el banner muestra la tarjeta ilustrada de Flor de Club.
export const FLOR_DE_CLUB = {
  active: true,
  video: "/videos/flor-de-club.mp4",
  poster: "/videos/flor-de-club-poster.jpg",
  whatsappMessage: "Hola! Quiero consultar mis puntos de Flor de Club 🌸",
};
