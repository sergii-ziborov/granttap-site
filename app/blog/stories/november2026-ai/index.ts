import { composeStory } from "../compose";
import { body as granttapEn } from "./granttap-en";
import { body as granttapRu } from "./granttap-ru";
import { body as permissionsEn } from "./permissions-en";
import { body as permissionsRu } from "./permissions-ru";
import { body as compactionEn } from "./compaction-en";
import { body as compactionRu } from "./compaction-ru";
import { body as tokensEn } from "./tokens-en";
import { body as tokensRu } from "./tokens-ru";
import { body as codemapsEn } from "./codemaps-en";
import { body as codemapsRu } from "./codemaps-ru";

/** Prepared and published on November 30, 2026; November 22–28 are editorial slots. */
const published = "2026-11-30";
const image = (name: string) => `/blog/november2026-ai/${name}.webp`;
const generated = { en: "AI-generated conceptual illustration, not an application screen. ", ru: "Сгенерированная концептуальная иллюстрация, не экран приложения. " };
const slotNote = {
  en: (date: string) => `Prepared and published on November 30, 2026; ${date} is the editorial slot. GrantTap versions and availability are as of November 30. Other products are described in general terms; their own documentation is the reference for current behaviour.`,
  ru: (date: string) => `Подготовлено и опубликовано 30 ноября 2026 года; ${date} — редакционный слот. Версии и доступность GrantTap указаны на 30 ноября. Другие продукты описаны в общих чертах; актуальное поведение смотрите в их собственной документации.`,
};
const category = { en: "Agent practice", ru: "Работа с агентами" };
const claudeCode = { label: "Claude Code repository and documentation links", url: "https://github.com/anthropics/claude-code" };
const codex = { label: "Codex CLI repository and documentation", url: "https://github.com/openai/codex" };
const helper = { label: "granttap-mcp on npm", url: "https://www.npmjs.com/package/granttap-mcp" };
const ru = (source: { label: string; url: string }, label: string) => ({ label, url: source.url });

export const granttapStory = composeStory({
  slug: "granttap-1-0-8-phone-control-coding-agents", date: "2026-11-30", publishedOn: published, reviewedOn: published,
  cover: image("granttap-cover"), inlineIllustration: image("granttap-agents"), additionalIllustration: image("granttap-keys"),
  en: {
    title: "GrantTap 1.0.8: approve and steer coding agents from your phone",
    summary: "GrantTap 1.0.8 for Claude Code, Codex, Cursor and Grok Build: approvals, the live map, the code map, hourly token spend, sign-in and what is still in testing.",
    category: "GrantTap release", body: granttapEn,
    coverAlt: "A round stone plinth with a glowing orange orb in the centre, joined by thin spokes to eight small stone stations, with a phone lying at the front edge.",
    illustrationCaption: generated.en + "Four workstations send orange threads through a sealed glass prism into one phone: one phone following agents on several of your own computers over an end-to-end encrypted link.",
    additionalIllustrationCaption: generated.en + "A locked glass box holding an orange envelope, with a rounded fob, a metal key and a checkered tile in front: sign-in by passkey, password or scan, and the key that opens encrypted chats.",
    closing: "Update, November 30: GrantTap 1.0.9 is on the App Store, computer QR sign-in arrived with it (with GrantTap MCP 0.8.216 or newer), and video is still in testing. Update the app, let the helper update itself, and check each agent's page for what its route supports.",
    editorialNote: "Published on November 30, 2026, and updated the same day: GrantTap 1.0.9 for iPhone and iPad has been on the App Store since November 30, after 1.0.8 on November 28; when the story was written, 1.0.9 was in App Review. GrantTap 1.0.7 for Mac is on the Mac App Store. GrantTap MCP 0.8.218 is on npm. Features in TestFlight are described as in testing. Prices are US prices; the App Store shows local prices and trial eligibility.",
    practice: {
      title: "Bring one computer up to date",
      intro: "Run these in your usual terminal on a computer where your agents work. Node.js 22.13 or newer is required.",
      steps: [
        { title: "Read the helper version", detail: "Token charts in Usage and the full file view on the code map need 0.8.215 or newer.", code: "granttap --version" },
        { title: "Update by hand if it is older", detail: "With automatic updates on, the helper usually gets there by itself. Pairings and history are kept.", code: "npm install -g granttap-mcp@latest" },
        { title: "Check what is still missing", detail: "The Next line names the missing step, for example linking a phone.", code: "granttap status" },
      ],
    },
    sources: [
      { label: "GrantTap on the App Store", url: "https://apps.apple.com/app/id6809739366" },
      { label: "Version history in GrantTap Help", url: "/support" },
      { label: "Pricing and purchase terms", url: "/pricing" },
      { label: "Security and encryption boundaries", url: "/security" },
      { label: "Live map chapter of the GrantTap guide (Russian)", url: "/guide/live-map" },
      helper,
    ],
  },
  ru: {
    title: "GrantTap 1.0.8: одобряйте и направляйте coding-агентов с телефона",
    summary: "GrantTap 1.0.8 для Claude Code, Codex, Cursor и Grok Build: одобрения, карта работы, карта кода, токены по часам, вход и то, что ещё в тестировании.",
    category: "Выпуск GrantTap", body: granttapRu,
    coverAlt: "Круглый каменный постамент со светящимся оранжевым шаром в центре, соединённым тонкими спицами с восемью каменными станциями; у переднего края лежит телефон.",
    illustrationCaption: generated.ru + "Четыре рабочие станции тянут оранжевые нити через запечатанную стеклянную призму к одному телефону: один телефон следит за агентами на нескольких ваших компьютерах по каналу со сквозным шифрованием.",
    additionalIllustrationCaption: generated.ru + "Запертая стеклянная шкатулка с оранжевым конвертом, перед ней округлый брелок, металлический ключ и клетчатая плитка: вход пасскеем, паролем или сканом и ключ, открывающий зашифрованные чаты.",
    closing: "Дополнение от 30 ноября: GrantTap 1.0.9 в App Store, вход компьютера по QR вышел вместе с ней (нужен GrantTap MCP 0.8.216 или новее), а видео ещё в тестировании. Обновите приложение, дайте помощнику обновиться самому и проверьте на странице каждого агента, что поддерживает его маршрут.",
    editorialNote: "Опубликовано 30 ноября 2026 года и дополнено в тот же день: GrantTap 1.0.9 для iPhone и iPad в App Store с 30 ноября, после 1.0.8 от 28 ноября; когда писалась статья, 1.0.9 была на проверке App Review. GrantTap 1.0.7 для Mac доступен в Mac App Store. GrantTap MCP 0.8.218 опубликован в npm. Возможности из TestFlight описаны как находящиеся в тестировании. Цены указаны для США; локальные цены и право на пробный период показывает App Store.",
    practice: {
      title: "Обновите один компьютер",
      intro: "Выполните эти команды в обычном терминале на компьютере, где работают агенты. Нужен Node.js 22.13 или новее.",
      steps: [
        { title: "Узнайте версию помощника", detail: "Графикам токенов в «Расходе» и полному списку файла на карте кода нужна версия 0.8.215 или новее.", code: "granttap --version" },
        { title: "Обновите вручную, если версия старше", detail: "С включёнными автоматическими обновлениями помощник обычно доходит до неё сам. Пары устройств и история сохраняются.", code: "npm install -g granttap-mcp@latest" },
        { title: "Проверьте, чего не хватает", detail: "Строка Next называет недостающий шаг, например привязку телефона.", code: "granttap status" },
      ],
    },
    sources: [
      { label: "GrantTap в App Store", url: "https://apps.apple.com/app/id6809739366" },
      { label: "История версий в справке GrantTap", url: "/support" },
      { label: "Цены и условия покупки", url: "/pricing" },
      { label: "Безопасность и границы шифрования", url: "/security" },
      { label: "Руководство: карта работы", url: "/guide/live-map" },
      ru(helper, "granttap-mcp в npm"),
    ],
  },
});

export const permissionsStory = composeStory({
  slug: "coding-agent-permission-modes-per-chat", date: "2026-11-28", publishedOn: published, reviewedOn: published,
  cover: image("permissions-cover"), inlineIllustration: image("permissions-risk"), additionalIllustration: image("permissions-sandbox"),
  en: {
    title: "Permission modes for coding agents: match trust to the task",
    summary: "Choose permission modes for Claude Code, Codex and other agents per task: what sandboxes and prompts each protect, and which rules no mode should override.",
    category: category.en, body: permissionsEn,
    coverAlt: "A winding path through three gates in a sand landscape: an open arch, a gate with a small bell and a closed stone gate, with an orange capsule travelling toward the bell.",
    illustrationCaption: generated.en + "Four trays holding a book, a pencil, a wrench and a parcel, each inside a thicker orange ring: reading, editing, running commands and sending something off the computer carry rising risk.",
    additionalIllustrationCaption: generated.en + "A workbench inside a glass enclosure beside an open one with tools reaching past its edge: a sandboxed workspace versus full access.",
    closing: "Set the mode per task, let the sandbox carry routine risk, keep prompts for decisions that matter, and put a few rules above every mode.",
    editorialNote: slotNote.en("November 28"),
    practice: {
      title: "Before a long run",
      intro: "Four questions to answer before you leave an agent working on its own.",
      steps: [
        { title: "Can the work be thrown away?", detail: "Run risky changes in a separate branch or worktree so the worst outcome is a deleted branch." },
        { title: "What does the sandbox stop?", detail: "Check whether commands can write outside the workspace or reach the network you did not intend." },
        { title: "Which actions still ask?", detail: "Pushes, deployments, publishing and messages to other people should not run silently." },
        { title: "Are project-wide denies in place?", detail: "Put the rules every chat must inherit in project settings, policy or hooks, not in one chat." },
      ],
    },
    sources: [
      { label: "Questions and approvals chapter of the GrantTap guide (Russian)", url: "/guide/questions-approvals" },
      { label: "Governance chapter of the GrantTap guide (Russian)", url: "/guide/governance" },
      { label: "Mesh and project rules", url: "/project-mesh" },
      claudeCode, codex,
    ],
  },
  ru: {
    title: "Режимы разрешений coding-агента: доверие под задачу",
    summary: "Как выбирать режимы разрешений Claude Code, Codex и других агентов под задачу: что защищают sandbox и запросы и какие правила не отменяет ни один режим.",
    category: category.ru, body: permissionsRu,
    coverAlt: "Извилистая дорожка через три ворот в песчаном пейзаже: открытая арка, ворота с колокольчиком и закрытые каменные ворота; к колокольчику движется оранжевая капсула.",
    illustrationCaption: generated.ru + "Четыре лотка с книгой, карандашом, гаечным ключом и посылкой, каждый в более толстом оранжевом кольце: чтение, правка, запуск команд и отправка наружу несут растущий риск.",
    additionalIllustrationCaption: generated.ru + "Верстак внутри стеклянного короба рядом с открытым, инструменты которого выходят за край: рабочая папка в sandbox против полного доступа.",
    closing: "Задавайте режим под задачу, пусть рутинный риск несёт sandbox, оставляйте запросы для важных решений и ставьте несколько правил выше любого режима.",
    editorialNote: slotNote.ru("28 ноября"),
    practice: {
      title: "Перед долгим запуском",
      intro: "Четыре вопроса, на которые стоит ответить, прежде чем оставить агента работать одного.",
      steps: [
        { title: "Можно ли выбросить работу?", detail: "Ведите рискованные изменения в отдельной ветке или worktree, чтобы худшим исходом было удаление ветки." },
        { title: "Что останавливает sandbox?", detail: "Проверьте, могут ли команды писать за пределами рабочей папки или выходить в сеть без вашего намерения." },
        { title: "Какие действия всё ещё спрашивают?", detail: "Отправка веток, деплой, публикация и сообщения другим людям не должны выполняться молча." },
        { title: "Стоят ли общие запреты проекта?", detail: "Правила, которые наследует каждый чат, держите в настройках проекта, политике или hooks, а не в одном чате." },
      ],
    },
    sources: [
      { label: "Руководство: вопросы и согласования", url: "/guide/questions-approvals" },
      { label: "Руководство: Governance", url: "/guide/governance" },
      { label: "Mesh и правила проекта", url: "/project-mesh" },
      ru(claudeCode, "Репозиторий Claude Code со ссылками на документацию"), ru(codex, "Репозиторий и документация Codex CLI"),
    ],
  },
});

export const compactionStory = composeStory({
  slug: "coding-agent-context-compaction-long-chats", date: "2026-11-26", publishedOn: published, reviewedOn: published,
  cover: image("compaction-cover"), inlineIllustration: image("compaction-gauge"), additionalIllustration: image("compaction-notes"),
  en: {
    title: "Context compaction: keep long coding-agent chats on track",
    summary: "What fills a coding agent's context, what compaction keeps and loses, how to compact on purpose, and when a fresh chat with a sharp brief works better.",
    category: category.en, body: compactionEn,
    coverAlt: "A long paper ribbon unspooling from a roll into a small brass press that folds it into a compact block, with a few loose slips drifting away.",
    illustrationCaption: generated.en + "A ring gauge filling from graphite to red around a stone orb, beside a fresh blank sheet: a filling context window and the choice between compacting and starting fresh.",
    additionalIllustrationCaption: generated.en + "An orange card lowered into an open index-card drawer beside a block of folded pages: writing decisions into a file before a chat is compacted.",
    closing: "Compact at clean boundaries, say what to keep, check what the agent remembers, and keep durable decisions in files that every session reads.",
    editorialNote: slotNote.en("November 26"),
    practice: {
      title: "Compact without losing the thread",
      intro: "A short routine for long sessions in any agent that supports compaction.",
      steps: [
        { title: "Pick a boundary", detail: "Compact after a step is finished and verified, not in the middle of an edit." },
        { title: "Say what to keep", detail: "Ask the compaction to keep decisions, open questions and failing test names." },
        { title: "Check the result", detail: "Ask the agent to restate the goal and constraints in a few lines and add back anything missing." },
        { title: "Move durable facts to files", detail: "Keep requirements and decisions in an instructions file or a notes file in the repository." },
      ],
    },
    sources: [
      { label: "Context and compaction chapter of the GrantTap guide (Russian)", url: "/guide/context-compaction" },
      { label: "Chat chapter of the GrantTap guide (Russian)", url: "/guide/chat" },
      { label: "Context an agent can use: fresh evidence beyond a long chat", url: "/blog/granttap-agent-context-fresh-evidence" },
      claudeCode, codex,
    ],
  },
  ru: {
    title: "Сжатие контекста: как удержать долгий чат с coding-агентом",
    summary: "Чем заполняется контекст coding-агента, что сжатие сохраняет и что теряет, как сжимать намеренно и когда лучше начать новый чат с чёткой постановкой.",
    category: category.ru, body: compactionRu,
    coverAlt: "Длинная бумажная лента разматывается с рулона и уходит в небольшой латунный пресс, который складывает её в компактный блок; несколько обрывков отлетают в сторону.",
    illustrationCaption: generated.ru + "Кольцевая шкала, заполняющаяся от графитового к красному вокруг каменного шара, рядом чистый лист: заполняющееся окно контекста и выбор между сжатием и новым чатом.",
    additionalIllustrationCaption: generated.ru + "Оранжевую карточку опускают в открытый картотечный ящик рядом с блоком сложенных страниц: решения записываются в файл до сжатия чата.",
    closing: "Сжимайте на чистых границах, говорите, что сохранить, проверяйте, что помнит агент, и держите долговечные решения в файлах, которые читает каждый сеанс.",
    editorialNote: slotNote.ru("26 ноября"),
    practice: {
      title: "Сжать и не потерять нить",
      intro: "Короткий порядок для долгих сеансов в любом агенте, который умеет сжимать контекст.",
      steps: [
        { title: "Выберите границу", detail: "Сжимайте после того, как шаг завершён и проверен, а не посреди правки." },
        { title: "Скажите, что сохранить", detail: "Попросите сохранить решения, открытые вопросы и имена падающих тестов." },
        { title: "Проверьте результат", detail: "Попросите агента в нескольких строках повторить цель и ограничения и добавьте то, чего не хватает." },
        { title: "Перенесите долговечное в файлы", detail: "Держите требования и решения в файле инструкций или в файле заметок в репозитории." },
      ],
    },
    sources: [
      { label: "Руководство: контекст и сжатие", url: "/guide/context-compaction" },
      { label: "Руководство: чат, модель и управление", url: "/guide/chat" },
      { label: "Контекст, с которым агент может работать", url: "/blog/granttap-agent-context-fresh-evidence" },
      ru(claudeCode, "Репозиторий Claude Code со ссылками на документацию"), ru(codex, "Репозиторий и документация Codex CLI"),
    ],
  },
});

export const tokensStory = composeStory({
  slug: "coding-agent-token-spend-usage-limits", date: "2026-11-24", publishedOn: published, reviewedOn: published,
  cover: image("tokens-cover"), inlineIllustration: image("tokens-hours"), additionalIllustration: image("tokens-branches"),
  en: {
    title: "Where coding-agent tokens go, and how to stay within limits",
    summary: "Subscription windows versus API billing, what really drives token spend in agent work, and how to read spend by hour, chat and model before a limit stops you.",
    category: category.en, body: tokensEn,
    coverAlt: "Small orange and graphite discs flowing from a miniature workstation along a carved channel into a tall hourglass, with a side loop returning some discs to the start.",
    illustrationCaption: generated.en + "A row of slim stone pillars of varied heights with the tallest in orange: token spend hour by hour over a day, with the busiest hours highlighted.",
    additionalIllustrationCaption: generated.en + "A miniature rail loop whose cart carries orange discs, with smaller loops branching off it: sub-agents and parallel runs multiplying spend.",
    closing: "Make spend visible by hour, chat and model, read less, run narrower, pick the right model, and plan long runs around the window.",
    editorialNote: slotNote.en("November 24"),
    practice: {
      title: "A ten-minute weekly review",
      intro: "Look back once a week; precise accounting is not required.",
      steps: [
        { title: "Find the biggest chats", detail: "Did their results justify the spend?" },
        { title: "Find the bad stops", detail: "Did a limit stop work at a bad moment, and could that run have been split?" },
        { title: "Check the model mix", detail: "Would a lighter model have done the routine work?" },
        { title: "Look for repeated large outputs", detail: "Replace whole-suite test runs and broad searches with narrower commands." },
      ],
    },
    sources: [
      { label: "Usage chapter of the GrantTap guide (Russian)", url: "/guide/usage-reports" },
      { label: "Limits chapter of the GrantTap guide (Russian)", url: "/guide/limits" },
      { label: "When a coding agent hits its subscription limit", url: "/blog/granttap-subscription-limits-auto-continue" },
      claudeCode, codex,
    ],
  },
  ru: {
    title: "Куда уходят токены coding-агента и как уложиться в лимиты",
    summary: "Окна подписки и оплата API, что на самом деле расходует токены в работе агентов и как видеть расход по часам, чатам и моделям до того, как упрётесь в лимит.",
    category: category.ru, body: tokensRu,
    coverAlt: "Маленькие оранжевые и графитовые диски текут из миниатюрной рабочей станции по желобу в высокие песочные часы; боковая петля возвращает часть дисков к началу.",
    illustrationCaption: generated.ru + "Ряд тонких каменных столбиков разной высоты, самые высокие — оранжевые: расход токенов по часам за день с выделенными самыми загруженными часами.",
    additionalIllustrationCaption: generated.ru + "Миниатюрная кольцевая железная дорога с вагонеткой оранжевых дисков и ответвляющимися малыми кольцами: вложенные агенты и параллельные запуски умножают расход.",
    closing: "Сделайте расход видимым по часам, чатам и моделям, читайте меньше, запускайте уже, выбирайте подходящую модель и планируйте долгие запуски с учётом окна.",
    editorialNote: slotNote.ru("24 ноября"),
    practice: {
      title: "Еженедельный разбор за десять минут",
      intro: "Раз в неделю посмотрите назад; точный учёт не нужен.",
      steps: [
        { title: "Найдите самые затратные чаты", detail: "Оправдал ли результат расход?" },
        { title: "Найдите неудачные остановки", detail: "Останавливал ли лимит работу в плохой момент и можно ли было разделить запуск?" },
        { title: "Проверьте набор моделей", detail: "Справилась бы с рутиной более лёгкая модель?" },
        { title: "Ищите повторяющийся большой вывод", detail: "Замените прогон всех тестов и широкий поиск более узкими командами." },
      ],
    },
    sources: [
      { label: "Руководство: расход", url: "/guide/usage-reports" },
      { label: "Руководство: ограничения", url: "/guide/limits" },
      { label: "Когда coding-агент упирается в лимит подписки", url: "/blog/granttap-subscription-limits-auto-continue" },
      ru(claudeCode, "Репозиторий Claude Code со ссылками на документацию"), ru(codex, "Репозиторий и документация Codex CLI"),
    ],
  },
});

export const codemapsStory = composeStory({
  slug: "code-maps-static-analysis-for-coding-agents", date: "2026-11-22", publishedOn: published, reviewedOn: published,
  cover: image("codemaps-cover"), inlineIllustration: image("codemaps-inspect"), additionalIllustration: image("codemaps-impact"),
  en: {
    title: "Code maps and static analysis: give coding agents the big picture",
    summary: "How a code map built by static analysis helps an agent plan a change with its real reach in view, how to review against it, and where static analysis stops.",
    category: category.en, body: codemapsEn,
    coverAlt: "An isometric miniature city of graphite and sand towers on an ivory board, joined along the ground by thin glowing orange streets.",
    illustrationCaption: generated.en + "One tower lifted above a miniature city and opened like a cabinet, its shelves holding pebbles, blocks and tiles, with a magnifying lens beside it: opening a file to see its functions, types and constants.",
    additionalIllustrationCaption: generated.en + "A grid of stone tiles with one glowing orange tile and threads to a few raised tiles: finding what depends on a piece of code before an agent changes it.",
    closing: "A code map makes the codebase legible: the agent spends its context on the change, and you review the change against its real reach.",
    editorialNote: slotNote.en("November 22"),
    practice: {
      title: "Use a map around one change",
      intro: "A routine for any agent and any code-map tool.",
      steps: [
        { title: "List dependents first", detail: "Before editing, the agent locates the symbol and lists its direct dependents from the map, not from a text search." },
        { title: "Classify the change", detail: "Internal to one file, visible to a module, or part of a public interface." },
        { title: "Plan files and tests", detail: "The plan names the files the agent expects to touch and the tests that cover them." },
        { title: "Compare plan and diff", detail: "After the edit, check for files outside the plan and changed signatures with dependents left behind." },
      ],
    },
    sources: [
      { label: "Graph and Health chapter of the GrantTap guide (Russian)", url: "/guide/graph-health" },
      { label: "Engine chapter of the GrantTap guide (Russian)", url: "/guide/engine" },
      { label: "Mesh: one project across repositories and computers", url: "/blog/granttap-mesh-repositories-computers" },
      { label: "Use Graph and Health to investigate a code boundary", url: "/blog/granttap-graph-health-investigate-code-boundaries" },
    ],
  },
  ru: {
    title: "Карты кода и статический анализ: общая картина для coding-агента",
    summary: "Как карта кода из статического анализа помогает агенту планировать изменение с учётом реального охвата, как сверять по ней работу и где пределы анализа.",
    category: category.ru, body: codemapsRu,
    coverAlt: "Изометрический миниатюрный город из графитовых и песочных башен на светлой доске, соединённых по земле тонкими светящимися оранжевыми улицами.",
    illustrationCaption: generated.ru + "Одна башня приподнята над миниатюрным городом и раскрыта как шкаф, на полках — камешки, блоки и плитки, рядом лупа: открыть файл и увидеть его функции, типы и константы.",
    additionalIllustrationCaption: generated.ru + "Сетка каменных плиток, одна светится оранжевым, и нити от неё к нескольким приподнятым плиткам: найти, что зависит от куска кода, прежде чем агент его изменит.",
    closing: "Карта кода делает кодовую базу читаемой: агент тратит контекст на само изменение, а вы проверяете изменение по его реальному охвату.",
    editorialNote: slotNote.ru("22 ноября"),
    practice: {
      title: "Карта вокруг одного изменения",
      intro: "Порядок для любого агента и любого инструмента карт кода.",
      steps: [
        { title: "Сначала зависимые", detail: "Перед правкой агент находит символ и перечисляет его прямых зависимых по карте, а не по текстовому поиску." },
        { title: "Классифицируйте изменение", detail: "Внутри одного файла, видимое модулю или часть публичного интерфейса." },
        { title: "Спланируйте файлы и тесты", detail: "В плане названы файлы, которые агент собирается затронуть, и тесты, которые их покрывают." },
        { title: "Сравните план и diff", detail: "После правки ищите файлы вне плана и изменённые сигнатуры с забытыми зависимыми." },
      ],
    },
    sources: [
      { label: "Руководство: Graph и Health", url: "/guide/graph-health" },
      { label: "Руководство: Engine", url: "/guide/engine" },
      { label: "Mesh: один проект на несколько репозиториев и компьютеров", url: "/blog/granttap-mesh-repositories-computers" },
      { label: "Как исследовать границы кода через Graph и Health", url: "/blog/granttap-graph-health-investigate-code-boundaries" },
    ],
  },
});

export const novemberAiStories = [granttapStory, permissionsStory, compactionStory, tokensStory, codemapsStory];
