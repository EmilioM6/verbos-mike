import { configContainsVerb, createVerbPageLink, loadConfig, loadJSON, showMessage } from "./shared.js";

const pronouns = [
  ["1s", "Yo"],
  ["2s", "Tú"],
  ["3s", "Él/Ella/Usted"],
  ["1p", "Nosotros"],
  ["2p", "Ustedes"],
  ["3p", "Ellos/Ellas"]
];

const conjugationNames = {
  presente: "Presente",
  presente_progresivo: "Presente Progresivo",
  pretérito_perfecto_simple: "Pretérito",
  pretérito_perfecto_compuesto: "Pretérito Perfecto",
  pretérito_imperfecto: "Imperfecto",
  futuro_simple: "Futuro",
  simple: "Condicional",
  pretérito_imperfecto_ra: "Pasado",
  afirmativo: "Positivo",
  negativo: "Negativo"
};

function createConjugationTable(
  data,
  title,
  formTranslations = {},
  context,
  pronounOverrides = {},
  captionTitle,
  formOverrides = {},
  visibleKeys
) {
  const table = document.createElement("table");
  table.classList.add("conjugation-table");

  const caption = document.createElement("caption");
  caption.textContent = captionTitle ?? conjugationNames[title] ?? title;
  table.appendChild(caption);

  if (context) {
    const contextRow = document.createElement("tr");
    contextRow.classList.add("conjugation-context-row");
    const contextCell = document.createElement("td");
    contextCell.colSpan = 2;
    contextCell.classList.add("conjugation-context-cell");
    const spanishContext = document.createElement("span");
    spanishContext.classList.add("conjugation-context-es");
    spanishContext.lang = "es";
    spanishContext.textContent = context.es;
    const englishContext = document.createElement("span");
    englishContext.classList.add("conjugation-context-en");
    englishContext.lang = "en";
    englishContext.textContent = context.en;
    contextCell.append(spanishContext, englishContext);
    contextRow.appendChild(contextCell);
    table.appendChild(contextRow);
  }

  for (const [key, pronoun] of pronouns) {
    if (!Object.hasOwn(data, key) || data[key] === null) continue;
    if (Array.isArray(visibleKeys) && !visibleKeys.includes(key)) continue;

    const row = document.createElement("tr");
    const pronounCell = document.createElement("th");
    pronounCell.scope = "row";
    pronounCell.textContent = pronounOverrides[key] ?? pronoun;
    const conjugationCell = document.createElement("td");
    const form = document.createElement("span");
    form.textContent = formOverrides[key] ?? data[key];
    conjugationCell.appendChild(form);
    if (formTranslations[key]) {
      const translation = document.createElement("span");
      translation.classList.add("conjugation-translation");
      translation.textContent = formTranslations[key];
      conjugationCell.appendChild(translation);
    }
    row.append(pronounCell, conjugationCell);
    table.appendChild(row);
  }

  return table;
}

function renderConjugationGroup(container, label, typeData, names, pageContent = {}, sectionName) {
  if (pageContent.ocultar_grupos?.includes(label)) return;
  if (!Array.isArray(names)) {
    throw new Error(`Conjugation settings for “${label}” are missing.`);
  }
  if (names.length === 0) return;

  const heading = document.createElement("h2");
  heading.classList.add("group-title");
  heading.textContent = pageContent.encabezados?.grupos?.[label] ?? label;
  container.appendChild(heading);

  for (const name of names) {
    const conjugation = typeData?.[name];
    if (!conjugation || typeof conjugation !== "object") {
      throw new Error(`Conjugation “${name}” is missing from the verb data.`);
    }
    container.appendChild(createConjugationTable(
      conjugation,
      name,
      pageContent.traducciones?.[sectionName]?.[name],
      pageContent.contextos?.[sectionName]?.[name],
      pageContent.pronombres?.[sectionName]?.[name],
      pageContent.encabezados?.tiempos?.[sectionName]?.[name],
      pageContent.formas?.[sectionName]?.[name],
      pageContent.mostrar_formas?.[sectionName]?.[name]
    ));
  }
}

export async function initializeConjugationsPage() {
  const container = document.getElementById("conjugaciones");
  if (!container) return;

  const error = document.getElementById("error-display");
  try {
    const [verbs, config, translations, vocabularyConfig, verbContent] = await Promise.all([
      loadJSON("verbos"),
      loadConfig("verbos_config"),
      loadJSON("traducciones"),
      loadConfig("vocab_config").catch(() => null),
      loadJSON("verbos_contenido")
    ]);
    const verb = new URLSearchParams(window.location.search).get("verbo")?.trim().toLowerCase();

    if (!verb || !verbs || !Object.hasOwn(verbs, verb)) {
      throw new Error("Choose another verb or try its infinitive form.");
    }

    const data = verbs[verb];
    const typo = config.typo;
    if (!typo) throw new Error("Conjugation settings could not be loaded.");
    const pageContent = verbContent[verb] ?? {};

    const title = document.createElement("h1");
    title.classList.add("verb-title");
    const translation = translations[verb] ? ` (${translations[verb]})` : "";
    title.textContent = pageContent.titulo ?? `${verb}${translation}`;
    if (pageContent.titulo) title.classList.add("verb-title-exact");
    const titleRow = document.createElement("div");
    titleRow.classList.add("verb-page-heading");
    if (pageContent?.imagen) {
      const image = document.createElement("img");
      image.classList.add("verb-page-image");
      image.src = pageContent.imagen;
      image.alt = pageContent.imagen_alt ?? `Ilustración de ${verb}`;
      titleRow.appendChild(image);
    }
    titleRow.appendChild(title);
    if (configContainsVerb(vocabularyConfig, verb)) {
      titleRow.appendChild(createVerbPageLink("vocab.html", "Go to Vocabulary", verb));
    }
    container.appendChild(titleRow);
    document.title = `Conjugaciones: ${verb}`;

    renderConjugationGroup(container, "presente", data.indicativo, typo.indicativo?.presente, pageContent, "indicativo");
    renderConjugationGroup(container, "pasado", data.indicativo, typo.indicativo?.pasado, pageContent, "indicativo");
    renderConjugationGroup(container, "futuro", data.indicativo, typo.indicativo?.futuro, pageContent, "indicativo");
    renderConjugationGroup(container, "condicional", data.condicional, typo.condicional, pageContent, "condicional");
    renderConjugationGroup(container, "subjuntivo", data.subjuntivo, typo.subjuntivo, pageContent, "subjuntivo");
    renderConjugationGroup(container, "imperativo", data.imperativo, typo.imperativo, pageContent, "imperativo");
    renderConjugationGroup(container, "formas_no_personales", data.formas_no_personales, typo.formas_no_personales, pageContent, "formas_no_personales");
  } catch (cause) {
    showMessage(error, `Error: ${cause.message}`);
  }
}
