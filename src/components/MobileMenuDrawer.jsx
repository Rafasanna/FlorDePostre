import { useEffect } from "react";
import { Link } from "react-router-dom";
import { X, ChevronRight } from "lucide-react";
import BrandMark from "./BrandMark.jsx";
import { FLOR_DE_CLUB } from "../config.js";

function MobileMenuDrawer({ isOpen, onClose }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const navItemStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 12px',
    borderBottom: '1px solid color-mix(in srgb, var(--color-rose-old) 30%, transparent)',
    color: 'var(--cocoa)',
    textDecoration: 'none',
    fontSize: '1.1rem',
    cursor: 'var(--cursor-pointer)'
  };

  const navItems = [
    { label: "Tortas Personalizadas", to: "/tortas-personalizadas" },
    { label: "Postres", to: "/postres" },
    { label: "Desayunos", to: "/desayunos" },
    { label: "Nuestro Catering", to: "/catering" },
    ...(FLOR_DE_CLUB.active ? [{ label: "Flor de Club", to: "/#flor-de-club" }] : []),
    { label: "Cómo pedir", to: "/como-pedir" },
    { label: "Sobre Flor de Postre", to: "/sobre" }
  ];

  return (
    <>
      <div 
        className={`cart-overlay ${isOpen ? 'open' : ''}`} 
        onClick={onClose}
        aria-hidden="true"
        style={{ zIndex: 1200 }} // Asegurar que esté sobre todo
      />

      <div className={`cart-drawer mobile-menu-drawer ${isOpen ? 'open' : ''}`} style={{ zIndex: 1250 }} role="dialog" aria-label="Menú principal" inert={!isOpen}>
        <div className="cart-header">
          <div className="mobile-menu-heading">
            <span>Flor de Postre</span>
            <Link className="mobile-menu-title-link" to="/" onClick={onClose}>
              <h2 className="mobile-menu-title">
                Menú
                <BrandMark variant="flower" className="mobile-menu-title-flower" />
              </h2>
            </Link>
          </div>
          <button className="icon-button close-btn" type="button" onClick={onClose} aria-label="Cerrar menú">
            <X size={20} />
          </button>
        </div>

        <div className="cart-items" style={{ padding: '16px 24px' }}>
          <nav style={{ display: 'flex', flexDirection: 'column' }}>
            {navItems.map((item) => (
              <Link className="mobile-menu-nav-item" key={item.to} style={navItemStyle} to={item.to} onClick={onClose}>
                <span>{item.label}</span>
                <ChevronRight size={18} />
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </>
  );
}

export default MobileMenuDrawer;
