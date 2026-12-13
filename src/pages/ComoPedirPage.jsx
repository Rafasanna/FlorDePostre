import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, CakeSlice, CalendarDays, Check, MapPin, MessageCircle, ShoppingBag } from "lucide-react";
import { WHATSAPP_URL } from "../config.js";
import { locations } from "../data/locations.js";

const consultationUrl = `${WHATSAPP_URL}?text=${encodeURIComponent("Hola! Quiero hacer una consulta sobre un pedido 🌸")}`;
const location = locations[0];

const paths = [
  {
    id: "menu", icon: ShoppingBag, tag: "Stock del día", title: "Menú",
    description: "Pastelería y opciones saladas para hoy. Lo agregás al carrito y nos mandás el pedido.",
    points: ["Agregás productos al carrito", "Enviás el pedido por WhatsApp"],
    cta: "Ir al menú", to: "/#menu-diario"
  },
  {
    id: "postres", icon: CalendarDays, tag: "Con fecha", title: "Postres por encargue",
    description: "Para un día especial. Elegís el postre, el tamaño y la fecha, y lo reservamos.",
    points: ["Elegís postre, tamaño y fecha", "Te confirmamos la reserva"],
    cta: "Ver postres", to: "/postres"
  },
  {
    id: "tortas", icon: CakeSlice, tag: "Paso a paso", title: "Tortas a medida",
    description: "Armás tu torta como la imaginás: tamaño, bizcochuelo, rellenos y decoración.",
    points: ["La armás en el configurador", "Te confirmamos disponibilidad"],
    cta: "Armar mi torta", to: "/tortas-personalizadas"
  }
];

const steps = [
  ["Armás tu pedido", "Desde la web o en el local."],
  ["Nos llega por WhatsApp", "Con todo el detalle, listo para enviar."],
  ["Te confirmamos", "Disponibilidad, fecha y detalles del encargo."],
  ["Retirás o te lo enviamos", "Lo coordinamos con vos."]
];

const scrollToMenu = () => {
  const scroll = (attempt = 0) => {
    const menu = document.getElementById("menu-diario");
    if (menu) menu.scrollIntoView({ behavior: "smooth", block: "start" });
    else if (attempt < 10) window.setTimeout(() => scroll(attempt + 1), 50);
  };
  window.setTimeout(scroll, 0);
};

function ComoPedirPage() {
  return (
    <section className="section page-section order-guide">
      <header className="order-guide__header">
        <div className="order-guide__intro">
          <Link className="order-guide__back" to="/">
            <ArrowLeft size={16} aria-hidden="true" />Volver al inicio
          </Link>
          <span className="order-guide__script">Así de fácil</span>
          <h1>Cómo pedir</h1>
          <p>Elegí qué querés pedir, armalo desde la web y te lo confirmamos por WhatsApp.</p>
        </div>
        <aside className="order-guide__help">
          <h2>¿Preferís consultarnos?</h2>
          <p>Escribinos y te ayudamos a elegir. Respondemos en horario del local.</p>
          <a href={consultationUrl} target="_blank" rel="noreferrer">
            <MessageCircle size={18} aria-hidden="true" />Escribinos por WhatsApp
          </a>
          <span className="order-guide__help-signoff">¡Te esperamos!</span>
        </aside>
      </header>

      <div className="order-guide__paths">
        <div className="order-guide__section-heading">
          <h2>¿Qué querés pedir?</h2>
          <p>Tres caminos, según lo que necesites.</p>
        </div>
        <div className="order-guide__cards">
          {paths.map(({ id, icon: Icon, tag, title, description, points, cta, to }) => (
            <article className={`order-guide__card order-guide__card--${id}`} key={id}>
              <div className="order-guide__card-top">
                <span className="order-guide__icon"><Icon size={28} strokeWidth={1.7} aria-hidden="true" /></span>
                <span className="order-guide__tag">{tag}</span>
              </div>
              <div className="order-guide__card-content">
                <h3>{title}</h3>
                <p>{description}</p>
                <ul>{points.map((point) => <li key={point}>{point}</li>)}</ul>
                <Link className="order-guide__card-cta" to={to} onClick={id === "menu" ? scrollToMenu : undefined}>
                  {cta}<ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="order-guide__flow">
        <h2>Qué pasa después</h2>
        <ol>
          {steps.map(([title, description], index) => (
            <li key={title}>
              <div className="order-guide__step-marker">
                <span className={`order-guide__step-circle order-guide__step-circle--${index + 1}`}>
                  {index === 3 ? <Check size={20} strokeWidth={2.2} aria-hidden="true" /> : index + 1}
                </span>
                {index < steps.length - 1 && <span className="order-guide__step-line" aria-hidden="true" />}
              </div>
              <div className="order-guide__step-copy">
                <strong>{title}</strong>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="order-guide__pickup">
        <div className="order-guide__pickup-place">
          <span className="order-guide__pickup-icon"><MapPin size={24} aria-hidden="true" /></span>
          <div>
            <h2>Retirás en {location.direccion}</h2>
            <p>{location.ciudad}</p>
          </div>
        </div>
        <div className="order-guide__pickup-hours">
          {location.horarios.map((schedule) => (
            <div className="order-guide__pickup-schedule" key={schedule.dias}>
              <strong>{schedule.dias}</strong>
              <span>{schedule.franjas.join(" · ")}</span>
            </div>
          ))}
        </div>
        <span className="order-guide__pickup-signoff">¡Te esperamos!</span>
      </div>
    </section>
  );
}

export default ComoPedirPage;
