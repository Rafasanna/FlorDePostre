import { useState, useEffect } from "react";
import { INSTAGRAM_URL, isChristmasSeason } from "../config.js";
import { XmasTrees } from "./XmasDecor.jsx";
import BrandMark from "./BrandMark.jsx";
import { isSummerSeason } from "../../shared/summer.js";

const regularCarouselImages = [
  "/images/home-carousel/home-1.jpg",
  "/images/home-carousel/home-2.jpg",
  "/images/home-carousel/home-3.jpg",
  "/images/home-carousel/home-4.jpg",
  "/images/home-carousel/home-5.jpg",
  "/images/home-carousel/home-6.jpg",
  "/images/home-carousel/home-7.jpg",
  "/images/home-carousel/home-8.jpg",
  "/images/home-carousel/home-9.jpg",
  "/images/home-carousel/home-10.jpg",
  "/images/home-carousel/home-11.jpg",
  "/images/home-carousel/home-12.jpg",
  "/images/home-carousel/home-13.jpg",
  "/images/home-carousel/home-14.jpg",
  "/images/home-carousel/home-15.jpg",
];
const summerCarouselImages = [
  ["/images/verano-ensalada.jpg", "Ensaladas frescas de Flor de Postre"],
  ["/images/verano-sandwiches.jpg", "Sándwiches de miga de Flor de Postre"],
  ["/images/verano-tarta.jpg", "Tarta casera de Flor de Postre"],
  ["/images/verano-matera.jpg", "Bandeja matera de Flor de Postre"],
];
const carouselImages = isSummerSeason()
  ? summerCarouselImages.map(([src]) => src)
  : regularCarouselImages;

function Hero({ seasonalSlot = null }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [preloadedImageIndexes, setPreloadedImageIndexes] = useState(
    () => new Set([0]),
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % carouselImages.length);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const nextImageIndex = (currentImageIndex + 1) % carouselImages.length;
    if (preloadedImageIndexes.has(nextImageIndex)) return undefined;

    let isCancelled = false;
    const image = new Image();
    const markAsPreloaded = () => {
      if (isCancelled) return;

      setPreloadedImageIndexes((currentIndexes) => {
        if (currentIndexes.has(nextImageIndex)) return currentIndexes;
        return new Set([...currentIndexes, nextImageIndex]);
      });
    };

    image.onload = markAsPreloaded;
    image.src = carouselImages[nextImageIndex];
    if (image.complete) markAsPreloaded();

    return () => {
      isCancelled = true;
      image.onload = null;
    };
  }, [currentImageIndex, preloadedImageIndexes]);

  return (
    <header className="hero" id="inicio">
      <BrandMark variant="flower" className="hero-flower-detail" />

      <div className="hero-content">
        <div className="hero-copy">
          <div className="hero-intro">
            <span className="eyebrow">Menú </span>
            {isChristmasSeason() && <XmasTrees className="xmas-hero-trees" />}
            <h1>Flor de Postre</h1>
            <p>
              {isSummerSeason()
                ? "Pedí tu opción favorita para el verano"
                : "Pastelería, desayunos y momentos dulces para compartir"}
            </p>
          </div>
          <div className="hero-actions">
            <a className="primary-button" href="#menu-diario">
              {isSummerSeason() ? "Ver opciones de verano" : "Ver el menú"}
            </a>
          </div>
          {seasonalSlot}
        </div>

        <div className="hero-visual" aria-label="Pasteleria Flor de Postre">
          {carouselImages.map((src, index) => {
            if (
              !preloadedImageIndexes.has(index) &&
              index !== currentImageIndex
            )
              return null;

            return (
              <img
                key={src}
                className="hero-main-img"
                src={src}
                alt={
                  isSummerSeason()
                    ? summerCarouselImages[index][1]
                    : "Alfajores artesanales de Flor de Postre"
                }
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === currentImageIndex ? "high" : "low"}
                decoding="async"
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  opacity: index === currentImageIndex ? 1 : 0,
                  transform:
                    index === currentImageIndex ? "scale(1)" : "scale(1.018)",
                  transition:
                    "opacity 1.15s cubic-bezier(0.22, 1, 0.36, 1), transform 1.5s cubic-bezier(0.22, 1, 0.36, 1)",
                  zIndex: index === currentImageIndex ? 1 : 0,
                }}
              />
            );
          })}
          <a
            className="hero-card mini-logo"
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram @flordepostre.ok"
            style={{ zIndex: 10 }}
          >
            <BrandMark variant="circle" />
            <span>@flordepostre.ok</span>
          </a>
          {isChristmasSeason() && (
            <img
              className="hero-xmas-santa"
              src="/images/navidad/santa-lazo.webp"
              alt=""
              aria-hidden="true"
              width="271"
              height="440"
              decoding="async"
            />
          )}
        </div>
      </div>
    </header>
  );
}

export default Hero;
