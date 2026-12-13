import { Clock, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { INSTAGRAM_URL, WHATSAPP_URL } from "../config.js";
import BrandMark from "./BrandMark.jsx";

const MAPS_URL = "https://www.google.com/maps/search/?api=1&query=3%20de%20Febrero%2085%2C%20Concepci%C3%B3n%20del%20Uruguay%2C%20Entre%20R%C3%ADos%2C%20Argentina";
const RAFAELA_PORTFOLIO_URL = "https://rafaelasanna.com";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-info">
        <BrandMark variant="flower" className="footer-flower-detail" />
        <strong>Flor de Postre</strong>
        <p>Pastelería, desayunos y catering artesanal.</p>
        <a className="footer-address" href={MAPS_URL} target="_blank" rel="noreferrer">
          <MapPin size={15} />
          <span>3 de Febrero 85</span>
        </a>
      </div>

      <div className="footer-hours" aria-label="Horarios de atención">
        <div className="footer-hours-title">
          <Clock size={15} />
          <strong>Horarios</strong>
        </div>
        <div className="footer-schedule">
          <p>
            <span>Lunes a Viernes</span>
            07:30 a 13:00<br />
            16:00 a 20:00
          </p>
          <p>
            <span>Sábados</span>
            09:00 a 13:30<br />
            16:00 a 20:00
          </p>
        </div>
      </div>

      <div className="footer-links">
        <a className="footer-social-link footer-social-link--instagram" href={INSTAGRAM_URL} target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram">
          <span className="footer-social-icon footer-social-icon--instagram" aria-hidden="true" />
        </a>
        <a className="footer-social-link footer-social-link--whatsapp" href={`${WHATSAPP_URL}?text=Hola%20Flor%20de%20postre%2C%20les%20queria%20consultar%20por..`} target="_blank" rel="noreferrer" aria-label="WhatsApp" title="WhatsApp">
          <span className="footer-social-icon footer-social-icon--whatsapp" aria-hidden="true" />
        </a>
      </div>

      <nav className="footer-legal" aria-label="Enlaces legales">
        <Link to="/terminos-y-condiciones">Términos y condiciones</Link>
        <span aria-hidden="true">·</span>
        <Link to="/politicas-de-privacidad">Políticas de privacidad</Link>
      </nav>

      <p className="footer-credits">
        Diseño & desarrollo web ·{" "}
        <a href={RAFAELA_PORTFOLIO_URL} target="_blank" rel="noopener noreferrer">
          Rafaela Sanna
        </a>
      </p>
    </footer>
  );
}

export default Footer;
