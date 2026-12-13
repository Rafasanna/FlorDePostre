import { useEffect } from "react";
import { CAMPAIGN_COLOR_FALLBACKS } from "../theme.js";

const BAR_HEIGHT = 36;
const REPEAT = 8;

// Text shown in the bar: the free text written in the admin (emojis allowed).
// Older campaigns without that text fall back to the title.
export const getCampaignBarText = (campaign) =>
  String(campaign?.bannerText || campaign?.descripcion || campaign?.titulo || "").trim();

function CampaignBanner({ campaign, preview = false }) {
  const message = getCampaignBarText(campaign);
  const visible = Boolean(campaign && message);

  // Reserve space for the fixed bar above the header (only on the store, not in the admin preview).
  useEffect(() => {
    if (preview || !visible) return undefined;
    const root = document.documentElement;
    root.style.setProperty("--promo-bar-h", `${BAR_HEIGHT}px`);
    window.dispatchEvent(new Event("resize"));
    return () => {
      root.style.setProperty("--promo-bar-h", "0px");
      window.dispatchEvent(new Event("resize"));
    };
  }, [preview, visible]);

  if (!visible) return null;

  const colors = { ...CAMPAIGN_COLOR_FALLBACKS, ...(campaign.colors || {}) };
  const style = {
    "--campaign-background": colors.fondo,
    "--campaign-text": colors.texto
  };

  return (
    <section
      aria-label={message}
      className={`campaign-bar ${preview ? "campaign-bar--preview" : ""}`}
      role="region"
      style={style}
    >
      <div className="campaign-bar__track" aria-hidden="true">
        {[0, 1].map((half) => (
          <div className="campaign-bar__group" key={half}>
            {Array.from({ length: REPEAT }, (_, index) => (
              <span className="campaign-bar__item" key={index}>
                {message}
                <span className="campaign-bar__dot">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
      <p className="campaign-bar__static">{message}</p>
    </section>
  );
}

export default CampaignBanner;
