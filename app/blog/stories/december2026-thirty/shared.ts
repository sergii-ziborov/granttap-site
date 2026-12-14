/**
 * Thirty journal stories prepared in December 2026 for the free editorial slots between
 * September 25 and December 12. `date` keeps each story's editorial slot; `published` is the
 * real day the story goes live and is set once, when the batch is released.
 */
export const published = "2026-12-12";

const label = {
  en: new Date(`${published}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }),
  ru: new Date(`${published}T12:00:00Z`).toLocaleDateString("ru-RU", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }),
};

export const image = (name: string) => `/blog/december2026-thirty/${name}.webp`;

export const generated = {
  en: "AI-generated conceptual illustration, not an application screen. ",
  ru: "Сгенерированная концептуальная иллюстрация, не экран приложения. ",
};

/** GrantTap facts every story states: what is released on the day of publication. */
export const productFacts = {
  en: "GrantTap facts are as of December 12, 2026: GrantTap 1.0.12 for iPhone and iPad on the App Store, GrantTap 1.0.10 for Mac on the Mac App Store, and GrantTap MCP 0.8.243 on npm.",
  ru: "Факты о GrantTap — на 12 декабря 2026 года: GrantTap 1.0.12 для iPhone и iPad в App Store, GrantTap 1.0.10 для Mac в Mac App Store, GrantTap MCP 0.8.243 в npm.",
};

/** The note under a story: when it was really published, which slot it fills, and what it rests on. */
export const editorialNote = {
  en: (slot: string, extra = "") =>
    `Prepared and published on ${label.en}; ${slot} is the editorial slot. ${productFacts.en}${extra ? " " + extra : ""}`,
  ru: (slot: string, extra = "") =>
    `Подготовлено и опубликовано ${label.ru}; ${slot} — редакционный слот. ${productFacts.ru}${extra ? " " + extra : ""}`,
};

/**
 * The second batch keeps its own release day and the facts of that day; the first five keep theirs.
 * `second.published` is set to the real day when the batch is released.
 */
const secondPublished = "2026-12-14";
const secondLabel = {
  en: new Date(`${secondPublished}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }),
  ru: new Date(`${secondPublished}T12:00:00Z`).toLocaleDateString("ru-RU", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }),
};
const secondFacts = {
  en: "GrantTap facts are as of December 14, 2026: GrantTap 1.0.12 for iPhone and iPad on the App Store, GrantTap 1.0.10 for Mac on the Mac App Store, and GrantTap MCP 0.8.247 on npm.",
  ru: "Факты о GrantTap — на 14 декабря 2026 года: GrantTap 1.0.12 для iPhone и iPad в App Store, GrantTap 1.0.10 для Mac в Mac App Store, GrantTap MCP 0.8.247 в npm.",
};
export const second = {
  published: secondPublished,
  reviewed: "2026-12-13",
  editorialNote: {
    en: (slot: string, extra = "") =>
      `Published on ${secondLabel.en}; ${slot} is the editorial slot. ${secondFacts.en}${extra ? " " + extra : ""}`,
    ru: (slot: string, extra = "") =>
      `Опубликовано ${secondLabel.ru}; ${slot} — редакционный слот. ${secondFacts.ru}${extra ? " " + extra : ""}`,
  },
};
