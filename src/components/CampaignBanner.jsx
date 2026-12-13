import { useEffect } from "react";
import { CAMPAIGN_COLOR_FALLBACKS } from "../theme.js";
import { CHRISTMAS_SEASON, isChristmasSeason } from "../config.js";

const BAR_HEIGHT = 36;

// Text shown in the bar: the free text written in the admin (emojis allowed).
// Older campaigns without that text fall back to the title.
export const getCampaignBarText = (campaign) =>
  String(campaign?.bannerText || campaign?.descripcion || campaign?.titulo || "").trim();

// Phrases separated by " | " in the admin text are shown as separate items.
const splitMessages = (text) => text.split("|").map((part) => part.trim()).filter(Boolean);

function CampaignBanner({ campaign, preview = false }) {
  const message = campaign ? getCampaignBarText(campaign) : "";
  // During the Christmas season the store bar only shows the Christmas message.
  // The admin preview keeps showing the campaign text being edited.
  const items =
    !preview && isChristmasSeason()
      ? [...CHRISTMAS_SEASON.barMessages]
      : splitMessages(message);
  const visible = items.length > 0;
  const label = items.join(". ");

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

  const colors = { ...CAMPAIGN_COLOR_FALLBACKS, ...(campaign?.colors || {}) };
  const repeat = Math.max(2, Math.ceil(8 / items.length));
  const sequence = Array.from({ length: repeat }, () => items).flat();
  const style = {
    "--campaign-background": colors.fondo,
    "--campaign-text": colors.texto
  };

  return (
    <section
      aria-label={label}
      className={`campaign-bar ${preview ? "campaign-bar--preview" : ""}`}
      role="region"
      style={style}
    >
      <div className="campaign-bar__track" aria-hidden="true">
        {[0, 1].map((half) => (
          <div className="campaign-bar__group" key={half}>
            {sequence.map((text, index) => (
              <span className="campaign-bar__item" key={index}>
                {text}
                <span className="campaign-bar__dot">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
      <p className="campaign-bar__static">{items[0]}</p>
    </section>
  );
}

export default CampaignBanner;
