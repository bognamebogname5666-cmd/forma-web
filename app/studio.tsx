"use client";

import Image from "next/image";
import { AnimatePresence, LazyMotion, m, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { locales, messages, type CopyKey, type Locale, type Translate } from "./copy";
import { BriefForm, type Service } from "./brief";
import { Aperture } from "./aperture";

import { basePath, localeFromPath, localePath, pageDetails } from "./site";
import { SiteSchema } from "./site-schema";
const languageNames = { ru: "Русский", ro: "Română", en: "English" };
const storageKey = "cafe-demo-language";
const loadFeatures = () => import("./motion-features").then(module => module.default);
const wordEase = [0.16, 1, 0.3, 1] as const;
const nav: Array<[string, CopyKey]> = [["services", "navServices"], ["process", "navProcess"], ["faq", "navFaq"]];

function Wordmark() {
  return <a className="wordmark" href="#top">FORMA{" "}<span>WEB</span></a>;
}

function LanguagePicker({ locale, choose, t }: { locale: Locale; choose: (lang: Locale) => void; t: Translate }) {
  const picker = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!picker.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  return <div className="language" ref={picker} onKeyDown={event => {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    }
  }} onBlur={event => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}>
    <button className="language-trigger" ref={trigger} type="button" aria-expanded={open} aria-controls="language-panel" onClick={() => setOpen(!open)}>
      {locale.toUpperCase()} <span className="sr-only">{t("languageLabel")}</span><span aria-hidden="true" className="chevron" />
    </button>
    <div id="language-panel" className="language-panel" role="group" aria-label={t("languagesLabel")} hidden={!open}>
      {locales.map(code => <a href={localePath(code)} key={code} lang={code}
        aria-current={locale === code ? "page" : undefined} data-language={code} onClick={event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          choose(code);
          setOpen(false);
          trigger.current?.focus();
        }}>
        {code === "en" ? languageNames.en : <>{code.toUpperCase()} <span className="sr-only">{languageNames[code]}</span></>}
      </a>)}
    </div>
  </div>;
}

function Words({ text, offset = 0 }: { text: string; offset?: number }) {
  return <>{text.split(" ").map((word, index) =>
    <span className="headline-word" key={index} style={{ "--word-index": offset + index } as CSSProperties}>{word}{" "}</span>
  )}</>;
}

const phoneModes = [
  ["menu", "phoneMenu", "phoneMenuKicker", "phoneMenu"],
  ["hours", "phoneHours", "phoneHoursKicker", "phoneHours"],
  ["route", "sampleRoute", "phoneRouteKicker", "phoneRoute"],
] as const;
function PhoneExample({ t }: { t: Translate }) {
  const [mode, setMode] = useState<"menu" | "hours" | "route">("menu");
  const reduced = useReducedMotion();
  const active = phoneModes.find(item => item[0] === mode) ?? phoneModes[0];
  const motion = reduced ? { duration: 0 } : { duration: .23, ease: wordEase };
  return <figure className="phone-example">
    <div className="phone-wrap">
      <div className="phone" role="group" aria-label={t("phoneLabel")}>
        <div className="phone-brand"><span aria-hidden="true">F</span>{t("phoneBrand")}</div>
        <div className="phone-viewport" id="phone-view">
          <AnimatePresence initial={false} mode="wait">
            <m.div key={mode} className="phone-view" initial={{ opacity: 0, y: reduced ? 0 : 6 }}
              animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : -5 }} transition={motion}>
              <p className="phone-kicker">{t(active[2])}</p>
              <p className="phone-title">{t(active[3])}</p>
              {mode === "menu" && <ul className="phone-list">
                <li><span>{t("espresso")}</span><span>{t("volumeEspresso")}</span></li>
                <li><span>{t("cappuccino")}</span><span>{t("volumeCappuccino")}</span></li>
                <li><span>{t("lemonade")}</span><span>{t("volumeLemonade")}</span></li>
              </ul>}
              {mode === "hours" && <ul className="phone-list">
                <li><span>{t("weekdays")}</span><span>08:00–19:00</span></li>
                <li><span>{t("weekend")}</span><span>09:00–18:00</span></li>
              </ul>}
              {mode === "route" && <><div className="map" aria-hidden="true"><span /></div><p className="phone-note">{t("phoneDirections")}</p></>}
            </m.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
    <div className="phone-toolbar" role="group" aria-label={t("sampleControls")}>
      {phoneModes.map(([key, label]) => <button type="button" key={key} data-example={key} aria-controls="phone-view"
        aria-pressed={mode === key} onClick={() => setMode(key)}>{t(label)}</button>)}
    </div>
    <figcaption>{t("sampleCaption")}</figcaption>
    <p className="sr-only" role="status">{t("sampleChanged").replace("{view}", t(active[1]))}</p>
  </figure>;
}

const services = ["showcase", "booking"] as const;
const comparisonRows: Array<[CopyKey, CopyKey, CopyKey]> = [
  ["rowAction", "showcaseAction", "bookingAction"],
  ["rowContent", "showcaseContent", "bookingContent"],
  ["rowLanguages", "planLanguages", "planLanguages"],
  ["rowHandling", "showcaseHandling", "bookingHandling"],
  ["rowReview", "showcaseReview", "bookingReview"],
  ["rowHandover", "planHandover", "planHandover"],
];

function Services({ t, select, openBrief }: { t: Translate; select: (service: Service) => void; openBrief: () => void }) {
  const [active, setActive] = useState<"showcase" | "booking">("showcase");
  const reduced = useReducedMotion();
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  function handleTabKeys(event: KeyboardEvent<HTMLButtonElement>, current: number) {
    const next = event.key === "Home" ? 0 : event.key === "End" ? 1 :
      event.key === "ArrowLeft" || event.key === "ArrowRight" ? 1 - current : -1;
    if (next < 0) return;
    event.preventDefault();
    setActive(services[next]);
    tabs.current[next]?.focus();
  }
  return <section className="section wrap" id="services" aria-labelledby="services-title">
    <div className="section-head" data-reveal><h2 id="services-title">{t("servicesTitle")}</h2><p>{t("servicesIntro")}</p></div>
    <div className="offer-tabs" role="tablist" aria-label={t("offerGroup")} data-reveal>
      {services.map((key, index) => <button type="button" role="tab" key={key} id={"tab-" + key}
        aria-controls="service-panel" aria-selected={active === key} tabIndex={active === key ? 0 : -1}
        ref={element => { tabs.current[index] = element; }}
        onClick={() => setActive(key)} onKeyDown={event => handleTabKeys(event, index)}>
        <span>{t(key)}</span><span aria-hidden="true" className="offer-arrow">↗</span>
      </button>)}
    </div>
    <div className="offer-stage" data-reveal>
      <div className="offer-panel" id="service-panel" role="tabpanel" aria-labelledby={"tab-" + active} tabIndex={0}>
        <AnimatePresence mode="wait" initial={false}>
          <m.div key={active} className="offer-inner" layout={reduced ? false : "position"} initial={{ opacity: 0, y: reduced ? 0 : 7 }}
            animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : -5 }}
            transition={{ duration: reduced ? 0 : .22, ease: wordEase }}>
            <div className="offer-lead">
              <h3>{t(active)}</h3>
              <p>{t(active === "showcase" ? "showcaseAction" : "bookingAction")}</p>
              <a className="button button-ink" href="#contact" data-service={active} onClick={() => { select(active); openBrief(); }}>
                {t(active === "showcase" ? "selectShowcase" : "selectBooking")} <span aria-hidden="true">↗</span>
              </a>
            </div>
            <dl className="offer-details">
              {comparisonRows.map(([label, showcase, booking]) => <div key={label}>
                <dt>{t(label)}</dt><dd>{t(active === "showcase" ? showcase : booking)}</dd>
              </div>)}
            </dl>
          </m.div>
        </AnimatePresence>
      </div>
    </div>
  </section>;
}

const quoteRows = [["quoteScope","quoteScopeBody"],["quoteSeparate","quoteSeparateBody"]] as const;
const steps = [["stepOne","stepOneBody"],["stepTwo","stepTwoBody"],["stepThree","stepThreeBody"],["stepFour","stepFourBody"]] as const;
const questions = [["faqPrice","faqPriceBody"],["faqPayment","faqPaymentBody"],["faqOwnership","faqOwnershipBody"],["faqChanges","faqChangesBody"]] as const;

function Quotes({ t }: { t: Translate }) {
  return <section className="quote section" aria-labelledby="quote-title"><div className="wrap">
    <div className="section-head" data-reveal><h2 id="quote-title">{t("quoteTitle")}</h2><p>{t("quoteBody")}</p></div>
    <div className="quote-grid" data-stagger>
      {quoteRows.map(([title, body], index) => <article key={title}>
        <span className="counter" data-count={index + 1} aria-hidden="true">0{index + 1}</span>
        <div><h3>{t(title)}</h3><p>{t(body)}</p></div>
      </article>)}
    </div>
  </div></section>;
}

function Process({ t }: { t: Translate }) {
  return <section className="section wrap process" id="process" aria-labelledby="process-title">
    <div className="section-head" data-reveal><h2 id="process-title">{t("processTitle")}</h2><p>{t("processIntro")}</p></div>
    <div className="process-layout">
      <div className="timeline"><div className="timeline-rule" aria-hidden="true"><span data-timeline-fill /></div>
        <ol className="steps" role="list" data-stagger>
          {steps.map(([title, body], index) => <li key={title}>
            <span className="step-no" data-count={index + 1} aria-hidden="true">0{index + 1}</span>
            <div><h3>{t(title)}</h3><p>{t(body)}</p></div>
          </li>)}
        </ol>
      </div>
      <aside className="handover" aria-labelledby="handover-title" data-reveal>
        <h3 id="handover-title">{t("handoverTitle")}</h3>
        <ul data-stagger>{(["handoverDomain","handoverFiles","handoverGuide"] as const).map(key => <li key={key}>{t(key)}</li>)}</ul>
        <p>{t("handoverCheck")}</p>
      </aside>
    </div>
  </section>;
}

function FAQ({ t }: { t: Translate }) {
  const [active, setActive] = useState<number | null>(null);
  const reduced = useReducedMotion();
  return <section className="faq section" id="faq" aria-labelledby="faq-title"><div className="wrap faq-layout">
    <h2 id="faq-title" data-reveal>{t("faqTitle")}</h2>
    <div className="questions" data-stagger>
      {questions.map(([question, answer], index) => <div className="faq-item" key={question}>
        <h3><button type="button" id={"faq-button-" + index} aria-controls={"faq-answer-" + index}
          aria-expanded={active === index} onClick={() => setActive(active === index ? null : index)}>
          {t(question)} <span aria-hidden="true" className="faq-icon" />
        </button></h3>
        <div id={"faq-answer-" + index} aria-labelledby={"faq-button-" + index} role="region" aria-hidden={active !== index}>
          <m.div className="faq-clipping" initial={false}
            animate={{ height: active === index ? "auto" : 0, opacity: active === index ? 1 : 0 }}
            transition={{ duration: reduced ? 0 : .28, ease: wordEase }}>
            <p>{t(answer)}</p>
          </m.div>
        </div>
      </div>)}
    </div>
  </div></section>;
}

export function Studio({ initialLocale }: { initialLocale: Locale }) {
  const [locale, setLocale] = useState(initialLocale);
  const [service, setService] = useState<Service>("unsure");
  const focusFrame = useRef(0);
  const t: Translate = key => messages[key][locales.indexOf(locale)];
  useEffect(() => {
    function syncLocation() {
      setLocale(localeFromPath(location.pathname));
    }
    window.addEventListener("popstate", syncLocation);
    try {
      const preference = localStorage.getItem(storageKey);
      const saved = locales.find(code => code === preference);
      if (initialLocale === "ru" && saved && saved !== "ru") {
        history.replaceState(null, "", localePath(saved) + location.search + location.hash);
        setLocale(saved);
      }
    } catch { /* the address still selects a language */ }
    return () => {
      window.removeEventListener("popstate", syncLocation);
      cancelAnimationFrame(focusFrame.current);
    };
  }, [initialLocale]);
  useEffect(() => {
    const { title, description, url, ogLocale, language } = pageDetails(locale);
    document.documentElement.lang = language;
    document.title = title;
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", url);
    const tags = {
      'name="description"': description,
      'property="og:title"': title,
      'property="og:description"': description,
      'property="og:url"': url,
      'property="og:locale"': ogLocale,
      'name="twitter:title"': title,
      'name="twitter:description"': description,
    };
    for (const [selector, value] of Object.entries(tags)) {
      document.querySelector("meta[" + selector + "]")?.setAttribute("content", value);
    }
  }, [locale]);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let stop: (() => void) | undefined;
    async function syncMotion() {
      stop?.();
      stop = undefined;
      if (preference.matches) return;
      const module = await import("./enhance-motion");
      if (!disposed && !preference.matches && !stop) stop = module.enhanceMotion();
    }
    let activated = false;
    const activationEvents = ["pointermove", "pointerdown", "keydown", "scroll"] as const;
    function removeActivationListeners() {
      for (const event of activationEvents) window.removeEventListener(event, activate);
    }
    function activate() {
      activated = true;
      removeActivationListeners();
      void syncMotion();
    }
    function handlePreference() {
      if (activated) void syncMotion();
    }
    for (const event of activationEvents) window.addEventListener(event, activate, { passive: true });
    const desktop = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const initialTimer = desktop ? window.setTimeout(() => { if (!activated) activate(); }, 2200) : undefined;
    preference.addEventListener("change", handlePreference);
    return () => {
      disposed = true;
      window.clearTimeout(initialTimer);
      removeActivationListeners();
      stop?.();
      preference.removeEventListener("change", handlePreference);
    };
  }, []);
  function chooseLanguage(code: Locale) {
    if (code !== locale) history.pushState(null, "", localePath(code) + location.search + location.hash);
    setLocale(code);
    try { localStorage.setItem(storageKey, code); } catch { /* setting remains for the visit */ }
  }
  function openBrief() {
    cancelAnimationFrame(focusFrame.current);
    focusFrame.current = requestAnimationFrame(() => document.getElementById("business")?.focus({ preventScroll: true }));
  }
  return <LazyMotion features={loadFeatures} strict>
    <div id="top">
      <SiteSchema locale={locale} />
      <a className="skip" href="#main">{t("skip")}</a>
      <div className="opening" aria-hidden="true"><span>FORMA WEB</span><i /></div>
      <div className="cursor-ring" aria-hidden="true" /><div className="cursor-dot" aria-hidden="true" />
      <header className="masthead">
        <div className="wrap mast-inner">
          <Wordmark />
          <nav className="header-nav flex items-center" aria-label={t("navLabel")}>
            {nav.map(([id, label]) => <a key={id} href={"#" + id}>{t(label)}</a>)}
          </nav>
          <div className="header-actions flex items-center">
            <LanguagePicker t={t} locale={locale} choose={chooseLanguage} />
            <a className="button header-button" href="#contact" data-brief onClick={openBrief}>{t("navContact")}</a>
          </div>
        </div>
      </header>
      <Aperture />
      <main id="main" tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-scene" aria-hidden="true">
            <Image className="hero-art" src={basePath + "/assets/aperture.webp"} alt="" width={1280} height={960} priority unoptimized />
            <div className="hero-grid" />
          </div>
          <div className="wrap hero-inner">
            <div className="hero-content">
              <p className="eyebrow">{t("heroMeta")}</p>
              <h1 id="hero-title" aria-label={t("heroTitle") + " " + t("heroAccent")} key={locale}>
                <span aria-hidden="true"><Words text={t("heroTitle")} /></span>
                <span aria-hidden="true"><Words text={t("heroAccent")} offset={2} /></span>
              </h1>
              <p className="hero-description">{t("heroBody")}</p>
              <div className="hero-actions">
                <a className="button button-primary" href="#contact" data-magnetic data-brief onClick={openBrief}>{t("heroBrief")} <span aria-hidden="true">↗</span></a>
                <a className="button button-outline" href="#services" data-magnetic>{t("heroCompare")}</a>
              </div>
              <ul className="assurances">{(["assurancePrice","assuranceReview","assuranceOwner"] as const).map(key => <li key={key}>{t(key)}</li>)}</ul>
            </div>
            <PhoneExample t={t} />
          </div>
        </section>
        <Services t={t} select={setService} openBrief={openBrief} />
        <Quotes t={t} /><Process t={t} /><FAQ t={t} />
        <BriefForm t={t} service={service} select={setService} />
      </main>
      <footer className="wrap footer">
        <Wordmark />
        <nav aria-label={t("footerNav")}><a href="#services">{t("navServices")}</a><a href="#faq">{t("navFaq")}</a></nav>
        <a href="#top">{t("backTop")} <span aria-hidden="true">↑</span></a>
      </footer>
    </div>
  </LazyMotion>;
}
