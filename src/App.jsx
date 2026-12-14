import { useCallback, useMemo, useState, useEffect, useLayoutEffect } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { Analytics } from "@vercel/analytics/react";
import { WHATSAPP_URL } from "./config.js";
import { campaigns } from "./data/campaigns.js";
import { dailyProducts } from "./data/dailyProducts.js";
import { postresBase } from "./data/postresData.js";
import { cakePriceOptions, coberturas, enrichCakeExtra, enrichCakeFilling, formatCakeFillingsList, getCakeExtraRule, getCakeSizePrice, rellenos, tortaExtras, tortaSizes } from "./data/tortasData.js";
import {
  usesNeonCatalog,
  fetchCakeRulesFromCatalog,
  fetchCampaignsFromSheet,
  fetchDailyProductsFromSheet,
  fetchPostresConfigFromSheet,
  fetchPostresFromSheet,
  fetchSinTaccProductsFromSheet,
  fetchPostresTamanosFromSheet,
  fetchSpecialProductsFromSheet,
  fetchTortaCoberturasFromSheet,
  fetchTortaExtrasFromSheet,
  fetchTortaRellenosFromSheet,
  fetchTortaTamanosFromSheet
} from "./services/catalog.js";
import { getPrimaryProductImage } from "./utils/productImages.js";
import { getActiveCampaigns, getEffectivePrice, isProductVisible } from "./utils/seasonal.js";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import CampaignBanner from "./components/CampaignBanner.jsx";
import MobileMenuDrawer from "./components/MobileMenuDrawer.jsx";
import BackLink from "./components/BackLink.jsx";
import DailyMenuSection from "./components/DailyMenuSection.jsx";
import PostresSection from "./components/PostresSection.jsx";
import TortasSection from "./components/TortasSection.jsx";
import CateringSection from "./components/CateringSection.jsx";
import BreakfastSection from "./components/BreakfastSection.jsx";
import { breakfastPriceOf } from "../shared/settings.js";
import AboutSection from "./components/AboutSection.jsx";
import ChristmasBanner from "./components/ChristmasBanner.jsx";
import FlorDeClubBanner from "./components/FlorDeClubBanner.jsx";
import CartDrawer from "./components/CartDrawer.jsx";
import Footer from "./components/Footer.jsx";
import ProductSearchModal from "./components/ProductSearchModal.jsx";
import ComoPedirPage from "./pages/ComoPedirPage.jsx";
import CartPage from "./pages/CartPage.jsx";
import LegalPage from "./pages/LegalPage.jsx";

const formatPrice = (value) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0
  }).format(value);

const localSinTaccProducts = dailyProducts.filter(
  (product) => product.sinTacc || product.categoria === "Sin TACC"
);

// Fotos conservadas en Cloudinary que quedaron sin asociar en el catálogo.
// Una foto nueva cargada desde el administrador siempre tiene prioridad.
const recoveredPostreImages = {
  "crumble-manzana-nuez": "https://res.cloudinary.com/de8eotwy4/image/upload/v1780321512/CRUMBLE_DE_MANZANA_h1jqs0.jpg",
  "tarta-ricota": "https://res.cloudinary.com/de8eotwy4/image/upload/v1780321646/TARTITA_DE_RICOTA_Y_DULCE_DE_LECHE_1_nuea3s.jpg",
  tiramisu: "https://res.cloudinary.com/de8eotwy4/image/upload/v1780321655/TIRAMISU_m6s3zr.jpg"
};

const dedupeProductsById = (products) => {
  const seen = new Set();
  return products.filter((product) => {
    if (!product?.id || seen.has(product.id)) return false;
    seen.add(product.id);
    return true;
  });
};

const isProductOrderable = (product) =>
  Boolean(product) && product.disponible !== false && product.reservado !== true;

const withSpecialProducts = (campaignItems, specialProducts) =>
  campaignItems.map((campaign) => {
    const campaignEvent = campaign.evento || campaign.titulo;
    const sheetProducts = specialProducts.filter(
      (product) =>
        product.evento === campaignEvent &&
        product.activo !== false &&
        isProductVisible(product)
    );

    if (!sheetProducts.length) return campaign;

    return {
      ...campaign,
      textoBoton: campaign.textoBoton || "Ver especial",
      linkBoton: campaign.linkBoton || "#menu-diario",
      productosEspeciales: sheetProducts
    };
  });

const resolvePostresWithSizes = (postres, tamanos, configs) => {
  const availableSizes = tamanos.filter((size) => size.disponible !== false);

  return postres
    .filter((postre) => postre.disponible !== false)
    .map((postre) => {
      const postreConfigs = configs.filter((config) => config.postreId === postre.id && config.disponible !== false);
      const sizes = postreConfigs
        .map((config) => {
          const size = availableSizes.find((item) => item.id === config.sizeId);
          const precio = config.precio;

          if (!size || !Number.isFinite(precio) || precio <= 0) return null;

          return {
            id: size.id,
            nombre: size.nombre,
            porciones: size.porciones,
            precio,
            disponible: config.disponible !== false && size.disponible !== false
          };
        })
        .filter(Boolean);

      return {
        ...postre,
        sizes
      };
    });
};

const SHEETS_CACHE_PREFIX = "florDePostre:sheets:";
const POSTRES_CACHE_PREFIX = `${SHEETS_CACHE_PREFIX}postres:v2:`;
const POSTRES_CACHE_KEYS = {
  postres: "productos",
  postresTamanos: "tamanos",
  postresConfig: "config"
};
const SHEETS_NOTICE =
  "Algunos datos pueden estar desactualizados. Confirmamos disponibilidad por WhatsApp.";
const SHEETS_CACHE_STORAGES = ["localStorage", "sessionStorage"];
const hasText = (value) => typeof value === "string" && value.trim().length > 0;

const getDatasetCacheKey = (key) =>
  POSTRES_CACHE_KEYS[key]
    ? `${POSTRES_CACHE_PREFIX}${POSTRES_CACHE_KEYS[key]}`
    : `${SHEETS_CACHE_PREFIX}${key}`;

const isValidPostresDataset = (key, data) => {
  if (!Array.isArray(data) || data.length === 0) return false;

  if (key === "postres") {
    return data.every((postre) => hasText(postre?.id) && hasText(postre?.nombre));
  }

  if (key === "postresTamanos") {
    return data.every((size) => hasText(size?.id) && hasText(size?.nombre));
  }

  if (key === "postresConfig") {
    return data.every((config) =>
      hasText(config?.postreId) &&
      hasText(config?.sizeId) &&
      Number.isFinite(config?.precio) && config.precio > 0
    );
  }

  return false;
};

const isValidDataset = (key, data) =>
  POSTRES_CACHE_KEYS[key]
    ? isValidPostresDataset(key, data)
    : Array.isArray(data) && data.length > 0;

const getCachedDataset = (key) => {
  if (usesNeonCatalog || typeof window === "undefined") return null;

  for (const storageName of SHEETS_CACHE_STORAGES) {
    try {
      const value = window[storageName].getItem(getDatasetCacheKey(key));
      if (!value) continue;
      const parsed = JSON.parse(value);
      const data = POSTRES_CACHE_KEYS[key]
        ? parsed?.source === "google-sheets" && parsed?.version === 2
          ? parsed.data
          : null
        : parsed;

      if (isValidDataset(key, data)) return data;
    } catch (error) {
      if (import.meta.env.DEV) {
        console.info(`[Google Sheets] error leyendo ${storageName} de ${key}.`, error);
      }
    }
  }

  return null;
};

const cacheDataset = (key, data) => {
  if (usesNeonCatalog || typeof window === "undefined" || !isValidDataset(key, data)) return;

  const serializedData = JSON.stringify(
    POSTRES_CACHE_KEYS[key]
      ? { source: "google-sheets", version: 2, data }
      : data
  );

  for (const storageName of SHEETS_CACHE_STORAGES) {
    try {
      window[storageName].setItem(getDatasetCacheKey(key), serializedData);
      return;
    } catch (error) {
      if (import.meta.env.DEV) {
        console.info(`[Google Sheets] error guardando ${storageName} de ${key}.`, error);
      }
    }
  }
};

const initialDataset = (key, fallback) => usesNeonCatalog ? [] : getCachedDataset(key) || fallback;

function App() {
  const [catalogRefresh, setCatalogRefresh] = useState(0);
  useEffect(() => {
    if (!usesNeonCatalog) return;
    const refresh = () => setCatalogRefresh(n => n + 1);
    const timer = setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    return () => { clearInterval(timer); window.removeEventListener("focus", refresh); };
  }, []);
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [shouldScrollToMenu, setShouldScrollToMenu] = useState(false);
  const [menuCategoryRequest, setMenuCategoryRequest] = useState(null);
  const [menuDiarioProducts, setMenuDiarioProducts] = useState(() => initialDataset("menuDiario", dailyProducts));
  const [sinTaccProducts, setSinTaccProducts] = useState(() => initialDataset("sinTacc", localSinTaccProducts));
  const [postresProducts, setPostresProducts] = useState(() => initialDataset("postres", postresBase));
  const [postresTamanos, setPostresTamanos] = useState(() => initialDataset("postresTamanos", []));
  const [postresConfig, setPostresConfig] = useState(() => initialDataset("postresConfig", []));
  const [isPostresPricingLoading, setIsPostresPricingLoading] = useState(
    () => postresTamanos.length === 0 || postresConfig.length === 0
  );
  const [tortaTamanos, setTortaTamanos] = useState(() => initialDataset("tortaTamanos", tortaSizes));
  const [tortaCoberturas, setTortaCoberturas] = useState(() => initialDataset("tortaCoberturas", coberturas));
  const [tortaRellenos, setTortaRellenos] = useState(() => initialDataset("tortaRellenos", rellenos));
  const [tortaExtrasData, setTortaExtrasData] = useState(() => initialDataset("tortaExtras", tortaExtras));
  const [cakeRules, setCakeRules] = useState(() => usesNeonCatalog ? { cakePriceOptions: [], extraRules: [] } : { version: 1, cakePriceOptions, extraRules: tortaExtras.map((extra) => ({ id: extra.id, rule: getCakeExtraRule(extra) })) });
  const [campaignsData, setCampaignsData] = useState(() => initialDataset("campaigns", campaigns));
  const [specialProducts, setSpecialProducts] = useState(() => initialDataset("specialProducts", []));
  const [isUsingSheetProducts, setIsUsingSheetProducts] = useState(
    () => Boolean(getCachedDataset("menuDiario") || getCachedDataset("sinTacc"))
  );
  const [sheetsNotice, setSheetsNotice] = useState("");
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const campaignsWithSpecials = useMemo(
    () => withSpecialProducts(campaignsData, specialProducts),
    [campaignsData, specialProducts]
  );
  const activeCampaign = useMemo(() => getActiveCampaigns(campaignsWithSpecials)[0] || null, [campaignsWithSpecials]);
  const homeCampaign = pathname === "/" ? activeCampaign : null;

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    let isMounted = true;
    if (usesNeonCatalog) fetchCakeRulesFromCatalog().then((rules) => {
      if (isMounted) setCakeRules(rules);
    }).catch(() => {
      if (isMounted) { setCakeRules({ cakePriceOptions: [], extraRules: [] }); setSheetsNotice("El catálogo no está disponible. Volvé a intentar en unos instantes."); }
    });

    const resources = [
      { key: "menuDiario", label: "menú diario", fetcher: fetchDailyProductsFromSheet, setter: setMenuDiarioProducts, showNoticeOnFallback: true },
      { key: "sinTacc", label: "Sin TACC", fetcher: fetchSinTaccProductsFromSheet, setter: setSinTaccProducts, showNoticeOnFallback: true },
      { key: "postres", label: "Postres", fetcher: fetchPostresFromSheet, setter: setPostresProducts },
      { key: "postresTamanos", label: "tamaños postres", fetcher: fetchPostresTamanosFromSheet, setter: setPostresTamanos, isPostresPricing: true },
      { key: "postresConfig", label: "configuraciones postres", fetcher: fetchPostresConfigFromSheet, setter: setPostresConfig, isPostresPricing: true },
      { key: "campaigns", label: "campañas", fetcher: fetchCampaignsFromSheet, setter: setCampaignsData },
      { key: "specialProducts", label: "productos especiales", fetcher: fetchSpecialProductsFromSheet, setter: setSpecialProducts },
      { key: "tortaTamanos", label: "tamaños de tortas", fetcher: fetchTortaTamanosFromSheet, setter: setTortaTamanos, showNoticeOnFallback: true },
      { key: "tortaCoberturas", label: "coberturas de tortas", fetcher: fetchTortaCoberturasFromSheet, setter: setTortaCoberturas, showNoticeOnFallback: true },
      { key: "tortaRellenos", label: "rellenos de tortas", fetcher: fetchTortaRellenosFromSheet, setter: setTortaRellenos, showNoticeOnFallback: true },
      { key: "tortaExtras", label: "extras de tortas", fetcher: fetchTortaExtrasFromSheet, setter: setTortaExtrasData, showNoticeOnFallback: true }
    ];

    const requests = resources.map((resource) => {
      const request = resource.fetcher().then((data) => {
        if (!isMounted) return;

        if (usesNeonCatalog ? Array.isArray(data) : isValidDataset(resource.key, data)) {
          if (usesNeonCatalog) setSheetsNotice("");
          cacheDataset(resource.key, data);
          resource.setter(data);
          if (resource.key === "menuDiario" || resource.key === "sinTacc") {
            setIsUsingSheetProducts(true);
          }
          if (import.meta.env.DEV) {
            console.info(`[Google Sheets] ${resource.label} cargado desde Sheets: ${data.length}`);
          }
          return;
        }

        if (usesNeonCatalog) { resource.setter([]); setSheetsNotice("El catálogo no está disponible. Volvé a intentar en unos instantes."); }
        else if (resource.showNoticeOnFallback) setSheetsNotice(SHEETS_NOTICE);
        if (import.meta.env.DEV) {
          const hasCachedData = Boolean(getCachedDataset(resource.key));
          const fallbackMessage = hasCachedData
            ? "se conserva cache previa"
            : POSTRES_CACHE_KEYS[resource.key]
              ? "sin cache valida disponible"
              : "usando fallback local";
          console.info(`[Google Sheets] ${resource.label} sin datos válidos; ${fallbackMessage}.`);
        }
      }).catch((error) => {
        if (!isMounted) return;

        if (usesNeonCatalog) { resource.setter([]); setSheetsNotice("El catálogo no está disponible. Volvé a intentar en unos instantes."); }
        else if (resource.showNoticeOnFallback) setSheetsNotice(SHEETS_NOTICE);
        if (import.meta.env.DEV) {
          console.info(`[Google Sheets] error en ${resource.label}; se conserva el estado actual.`, error);
        }
      });

      return { resource, request };
    });

    Promise.allSettled(
      requests
        .filter(({ resource }) => resource.isPostresPricing)
        .map(({ request }) => request)
    ).then(() => {
      if (isMounted) setIsPostresPricingLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, [catalogRefresh]);

  const dailyMenuProductsFinal = useMemo(
    () => dedupeProductsById([...menuDiarioProducts, ...sinTaccProducts]),
    [menuDiarioProducts, sinTaccProducts]
  );

  const postresProductsFinal = useMemo(
    () => resolvePostresWithSizes(postresProducts, postresTamanos, postresConfig).map((postre) => {
      const recoveredImage = recoveredPostreImages[postre.id];
      if (!recoveredImage || getPrimaryProductImage(postre)) return postre;
      return { ...postre, imagen: recoveredImage, imagenes: [recoveredImage] };
    }),
    [postresConfig, postresProducts, postresTamanos]
  );

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);

  useEffect(() => {
    if (pathname !== "/" || hash !== "#flor-de-club") return undefined;
    const frame = requestAnimationFrame(() => {
      document.getElementById("flor-de-club")?.scrollIntoView({ block: "start", behavior: "smooth" });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash]);

  useEffect(() => {
    if (!shouldScrollToMenu || pathname !== "/") return;

    const timer = setTimeout(() => {
      document.getElementById("menu-diario")?.scrollIntoView({ behavior: "smooth", block: "start" });
      setShouldScrollToMenu(false);
    }, 80);

    return () => clearTimeout(timer);
  }, [pathname, shouldScrollToMenu]);

  const total = cartItems.reduce((sum, item) => {
    const itemTotal = item.precio * item.quantity;
    return Number.isFinite(itemTotal) ? sum + itemTotal : sum;
  }, 0);
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const [cartValidationMessage, setCartValidationMessage] = useState("");

  const cartCatalog = useMemo(() => {
    const dailyById = new Map(
      [...dailyMenuProductsFinal, ...specialProducts]
        .filter(Boolean)
        .map((product) => [product.id, product])
    );
    const postresById = new Map(
      postresProductsFinal
        .filter(Boolean)
        .map((postre) => [postre.id, postre])
    );

    return { dailyById, postresById };
  }, [dailyMenuProductsFinal, postresProductsFinal, specialProducts]);

  const getValidatedCartItem = useCallback((item) => {
    if (!item || !Number.isFinite(item.quantity) || item.quantity <= 0) return null;

    if (item.type === "daily") {
      const currentProduct = cartCatalog.dailyById.get(item.product?.id);
      if (!isProductOrderable(currentProduct)) return null;

      const currentPrice = getEffectivePrice(currentProduct);
      if (!Number.isFinite(currentPrice)) return null;

      return {
        ...item,
        product: { id: currentProduct.id, imagen: getPrimaryProductImage(currentProduct) },
        imagen: getPrimaryProductImage(currentProduct),
        nombre: currentProduct.nombre,
        precio: currentPrice
      };
    }

    if (item.type === "postre") {
      const currentPostre = cartCatalog.postresById.get(item.product?.id);
      if (!currentPostre || currentPostre.disponible === false) return null;

      const currentSize = currentPostre.sizes?.find((size) => size.id === item.configuracion?.sizeId);
      if (!currentSize || currentSize.disponible === false || !Number.isFinite(currentSize.precio)) return null;

      return {
        ...item,
        product: { id: currentPostre.id, imagen: getPrimaryProductImage(currentPostre) },
        imagen: getPrimaryProductImage(currentPostre),
        nombre: currentPostre.nombre,
        precio: currentSize.precio,
        configuracion: {
          ...item.configuracion,
          sizeName: currentSize.nombre,
          porciones: currentSize.porciones
        }
      };
    }

    if (item.type === "torta") {
      if (usesNeonCatalog && !tortaTamanos.some((size) => size.id === item.configuracion?.sizeId)) return null;
      const currentSize = tortaTamanos.find((size) => size.id === item.configuracion?.sizeId) || {
        id: item.configuracion?.sizeId,
        nombre: item.configuracion?.sizeName
      };
      const currentPrice = getCakeSizePrice(item.configuracion?.cakeOptionId, currentSize, cakeRules.cakePriceOptions);
      if (usesNeonCatalog && !tortaCoberturas.some((cover) => cover.id === currentPrice?.option?.coberturaId)) return null;

      if (currentPrice) {
        const currentFilling = (saved) => tortaRellenos.find((entry) => entry.id === saved.id);
        const currentExtra = (saved) => tortaExtrasData.find((entry) => entry.id === saved.id);
        const savedFillings = [
          ...(Array.isArray(item.configuracion?.rellenos) ? item.configuracion.rellenos : []),
          ...(Array.isArray(item.configuracion?.rellenoExtras) ? item.configuracion.rellenoExtras : []),
        ];
        const savedExtras = Array.isArray(item.configuracion?.extras) ? item.configuracion.extras : [];
        if (usesNeonCatalog && (savedFillings.some((saved) => !currentFilling(saved)) || savedExtras.some((saved) => !currentExtra(saved)))) return null;
        const selectedRellenos = Array.isArray(item.configuracion?.rellenos)
          ? item.configuracion.rellenos.map((relleno) => enrichCakeFilling(usesNeonCatalog ? currentFilling(relleno) : relleno, formatPrice))
          : [];
        if (usesNeonCatalog && selectedRellenos.length !== currentPrice.option.fillings) return null;
        const rellenosTotal = selectedRellenos.reduce((sum, relleno) => sum + (Number.isFinite(relleno.precioCalculado) ? relleno.precioCalculado : 0), 0);
        const rellenoExtras = Array.isArray(item.configuracion?.rellenoExtras)
          ? item.configuracion.rellenoExtras.map((extra) => enrichCakeFilling(usesNeonCatalog ? currentFilling(extra) : extra, formatPrice))
          : [];
        const rellenoExtrasTotal = rellenoExtras.reduce((sum, extra) => sum + (Number.isFinite(extra.precioCalculado) ? extra.precioCalculado : 0), 0);
        const extras = Array.isArray(item.configuracion?.extras)
          ? item.configuracion.extras.map((extra) => enrichCakeExtra(usesNeonCatalog ? currentExtra(extra) : extra, currentPrice.price, formatPrice, cakeRules.extraRules))
          : [];
        const extrasTotal = extras.reduce((sum, extra) => sum + (Number.isFinite(extra.precioCalculado) ? extra.precioCalculado : 0), 0);

        return {
          ...item,
          nombre: "Torta por encargo",
          precio: currentPrice.price + rellenosTotal + rellenoExtrasTotal + extrasTotal,
          configuracion: {
            ...item.configuracion,
            sizeName: currentPrice.nombre,
            porciones: currentPrice.porciones,
            cakeBasePrice: currentPrice.price,
            rellenos: selectedRellenos,
            rellenosTotal,
            rellenoExtras,
            rellenoExtrasTotal,
            extras,
            extrasTotal
          }
        };
      }

      if (usesNeonCatalog || !Number.isFinite(item.precio)) return null;
      return item;
    }

    if (!Number.isFinite(item.precio)) return null;
    return item;
  }, [cartCatalog, tortaTamanos, tortaCoberturas, tortaRellenos, tortaExtrasData, cakeRules]);

  const validateCartItems = useCallback((items) => {
    const nextItems = [];
    let hasChanges = false;

    for (const item of items) {
      const validatedItem = getValidatedCartItem(item);
      if (!validatedItem) {
        return {
          isValid: false,
          hasChanges: false,
          items,
          message: "Revisá el carrito porque hubo cambios en disponibilidad o precio."
        };
      }

      if (validatedItem.nombre !== item.nombre || validatedItem.precio !== item.precio) {
        hasChanges = true;
      }

      nextItems.push(validatedItem);
    }

    return {
      isValid: true,
      hasChanges,
      items: nextItems,
      message: hasChanges ? "Revisá el carrito porque hubo cambios en disponibilidad o precio." : ""
    };
  }, [getValidatedCartItem]);

  const addToCart = (productObj) => {
    if (productObj.type === "daily" && !isProductOrderable(productObj.product)) {
      setCartValidationMessage("Este producto no está disponible para agregar al carrito.");
      return;
    }

    if (productObj.type === "postre" && !isProductOrderable(productObj.product)) {
      setCartValidationMessage("Este producto no está disponible para agregar al carrito.");
      return;
    }

    setCartValidationMessage("");
    setCartItems((prev) => {
      const cartProduct = productObj.product
        ? { id: productObj.product.id, imagen: getPrimaryProductImage(productObj.product) }
        : productObj.product;
      const cartItem = {
        ...productObj,
        product: cartProduct,
        imagen: productObj.imagen || cartProduct?.imagen || ""
      };

      // Si es menú diario, intentar agrupar
      if (productObj.type === 'daily') {
        const existing = prev.find(item => item.product.id === productObj.product.id && item.type === 'daily');
        if (existing) {
          return prev.map(item => 
            item.cartItemId === existing.cartItemId 
              ? { ...item, quantity: item.quantity + 1 } 
              : item
          );
        }
      }
      
      // Si no es diario o no existe, agregarlo como nuevo item con cartItemId unico
      return [...prev, { 
        ...cartItem, 
        cartItemId: crypto.randomUUID() 
      }];
    });
    
    // Abrir carrito opcionalmente o mostrar notificacion
    setIsCartOpen(true);
  };

  const changeQuantity = (cartItemId, quantity) => {
    setCartItems((prev) => {
      if (quantity <= 0) {
        return prev.filter(item => item.cartItemId !== cartItemId);
      }
      return prev.map(item => 
        item.cartItemId === cartItemId 
          ? { ...item, quantity } 
          : item
      );
    });
  };

  const removeItem = (cartItemId) => {
    setCartItems(prev => prev.filter(item => item.cartItemId !== cartItemId));
    setCartValidationMessage("");
  };

  const clearCart = () => {
    setCartItems([]);
    setCartValidationMessage("");
  };

  const buildWhatsappMessage = useCallback((items, totalValue, aclaraciones = "") => {
    let detail = "";
    
    items.forEach(item => {
      const cakeLabel = item.type === "torta" && item.configuracion
        ? `${item.nombre} - ${item.configuracion.coberturaName || item.configuracion.cakeOptionName || "A definir"} - ${item.configuracion.sizeName || "A definir"}`
        : item.nombre;

      detail += `- ${cakeLabel} x${item.quantity} - ${formatPrice(item.precio * item.quantity)}\n`;
      if (item.type !== 'daily' && item.configuracion) {
        const c = item.configuracion;
        if (c.sizeName) detail += `  • Tamaño: ${c.sizeName}\n`;
        if (c.porciones) detail += `  • Porciones: ${c.porciones}\n`;
        if (c.coberturaName) detail += `  • Cobertura: ${c.coberturaName}\n`;
        if (c.fillingsCount) detail += `  • Cantidad de rellenos: ${c.fillingsCount}\n`;
        if (c.rellenos && c.rellenos.length > 0) {
          detail += `  • Rellenos: ${formatCakeFillingsList(c.rellenos)}\n`;
        }
        if (c.rellenoExtras && c.rellenoExtras.length > 0) {
          detail += `  • Extras: ${c.rellenoExtras.map(extra => `${extra.nombre}${extra.precioTexto ? ` (${extra.precioTexto})` : ""}`).join(', ')}\n`;
        }
        if (c.extras && c.extras.length > 0) {
          detail += `  • Agregados de decoración: ${c.extras.map(e => `${e.nombre}${e.precioTexto ? `: ${e.precioTexto}` : ""}`).join(', ')}\n`;
        }
        if (c.date) detail += `  • Fecha deseada: ${c.date}\n`;
        if (c.comments) detail += `  • Detalles: ${c.comments}\n`;
      }
    });

    const aclaracionesText = aclaraciones.trim();

    return `Hola Flor de Postre! Quiero hacer este pedido:\n\n${detail || "- Aún no agregué productos"}\n\nTotal estimado (sin envío): ${formatPrice(totalValue)}\n\nMi nombre:\nRetiro o envío:\nDirección (si es envío):\nAclaraciones:${aclaracionesText ? ` ${aclaracionesText}` : ""}\n\n¿Me confirmás disponibilidad?`;
  }, []);

  const whatsappMessage = useMemo(() => buildWhatsappMessage(cartItems, total), [buildWhatsappMessage, cartItems, total]);

  const getWhatsappHref = useCallback((aclaraciones = "") => {
    if (cartItems.length === 0) return null;

    const validation = validateCartItems(cartItems);
    if (!validation.isValid || validation.hasChanges) {
      if (validation.hasChanges) {
        setCartItems(validation.items);
      }
      setCartValidationMessage(validation.message);
      return null;
    }

    setCartValidationMessage("");
    const validatedTotal = validation.items.reduce((sum, item) => sum + item.precio * item.quantity, 0);
    const message = buildWhatsappMessage(validation.items, validatedTotal, aclaraciones);
    return `${WHATSAPP_URL}?text=${encodeURIComponent(message)}`;
  }, [buildWhatsappMessage, cartItems, validateCartItems]);

  const whatsappHref = `${WHATSAPP_URL}?text=${encodeURIComponent(whatsappMessage)}`;
  
  const cateringHref = `${WHATSAPP_URL}?text=${encodeURIComponent(
    "Hola Flor de Postre ✨\nQuiero consultar por catering / desayunos.\n\nTipo de propuesta:\nCantidad aproximada de personas:\nFecha:\nIdea general:"
  )}`;

  const handleSearchResult = (result) => {
    setIsSearchOpen(false);
    if (result.type === 'daily') {
      setShouldScrollToMenu(true);
      navigate("/");
    } else if (result.type === 'postre') {
      navigate(`/postres/${result.id}`);
    } else if (result.type === 'torta') {
      navigate("/tortas-personalizadas");
    }
  };

  // Convert old cart logic format to new format for DailyMenuSection
  // DailyMenuSection expects addToCart(product) and cart object with quantities
  const dailyCartState = cartItems.filter(i => i.type === 'daily').reduce((acc, item) => {
    acc[item.product.id] = item.quantity;
    return acc;
  }, {});

  const handleDailyAddToCart = (product) => {
    addToCart({ type: 'daily', product, nombre: product.nombre, precio: getEffectivePrice(product), quantity: 1 });
  };

  const goToMenu = () => {
    setShouldScrollToMenu(true);
    navigate("/");
  };

  const goToCampaignSpecial = () => {
    setMenuCategoryRequest({ category: "Especial", nonce: Date.now() });
    setShouldScrollToMenu(true);
    navigate("/");
  };

  const normalizedPathname = pathname.replace(/\/+$/, "") || "/";
  const floatingButtonLabel = normalizedPathname === "/tortas-personalizadas"
    ? "Diseñar mi torta"
    : normalizedPathname === "/catering" || normalizedPathname === "/desayunos"
      ? "Consultar por WhatsApp"
      : normalizedPathname === "/como-pedir"
        ? "Ver menú diario"
        : "Mi pedido";
  const isFloatingCartButton = floatingButtonLabel === "Mi pedido";

  const handleFloatingButtonClick = () => {
    if (normalizedPathname === "/tortas-personalizadas") {
      document.getElementById("cake-configurator-start")?.click();
      return;
    }

    if (normalizedPathname === "/catering" || normalizedPathname === "/desayunos") {
      document.getElementById("catering-whatsapp-cta")?.click();
      return;
    }

    if (normalizedPathname === "/como-pedir") {
      goToMenu();
      return;
    }

    navigate("/pedido");
  };

  return (
    <div className="site-shell">
      <CampaignBanner campaign={activeCampaign} />

      <Header 
        onOpenSearch={() => setIsSearchOpen(true)} 
        onOpenMenu={() => setIsMobileMenuOpen(true)}
        onOpenDailyMenu={goToMenu}
        itemCount={itemCount}
      />

      {normalizedPathname.startsWith("/postres/") && (
        <BackLink to="/postres" label="Volver a postres" className="postre-detail-back" />
      )}

      <main>
        <div className="page-transition" key={pathname}>
          <Routes>
          <Route
            path="/"
            element={
              <>
                <Hero />
                <ChristmasBanner onOpenMenu={homeCampaign ? goToCampaignSpecial : goToMenu} />
                <DailyMenuSection
                  cart={dailyCartState}
                  addToCart={handleDailyAddToCart}
                  formatPrice={formatPrice}
                  isLoading={isLoading}
                  campaign={homeCampaign}
                  categoryRequest={menuCategoryRequest}
                  products={dailyMenuProductsFinal}
                  isUsingSheetProducts={isUsingSheetProducts}
                  sheetsNotice={sheetsNotice}
                />
                <FlorDeClubBanner />
              </>
            }
          />
          <Route path="/menu" element={<Navigate to="/" replace />} />
          <Route
            path="/pedido"
            element={
              <CartPage
                items={cartItems}
                total={total}
                onQuantityChange={changeQuantity}
                onRemoveItem={removeItem}
                onClear={clearCart}
                whatsappHref={whatsappHref}
                getWhatsappHref={getWhatsappHref}
                validationMessage={cartValidationMessage}
                formatPrice={formatPrice}
              />
            }
          />
          <Route path="/como-pedir" element={<ComoPedirPage />} />
          <Route path="/catering" element={<CateringSection cateringHref={cateringHref} />} />
          <Route path="/desayunos" element={<BreakfastSection price={cakeRules?.version ? breakfastPriceOf(cakeRules) : null} formatPrice={formatPrice} />} />
          <Route
            path="/tortas-personalizadas"
            element={
              <TortasSection
                onAddToCart={addToCart}
                tortaSizes={tortaTamanos}
                coberturas={tortaCoberturas}
                rellenos={tortaRellenos}
                tortaExtras={tortaExtrasData}
                cakeRules={cakeRules}
              />
            }
          />
          <Route
            path="/postres"
            element={<PostresSection postres={postresProductsFinal} formatPrice={formatPrice} onAddToCart={addToCart} isPricingLoading={isPostresPricingLoading} />}
          />
          <Route
            path="/postres/:postreId"
            element={<PostresSection postres={postresProductsFinal} formatPrice={formatPrice} onAddToCart={addToCart} isPricingLoading={isPostresPricingLoading} />}
          />
          <Route path="/sobre" element={<AboutSection />} />
          <Route path="/terminos-y-condiciones" element={<LegalPage title="Términos y condiciones" />} />
          <Route path="/politicas-de-privacidad" element={<LegalPage title="Políticas de privacidad" />} />
          <Route
            path="*"
            element={
              <Hero />
            }
          />
          </Routes>
        </div>
      </main>

      <button className={`floating-cart ${normalizedPathname === "/" ? "home-floating-cart" : ""}`} onClick={handleFloatingButtonClick} aria-label={isFloatingCartButton ? "Ver carrito" : floatingButtonLabel} style={{ border: 'none', fontFamily: 'inherit', cursor: 'var(--cursor-pointer)' }}>
        <ShoppingBag size={18} />
        <span>{floatingButtonLabel} {isFloatingCartButton && itemCount > 0 && `(${itemCount})`}</span>
      </button>

      <Footer />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        total={total}
        onQuantityChange={changeQuantity}
        onRemoveItem={removeItem}
        onClear={clearCart}
        whatsappHref={whatsappHref}
        getWhatsappHref={getWhatsappHref}
        validationMessage={cartValidationMessage}
        formatPrice={formatPrice}
      />

      <ProductSearchModal 
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectResult={handleSearchResult}
        dailyProducts={dailyMenuProductsFinal}
        postres={postresProductsFinal}
      />

      <MobileMenuDrawer 
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
      <Analytics />
    </div>
  );
}

export default App;
