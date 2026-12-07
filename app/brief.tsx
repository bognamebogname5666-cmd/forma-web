"use client";

import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { CopyKey, Translate } from "./copy";
import { studioContact } from "./settings";

export type Service = "unsure" | "showcase" | "booking";
const serviceLabels: Record<Service, CopyKey> = { unsure:"formUnsure", showcase:"showcase", booking:"booking" };

function contactUrl(text: string, subject: string) {
  if (!studioContact.label.trim()) return "";
  try {
    const url = new URL(studioContact.url);
    if (!["https:","mailto:"].includes(url.protocol) || url.username || url.password) return "";
    if (url.protocol === "mailto:") {
      if (!url.searchParams.has("subject")) url.searchParams.set("subject", subject);
      url.searchParams.set("body", text.replace(/\r?\n/g, "\r\n"));
      url.search = url.search.slice(1).replace(/\+/g, "%20");
    } else if (url.hostname === "wa.me" || (url.hostname === "api.whatsapp.com" && url.pathname === "/send")) {
      url.searchParams.set("text", text);
    }
    return url.href;
  } catch {
    return "";
  }
}

export function BriefForm({ t, service, select }: { t: Translate; service: Service; select: (value: Service) => void }) {
  const [business, setBusiness] = useState("");
  const [task, setTask] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [validated, setValidated] = useState(false);
  const [prepared, setPrepared] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [feedback, setFeedback] = useState<CopyKey | null>(null);
  const businessInput = useRef<HTMLInputElement>(null);
  const taskInput = useRef<HTMLTextAreaElement>(null);
  const output = useRef<HTMLTextAreaElement>(null);
  const frame = useRef(0);
  const reduced = useReducedMotion();
  const stageVisible = revealed || service !== "unsure" || validated;
  const missingBusiness = !business.trim();
  const missingTask = !task.trim();
  const resultVisible = prepared && !missingBusiness && !missingTask;
  const title = t("briefTitle");
  const summary = [title, "", t("formBusiness") + ": " + business.trim(), t("formService") + ": " + t(serviceLabels[service]),
    t("briefDetails") + ": " + task.trim()].join("\n");
  const handoff = contactUrl(summary, title);
  const fieldMotion = { duration: reduced ? 0 : .28, ease: [0.16,1,.3,1] as const };
  useEffect(() => {
    setReady(true);
    return () => cancelAnimationFrame(frame.current);
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidated(true);
    setFeedback(null);
    if (missingBusiness || missingTask) {
      setPrepared(false);
      frame.current = requestAnimationFrame(() => (missingBusiness ? businessInput : taskInput).current?.focus());
      return;
    }
    if (busy) return;
    setBusy(true);
    frame.current = requestAnimationFrame(() => {
      frame.current = requestAnimationFrame(() => {
        setPrepared(true);
        setBusy(false);
        setFeedback("resultTitle");
        frame.current = requestAnimationFrame(() => output.current?.focus());
      });
    });
  }

  async function copyBrief() {
    try {
      await navigator.clipboard.writeText(summary);
      setFeedback("copyDone");
    } catch {
      output.current?.focus();
      output.current?.select();
      setFeedback("copySelect");
    }
  }

  function downloadBrief() {
    const url = URL.createObjectURL(new Blob(["\ufeff", summary], {type:"text/plain;charset=utf-8"}));
    const link = document.createElement("a");
    link.href = url;
    link.download = "forma-web-brief.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setFeedback("downloadDone");
  }

  return <section className="contact section" id="contact" aria-labelledby="contact-title">
    <div className="wrap contact-layout">
      <div className="contact-intro" data-reveal>
        <h2 id="contact-title">{t("contactTitle")}</h2>
        <p>{t("contactIntro")}</p>
        <p className="contact-note">{t(handoff ? "contactConfigured" : "contactPending")}</p>
      </div>
      <form className="brief" method="post" noValidate onSubmit={submit} data-reveal>
        <div className="field">
          <label htmlFor="business">{t("formBusiness")}</label>
          <input ref={businessInput} id="business" name="business" value={business} required maxLength={120}
            aria-invalid={validated && missingBusiness || undefined}
            aria-describedby={validated && missingBusiness ? "business-hint business-error" : "business-hint"}
            onChange={event => { setBusiness(event.target.value); if (event.target.value.trim()) setRevealed(true); setFeedback(null); }} />
          <small id="business-hint">{t("businessHint")}</small>
          {validated && missingBusiness && <p id="business-error" className="field-error">{t("errorBusiness")}</p>}
        </div>
        <AnimatePresence initial={false}>
          {stageVisible && <m.div className="brief-stage" initial={{ opacity:0, y:reduced ? 0 : 8 }} animate={{ opacity:1, y:0 }} transition={fieldMotion}>
            <div className="field">
              <label htmlFor="service">{t("formService")}</label>
              <select id="service" name="service" value={service} onChange={event => { select(event.target.value as Service); setFeedback(null); }}>
                <option value="unsure">{t("formUnsure")}</option>
                <option value="showcase">{t("showcase")}</option>
                <option value="booking">{t("booking")}</option>
              </select>
            </div>
            <m.div className="field" initial={{ opacity:0, y:reduced ? 0 : 8 }} animate={{ opacity:1, y:0 }}
              transition={{ ...fieldMotion, delay:reduced ? 0 : .07 }}>
              <label htmlFor="details">{t("formDetails")}</label>
              <textarea ref={taskInput} id="details" name="details" value={task} rows={3} maxLength={2000} required data-lenis-prevent
                aria-invalid={validated && missingTask || undefined}
                aria-describedby={validated && missingTask ? "details-hint details-error" : "details-hint"}
                onChange={event => { setTask(event.target.value); setFeedback(null); }} />
              <small id="details-hint">{t("detailsHint")}</small>
              {validated && missingTask && <p id="details-error" className="field-error">{t("errorDetails")}</p>}
            </m.div>
          </m.div>}
        </AnimatePresence>
        <button className="button button-primary" type="submit" disabled={!ready || busy} aria-busy={busy}>
          {t(busy ? "formBusy" : "formSubmit")} <span aria-hidden="true">↗</span>
        </button>
        <AnimatePresence initial={false}>
          {resultVisible && <m.section className="brief-result" aria-labelledby="brief-result-title"
            initial={{ opacity:0, y:reduced ? 0 : 7 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
            transition={fieldMotion}>
            <h3 id="brief-result-title">{t("resultTitle")}</h3>
            <label htmlFor="brief-text">{t("formReady")}</label>
            <textarea id="brief-text" ref={output} rows={6} value={summary} readOnly data-lenis-prevent />
            <div className="brief-actions flex flex-wrap">
              <button className="button button-outline" type="button" id="copy-brief" onClick={copyBrief}>{t("formCopy")}</button>
              <button className="button button-outline" type="button" id="download-brief" onClick={downloadBrief}>{t("formDownload")}</button>
              {handoff && <a className="button button-primary" href={handoff} target="_blank" rel="noopener noreferrer">
                {t("contactOpen").replace("{channel}", studioContact.label)}</a>}
            </div>
          </m.section>}
        </AnimatePresence>
        <p className="brief-status" role="status">{feedback ? t(feedback) : ""}</p>
      </form>
    </div>
  </section>;
}
