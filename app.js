"use strict";

const root = document.documentElement;
const language = document.querySelector(".language");
const languageTrigger = language.querySelector("summary");
const languageCode = document.querySelector("#language-code");
const languageButtons = [...language.querySelectorAll("[data-language]")];
const storageKey = "cafe-demo-language";
const choices = document.querySelector(".example-switch");
const exampleButtons = [...choices.querySelectorAll("[data-example]")];
const examplePanes = [...document.querySelectorAll("[data-view]")];
const sampleStatus = document.querySelector("#sample-status");
const form = document.querySelector("#brief-form");
const result = document.querySelector("#brief-result");
const brief = document.querySelector("#brief-text");
const status = document.querySelector("#brief-status");
const contactLink = document.querySelector("#work-contact");
const requiredFields = [
  { input: form.elements.business, error: document.querySelector("#business-error"), message: "errorBusiness" },
  { input: form.elements.details, error: document.querySelector("#details-error"), message: "errorDetails" },
];
const russian = {
  pageTitle: document.title,
  briefTitle: "Бриф на сайт",
  briefDetails: "Действие клиента",
  errorBusiness: "Укажите название бизнеса.",
  errorDetails: "Напишите, что клиент должен сделать на сайте.",
  copyDone: "Бриф скопирован.",
  copySelect: "Текст выделен. Скопируйте его через меню устройства или Ctrl+C.",
  downloadDone: "Загрузка началась.",
  contactOpen: "Открыть {channel}",
  sampleChanged: "На экране раздел «{view}».",
};
const localized = [
  ...Array.from(document.querySelectorAll("[data-copy]"), node => [node, node.dataset.copy, null]),
  ...Array.from(document.querySelectorAll("[data-label]"), node => [node, node.dataset.label, "aria-label"]),
  ...Array.from(document.querySelectorAll("[data-meta]"), node => [node, node.dataset.meta, "content"]),
];
for (const [node, key, attribute] of localized) {
  russian[key] = attribute ? node.getAttribute(attribute) : node.textContent;
}

const t = key => window.formaCopy[key]?.[root.lang] ?? russian[key];
const def = window.formaSettings;

function approvedContact() {
  const label = def.contactLabel.trim();
  if (!label) return null;
  try {
    const url = new URL(def.contactUrl);
    if ((url.protocol === "https:" || url.protocol === "mailto:") && !url.username && !url.password) {
      return { label, url };
    }
  } catch {
    // A missing or incomplete contact keeps the local brief flow available.
  }
  return null;
}
const contact = approvedContact();

function updateHandoff() {
  if (!contact) return;
  const target = new URL(contact.url);
  if (target.protocol === "mailto:") {
    if (!target.searchParams.has("subject")) target.searchParams.set("subject", t("briefTitle"));
    target.searchParams.set("body", brief.value.replace(/\r?\n/g, "\r\n"));
    target.search = target.search.slice(1).replace(/\+/g, "%20");
  } else if (target.hostname === "wa.me" || (target.hostname === "api.whatsapp.com" && target.pathname === "/send")) {
    target.searchParams.set("text", brief.value);
  }
  contactLink.href = target.href;
  contactLink.textContent = t("contactOpen").replace("{channel}", contact.label);
}

function renderBrief() {
  const name = form.elements.business.value.trim();
  const service = form.elements.service.selectedOptions[0].textContent;
  const task = form.elements.details.value.trim();
  brief.value = [
    t("briefTitle"), "",
    t("formBusiness") + ": " + name,
    t("formService") + ": " + service,
    t("briefDetails") + ": " + task,
  ].join("\n");
  updateHandoff();
}

function showError(field, invalid) {
  field.error.hidden = !invalid;
  field.error.textContent = invalid ? t(field.message) : "";
  if (invalid) field.input.setAttribute("aria-invalid", "true");
  else field.input.removeAttribute("aria-invalid");
}

function setLanguage(code) {
  root.lang = code;
  document.title = t("pageTitle");
  for (const [node, key, attribute] of localized) {
    const value = t(key);
    if (attribute) node.setAttribute(attribute, value);
    else node.textContent = value;
  }
  languageCode.textContent = code.toUpperCase();
  languageTrigger.setAttribute("aria-label", t("languageLabel") + " (" + languageCode.textContent + ")");
  for (const choice of languageButtons) choice.setAttribute("aria-pressed", String(choice.dataset.language === code));
  for (const field of requiredFields) if (!field.error.hidden) showError(field, true);
  if (!result.hidden) renderBrief();
  sampleStatus.textContent = "";
  status.textContent = "";
}

let storedLanguage;
try {
  storedLanguage = localStorage.getItem(storageKey);
} catch {
  // Selecting a language still works without browser storage.
}
setLanguage(["ru", "ro", "en"].includes(storedLanguage) ? storedLanguage : "ru");
language.hidden = false;
choices.hidden = false;
if (contact) {
  document.querySelector("#contact-placeholder").hidden = true;
  document.querySelector("#contact-configured").hidden = false;
  contactLink.hidden = false;
}

function closeLanguage(restoreFocus = false) {
  language.open = false;
  if (restoreFocus) languageTrigger.focus();
}

for (const option of languageButtons) {
  option.addEventListener("click", () => {
    const chosen = option.dataset.language;
    setLanguage(chosen);
    closeLanguage(true);
    try {
      localStorage.setItem(storageKey, chosen);
    } catch {
      // The current visit still uses the selected language.
    }
  });
}
language.addEventListener("toggle", () => {
  if (language.open) languageButtons.find(option => option.dataset.language === root.lang).focus();
});
language.addEventListener("keydown", event => {
  if (event.key === "Escape" && language.open) {
    event.preventDefault();
    closeLanguage(true);
  }
});
language.addEventListener("focusout", event => {
  if (language.open && event.relatedTarget && !language.contains(event.relatedTarget)) closeLanguage();
});
document.addEventListener("pointerdown", event => {
  if (language.open && !language.contains(event.target)) closeLanguage();
});

for (const button of exampleButtons) {
  button.addEventListener("click", () => {
    const view = button.dataset.example;
    for (const option of exampleButtons) option.setAttribute("aria-pressed", String(option === button));
    for (const pane of examplePanes) pane.hidden = pane.dataset.view !== view;
    sampleStatus.textContent = t("sampleChanged").replace("{view}", button.textContent);
  });
}

function refreshVisibleBrief() {
  status.textContent = "";
  if (result.hidden) return;
  if (requiredFields.some(field => !field.input.value.trim())) {
    result.hidden = true;
    return;
  }
  renderBrief();
}

for (const link of document.querySelectorAll("[data-service],[data-brief]")) {
  link.addEventListener("click", () => {
    const selected = link.dataset.service;
    if (selected) {
      form.elements.service.value = selected;
      refreshVisibleBrief();
    }
    const focus = selected ? form.elements.service : form.elements.business;
    requestAnimationFrame(() => focus.focus({preventScroll:true}));
  });
}

form.addEventListener("input", () => {
  for (const field of requiredFields) {
    if (!field.error.hidden && field.input.value.trim()) showError(field, false);
  }
  refreshVisibleBrief();
});
form.addEventListener("submit", event => {
  event.preventDefault();
  const invalid = requiredFields.filter(field => !field.input.value.trim());
  for (const field of requiredFields) showError(field, invalid.includes(field));
  status.textContent = "";
  if (invalid.length) {
    result.hidden = true;
    invalid[0].input.focus();
    return;
  }
  renderBrief();
  result.hidden = false;
  status.textContent = t("resultTitle");
  brief.focus();
});
document.querySelector("#copy-brief").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(brief.value);
    status.textContent = t("copyDone");
  } catch {
    brief.focus();
    brief.select();
    status.textContent = t("copySelect");
  }
});
document.querySelector("#download-brief").addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob(["\ufeff", brief.value], {type:"text/plain;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = "forma-web-brief.txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status.textContent = t("downloadDone");
});
form.querySelector('[type="submit"]').disabled = false;
