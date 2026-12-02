import { composeStory } from "../compose";
import { body as videoEn } from "./video-en";
import { body as videoRu } from "./video-ru";
import { body as chatkeyEn } from "./chatkey-en";
import { body as chatkeyRu } from "./chatkey-ru";
import { body as instructionsEn } from "./instructions-en";
import { body as instructionsRu } from "./instructions-ru";
import { body as hooksEn } from "./hooks-en";
import { body as hooksRu } from "./hooks-ru";
import { body as reproEn } from "./repro-en";
import { body as reproRu } from "./repro-ru";

/** Prepared and published on December 2, 2026; November 23–December 1 are editorial slots. */
const published = "2026-12-02";
const image = (name: string) => `/blog/december2026-five/${name}.webp`;
const generated = { en: "AI-generated conceptual illustration, not an application screen. ", ru: "Сгенерированная концептуальная иллюстрация, не экран приложения. " };
const slotNote = {
  en: (date: string) => `Prepared and published on December 2, 2026; ${date} is the editorial slot. Other products are described in general terms from their own documentation, which is the reference for their current behaviour.`,
  ru: (date: string) => `Подготовлено и опубликовано 2 декабря 2026 года; ${date} — редакционный слот. Другие продукты описаны в общих чертах по их собственной документации; актуальное поведение смотрите в ней.`,
};
const productNote = {
  en: (date: string) => `Prepared and published on December 2, 2026; ${date} is the editorial slot. GrantTap facts are as of December 2: GrantTap 1.0.10 for iPhone and iPad on the App Store since December 1, GrantTap 1.0.10 for Mac on the Mac App Store, 1.0.11 in App Review, and GrantTap MCP 0.8.230 on npm.`,
  ru: (date: string) => `Подготовлено и опубликовано 2 декабря 2026 года; ${date} — редакционный слот. Факты о GrantTap — на 2 декабря: GrantTap 1.0.10 для iPhone и iPad в App Store с 1 декабря, GrantTap 1.0.10 для Mac в Mac App Store, 1.0.11 на проверке App Review, GrantTap MCP 0.8.230 в npm.`,
};

export const videoStory = composeStory({
  slug: "granttap-send-video-to-coding-agent-iphone", date: "2026-12-01", publishedOn: published, reviewedOn: published,
  cover: image("video-cover"), inlineIllustration: image("video-frames"), additionalIllustration: image("video-fit"),
  en: {
    title: "Send a video to your coding agent from iPhone with GrantTap",
    summary: "Send a video to your coding agent from iPhone: how GrantTap 1.0.10 shrinks it, picks six timed frames, and what Claude Code, Codex or Grok sees.",
    category: "GrantTap feature", body: videoEn,
    coverAlt: "A smartphone with a plain dark blank screen stands on a round stone plinth, and a ribbon of six small translucent glass frames unspools from its screen toward a miniature desktop workstation, with the fourth frame glowing orange.",
    illustrationCaption: generated.en + "A long stone rail with six upright glass tiles and a glowing orange thread carrying a bead under each tile, with a long orange ribbon trailing behind them: a video reduced to a handful of frames, each with its moment in time.",
    additionalIllustrationCaption: generated.en + "A sand hourglass beside a stone press that squeezes a long ribbon into a short folded stack tied with orange: a video limited to about a minute and shrunk to fit one message.",
    closing: "Film one short, steady clip of one problem, write what to look at and when, and check the frames before you send: the agent reads those six pictures and your words, not the motion.",
    editorialNote: productNote.en("December 1"),
    practice: {
      title: "Film a bug for your agent",
      intro: "Five steps you can take today with GrantTap 1.0.10 on iPhone or iPad, in a chat with Claude Code, Codex or Grok Build.",
      steps: [
        { title: "Check the helper on the computer", detail: "An installed GrantTap MCP keeps itself current; 0.8.230 is the current version on npm.", code: "granttap --version" },
        { title: "Pick or record the video", detail: "Tap + in the composer, then Photos or Videos, Camera (a recording stops at 60 seconds) or Choose Files. Start just before the action and stop just after it." },
        { title: "Keep it under a minute, ideally much less", detail: "The six frames are spread evenly over the clip: over 15 seconds they are 2.5 seconds apart, over a full minute ten seconds apart." },
        { title: "Write what to look at", detail: "Say what you did, what you expected, what happened and at about which second. Describe any sound that matters; the frames carry none." },
        { title: "Check the frames before sending", detail: "Wait for Preparing… to finish. If the tile says \"of\", only the start goes. Tap the frames: if the key moment is in none of them, film a shorter clip or add a screenshot." },
      ],
    },
    sources: [
      { label: "Vision guide: image formats, limits and token cost (Anthropic)", url: "https://platform.claude.com/docs/en/build-with-claude/vision" },
      { label: "Claude Code common workflows: work with images", url: "https://code.claude.com/docs/en/common-workflows#work-with-images" },
      { label: "Codex documentation: image inputs", url: "https://learn.chatgpt.com/docs/image-inputs?surface=cli" },
      { label: "Grok Build repository (xAI)", url: "https://github.com/xai-org/grok-build" },
      { label: "Files, images and voice chapter of the GrantTap guide (Russian)", url: "/guide/files-voice" },
      { label: "GrantTap for iPhone and iPad", url: "/iphone" },
      { label: "Security and encryption boundaries", url: "/security" },
    ],
  },
  ru: {
    title: "Видео для coding-агента с iPhone: как это работает в GrantTap",
    summary: "Как отправить видео coding-агенту с iPhone в GrantTap 1.0.10: до минуты, сжатие на телефоне, шесть кадров со временем и что видят Claude, Codex и Grok.",
    category: "Возможность GrantTap", body: videoRu,
    coverAlt: "Смартфон с тёмным пустым экраном стоит на круглом каменном постаменте, и из его экрана к миниатюрной рабочей станции разматывается лента из шести маленьких полупрозрачных стеклянных кадров, четвёртый из которых светится оранжевым.",
    illustrationCaption: generated.ru + "Длинный каменный рельс с шестью стоящими стеклянными плитками и светящейся оранжевой нитью с бусиной под каждой плиткой, а позади вьётся длинная оранжевая лента: видео, сведённое к нескольким кадрам, у каждого из которых свой момент времени.",
    additionalIllustrationCaption: generated.ru + "Песочные часы рядом с каменным прессом, который сжимает длинную ленту в короткую сложенную стопку, перевязанную оранжевым: видео, ограниченное примерно минутой и уменьшенное, чтобы поместиться в одно сообщение.",
    closing: "Снимите один короткий неподвижный ролик про одну проблему, напишите, куда смотреть и на какой секунде, и проверьте кадры перед отправкой: агент читает эти шесть картинок и ваши слова, а не движение.",
    editorialNote: productNote.ru("1 декабря"),
    practice: {
      title: "Снимите ошибку для агента",
      intro: "Пять шагов, которые можно сделать уже сегодня с GrantTap 1.0.10 на iPhone или iPad в чате с Claude Code, Codex или Grok Build.",
      steps: [
        { title: "Проверьте помощник на компьютере", detail: "Установленный GrantTap MCP обновляется сам; текущая версия в npm — 0.8.230.", code: "granttap --version" },
        { title: "Выберите или запишите видео", detail: "Нажмите + в composer, затем «Фото или видео», «Камера» (запись останавливается на 60 секундах) или «Выбрать файлы». Начните чуть раньше действия и остановитесь сразу после него." },
        { title: "Уложитесь в минуту, а лучше намного меньше", detail: "Шесть кадров распределяются по ролику равномерно: в 15 секундах они идут через 2,5 секунды, в целой минуте — через десять." },
        { title: "Напишите, куда смотреть", detail: "Что вы сделали, чего ждали, что произошло и примерно на какой секунде. Если важен звук, опишите его словами: в кадрах звука нет." },
        { title: "Проверьте кадры перед отправкой", detail: "Дождитесь, пока исчезнет «Готовим…». Если на плитке есть «из», уйдёт только начало. Нажмите на кадры: если нужного момента нет ни на одном, снимите короче или добавьте скриншот." },
      ],
    },
    sources: [
      { label: "Руководство Anthropic по зрению: форматы, ограничения и стоимость изображений", url: "https://platform.claude.com/docs/en/build-with-claude/vision" },
      { label: "Типовые сценарии Claude Code: работа с изображениями", url: "https://code.claude.com/docs/en/common-workflows#work-with-images" },
      { label: "Документация Codex: входные изображения", url: "https://learn.chatgpt.com/docs/image-inputs?surface=cli" },
      { label: "Репозиторий Grok Build (xAI)", url: "https://github.com/xai-org/grok-build" },
      { label: "Руководство: файлы, изображения и голос", url: "/guide/files-voice" },
      { label: "GrantTap для iPhone и iPad", url: "/iphone" },
      { label: "Безопасность и границы шифрования", url: "/security" },
    ],
  },
});

export const chatKeyStory = composeStory({
  slug: "granttap-chat-key-browser-end-to-end-encryption", date: "2026-11-29", publishedOn: published, reviewedOn: published,
  cover: image("chatkey-cover"), inlineIllustration: image("chatkey-boundary"), additionalIllustration: image("chatkey-tradeoff"),
  en: {
    title: "The chat key: read agent chats in a browser, encrypted",
    summary: "How the GrantTap chat key lets you read agent chats in a browser: what the iPhone hands over, what the account stores, the real risk and how to remove it.",
    category: "GrantTap feature", body: chatkeyEn,
    coverAlt: "A phone with a blank screen on a stone plinth at left and an open miniature laptop with a blank screen at right, joined by a thin bridge along which a clear glass box carries a brass key with an orange bow.",
    illustrationCaption: generated.en + "Sealed glass envelopes with orange wax seals glide along a channel in a low stone wall and pass through a plain stone relay tower that sends them on unopened: a relay that carries encrypted messages it cannot read.",
    additionalIllustrationCaption: generated.en + "Two small stone vaults, the left closed behind a heavy round door with a tiny orange light, the right open with a brass key on a shelf and an identical key on its threshold: keeping the chat key only on the phone versus also storing it with the account so browsers can read chats.",
    closing: "Give the chat key only to a browser and an account you trust, check the account's device list now and then, and remove the key in Devices or on the account page when you no longer need chats in the browser.",
    editorialNote: productNote.en("November 29"),
    practice: {
      title: "Before you give a browser the key",
      intro: "Five checks that take a few minutes, on the phone and at the computer in front of you.",
      steps: [
        { title: "Make sure it is your browser", detail: "Your own computer and a browser profile only you use: not a shared, borrowed or centrally managed machine, and not a profile full of extensions that can read every site." },
        { title: "Check the account and the code", detail: "On the account page, confirm you are signed in to the right account. On the phone, approve only a code you opened yourself on granttap.com, and compare the browser and time the sheet shows." },
        { title: "Wake the computers you want covered", detail: "In 1.0.10 the phone waits for each computer. On each one, check that the helper is running and the GrantTap account line says Signed in; after the handover, compare the computer count shown with the stored key.", code: "granttap status" },
        { title: "Find the remove button first", detail: "On the iPhone: Devices → Chat key for browsers → Remove the key from my account. On the website: Encryption key on the account page. Then remove each web key under Devices → Manage computer → Phones." },
        { title: "Sign out where you will not return", detail: "Sign the browser out in Devices or on the account page, and use Forget this browser on the control page if you also connected computers to it directly." },
      ],
    },
    sources: [
      { label: "Security and encryption boundaries", url: "/security" },
      { label: "Browser control chapter of the GrantTap guide (Russian)", url: "/guide/browser-control" },
      { label: "Device management chapter of the GrantTap guide (Russian)", url: "/guide/device-management" },
      { label: "MDN: Same-origin policy", url: "https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy" },
      { label: "MDN: CryptoKey.extractable", url: "https://developer.mozilla.org/en-US/docs/Web/API/CryptoKey/extractable" },
      { label: "MDN: IndexedDB API", url: "https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API" },
    ],
  },
  ru: {
    title: "Ключ чатов: агентские чаты в браузере и сквозное шифрование",
    summary: "Как ключ чатов GrantTap открывает агентские чаты в браузере: что передаёт iPhone, что хранит аккаунт, в чём реальный риск и как удалить ключ.",
    category: "Возможность GrantTap", body: chatkeyRu,
    coverAlt: "Телефон с пустым экраном на каменном постаменте слева и открытый миниатюрный ноутбук с пустым экраном справа, соединённые тонким мостиком, по которому прозрачная стеклянная шкатулка везёт латунный ключ с оранжевым кольцом.",
    illustrationCaption: generated.ru + "Запечатанные стеклянные конверты с оранжевыми сургучными печатями скользят по желобу в низкой каменной стене и проходят сквозь простую каменную башню relay, которая передаёт их дальше нераспечатанными: relay переносит зашифрованные сообщения, которые не может прочитать.",
    additionalIllustrationCaption: generated.ru + "Два маленьких каменных хранилища: левое закрыто тяжёлой круглой дверью с крошечным оранжевым огоньком, правое открыто, на полке лежит латунный ключ, а на пороге второй такой же: ключ чатов только на телефоне против ключа, сохранённого ещё и в аккаунте, чтобы браузеры могли читать чаты.",
    closing: "Передавайте ключ чатов только доверенному браузеру и аккаунту, время от времени проверяйте список устройств и удаляйте ключ в «Устройствах» или на странице аккаунта, когда чаты в браузере больше не нужны.",
    editorialNote: productNote.ru("29 ноября"),
    practice: {
      title: "Прежде чем дать браузеру ключ",
      intro: "Пять проверок на несколько минут — на телефоне и на компьютере перед вами.",
      steps: [
        { title: "Убедитесь, что браузер ваш", detail: "Собственный компьютер и профиль браузера, которым пользуетесь только вы: не общая, чужая или управляемая кем-то другим машина и не профиль с расширениями, которые читают все сайты." },
        { title: "Проверьте аккаунт и код", detail: "На странице аккаунта убедитесь, что вошли в нужный аккаунт. На телефоне подтверждайте только код, который сами открыли на granttap.com, и сверяйте браузер и время запроса в листе подтверждения." },
        { title: "Включите нужные компьютеры", detail: "В 1.0.10 телефон ждёт каждый компьютер. На каждом проверьте, что помощник работает, а строка GrantTap account показывает Signed in; после передачи сверьте число компьютеров рядом с сохранённым ключом.", code: "granttap status" },
        { title: "Найдите кнопку удаления заранее", detail: "На iPhone: Устройства → «Ключ чатов для браузеров» → «Удалить ключ из моего аккаунта». На сайте: раздел «Ключ шифрования» на странице аккаунта. Затем уберите веб-ключи в Устройства → Управление компьютером → Телефоны." },
        { title: "Выходите там, куда не вернётесь", detail: "Отключите браузер в «Устройствах» или на странице аккаунта, а если подключали к нему компьютеры напрямую, нажмите Forget this browser на странице управления." },
      ],
    },
    sources: [
      { label: "Безопасность и границы шифрования", url: "/security" },
      { label: "Руководство: GrantTap в браузере", url: "/guide/browser-control" },
      { label: "Руководство: Devices — управление компьютером", url: "/guide/device-management" },
      { label: "MDN: политика одного источника (same-origin policy)", url: "https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy" },
      { label: "MDN: свойство CryptoKey.extractable", url: "https://developer.mozilla.org/en-US/docs/Web/API/CryptoKey/extractable" },
      { label: "MDN: IndexedDB API", url: "https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API" },
    ],
  },
});

export const instructionsStory = composeStory({
  slug: "agents-md-claude-md-project-instructions", date: "2026-11-27", publishedOn: published, reviewedOn: published,
  cover: image("instructions-cover"), inlineIllustration: image("instructions-nested"), additionalIllustration: image("instructions-concise"),
  en: {
    title: "AGENTS.md and CLAUDE.md: project instructions that work",
    summary: "How to write AGENTS.md and CLAUDE.md project instructions for coding agents: what to include, what to leave out, nesting, imports and testing.",
    category: "Agent practice", body: instructionsEn,
    coverAlt: "An architectural stone model of a small workshop building with an open doorway, a plain blank ivory plaque beside the doorway and a thin orange thread running from the plaque inside to a workbench.",
    illustrationCaption: generated.en + "Three shallow stone trays stacked like terraces, each holding a blank ivory card, with the card on the smallest, highest tray glowing along an orange edge: nested instruction files, where the one closest to the work adds the most specific rules.",
    additionalIllustrationCaption: generated.en + "A graphite balance scale on which one small neat card with an orange corner outweighs a tall untidy stack of blank papers: short, specific instructions outweighing a long pile of general advice.",
    closing: "Keep one short AGENTS.md that every agent reads, write only what the agent cannot infer, enforce hard limits with hooks and permissions, and test the file by asking the agent to restate it.",
    editorialNote: slotNote.en("November 27"),
    practice: {
      title: "Write a first AGENTS.md in fifteen minutes",
      intro: "Do this in a repository you know well. Nothing here changes code; the only new file is the one you write yourself.",
      steps: [
        { title: "List the commands the project already has", detail: "In a JavaScript project this prints the scripts from package.json; in other stacks read the Makefile or the CI configuration. Copy the exact lines for install, build, one test, all tests and lint.", code: "npm run" },
        { title: "Write down what the agent cannot guess", detail: "Create AGENTS.md in the repository root with short sections for commands, surprises in the layout, conventions that differ from defaults and the definition of done. Leave out secrets, this week's facts and anything that must be enforced." },
        { title: "Check the length", detail: "Aim for well under 200 lines. Move package-specific parts into nested files and occasional procedures into skills or path-scoped rules.", code: "wc -l AGENTS.md" },
        { title: "Point Claude Code at the same file", detail: "If the repository already has a CLAUDE.md, put the line @AGENTS.md at its top and keep only Claude-specific notes below it. Without any CLAUDE.md, recent Claude Code versions read AGENTS.md by themselves; /context all shows what loaded." },
        { title: "Ask the agent to restate it", detail: "This is the check from the Codex documentation; in Claude Code, ask the same in a new session. Then ask for the single-test command and the definition of done, give a small task and watch the first command the agent runs.", code: "codex --ask-for-approval never \"Summarize the current instructions.\"" },
      ],
    },
    sources: [
      { label: "AGENTS.md: the open format and its FAQ", url: "https://agents.md" },
      { label: "Codex documentation: custom instructions with AGENTS.md", url: "https://learn.chatgpt.com/docs/agent-configuration/agents-md" },
      { label: "Claude Code documentation: CLAUDE.md files, imports and AGENTS.md", url: "https://code.claude.com/docs/en/memory" },
      { label: "Cursor rules documentation (docs.cursor.com now opens it at docs.grok.com)", url: "https://docs.grok.com/build/agents-window/rules" },
      { label: "AGENTS.md in the Grok Build terminal interface", url: "https://docs.grok.com/build/features/project-rules" },
      { label: "New task chapter of the GrantTap guide (Russian)", url: "/guide/new-task" },
      { label: "Project configuration chapter of the GrantTap guide (Russian)", url: "/guide/project-configuration" },
    ],
  },
  ru: {
    title: "AGENTS.md и CLAUDE.md: инструкции проекта для coding-агентов",
    summary: "Инструкции проекта для coding-агентов в AGENTS.md и CLAUDE.md: что включать, чего не писать, вложенные файлы, импорты и как проверить, что агент их прочитал.",
    category: "Работа с агентами", body: instructionsRu,
    coverAlt: "Архитектурный каменный макет небольшой мастерской с открытым дверным проёмом; рядом с проёмом чистая табличка цвета слоновой кости, от неё внутрь к верстаку тянется тонкая оранжевая нить.",
    illustrationCaption: generated.ru + "Три неглубоких каменных лотка, поставленные террасами, в каждом чистая карточка цвета слоновой кости, а карточка на самом маленьком, верхнем лотке светится оранжевым краем: вложенные файлы инструкций, где ближайший к работе добавляет самые конкретные правила.",
    additionalIllustrationCaption: generated.ru + "Графитовые весы, на которых одна небольшая аккуратная карточка с оранжевым уголком перевешивает высокую неряшливую стопку чистых листов: короткие и конкретные инструкции весят больше длинной груды общих советов.",
    closing: "Держите один короткий AGENTS.md, который читает каждый агент, пишите в нём только то, что агент не выведет сам, обеспечивайте жёсткие границы через hooks и разрешения и проверяйте файл, прося агента пересказать его.",
    editorialNote: slotNote.ru("27 ноября"),
    practice: {
      title: "Первый AGENTS.md за пятнадцать минут",
      intro: "Сделайте это в репозитории, который хорошо знаете. Код здесь не меняется; единственный новый файл — тот, который вы напишете сами.",
      steps: [
        { title: "Соберите команды, которые уже есть в проекте", detail: "В проекте на JavaScript эта команда выводит scripts из package.json; в других стеках загляните в Makefile или конфигурацию CI. Скопируйте точные строки для установки, сборки, одного теста, всех тестов и линтера.", code: "npm run" },
        { title: "Запишите то, что агент не угадает", detail: "Создайте AGENTS.md в корне репозитория с короткими разделами: команды, сюрпризы в структуре, соглашения, отличающиеся от умолчаний, и критерий готовности. Не пишите туда секреты, факты этой недели и то, что нужно обеспечивать принудительно." },
        { title: "Проверьте длину", detail: "Стремитесь к размеру заметно меньше 200 строк. Части для отдельных пакетов вынесите во вложенные файлы, а редкие процедуры — в навыки или правила с областью путей.", code: "wc -l AGENTS.md" },
        { title: "Подключите Claude Code к тому же файлу", detail: "Если в репозитории уже есть CLAUDE.md, поставьте в его начало строку @AGENTS.md и оставьте ниже только заметки для Claude. Без CLAUDE.md свежие версии Claude Code читают AGENTS.md сами; что загрузилось, покажет /context all." },
        { title: "Попросите агента пересказать файл", detail: "Это проверка из документации Codex; в Claude Code задайте тот же вопрос в новом сеансе. Затем спросите команду для одного теста и критерий готовности, дайте небольшую задачу и посмотрите, какую команду агент запустит первой.", code: "codex --ask-for-approval never \"Summarize the current instructions.\"" },
      ],
    },
    sources: [
      { label: "AGENTS.md: открытый формат и ответы на вопросы", url: "https://agents.md" },
      { label: "Документация Codex: инструкции в AGENTS.md", url: "https://learn.chatgpt.com/docs/agent-configuration/agents-md" },
      { label: "Документация Claude Code: файлы CLAUDE.md, импорты и AGENTS.md", url: "https://code.claude.com/docs/en/memory" },
      { label: "Документация правил Cursor (docs.cursor.com теперь открывает её на docs.grok.com)", url: "https://docs.grok.com/build/agents-window/rules" },
      { label: "AGENTS.md в терминальном интерфейсе Grok Build", url: "https://docs.grok.com/build/features/project-rules" },
      { label: "Руководство: новая задача", url: "/guide/new-task" },
      { label: "Руководство: настройка проекта", url: "/guide/project-configuration" },
    ],
  },
});

export const hooksStory = composeStory({
  slug: "coding-agent-hooks-guardrails", date: "2026-11-25", publishedOn: published, reviewedOn: published,
  cover: image("hooks-cover"), inlineIllustration: image("hooks-block"), additionalIllustration: image("hooks-after"),
  en: {
    title: "Hooks for coding agents: guardrails on every tool call",
    summary: "Hooks for coding agents in Claude Code, Codex and Cursor: block risky tool calls, format edits, add context, avoid fail-open hooks, roll out to a team.",
    category: "Agent practice", body: hooksEn,
    coverAlt: "A long curving graphite track carrying small identical stone blocks through two slim stone arches, one before a workbench and one after it, each with a small glowing orange lamp.",
    illustrationCaption: generated.en + "A graphite track with a switch point where most blocks go straight on while one block with an orange band is diverted onto a short spur ending at a stone buffer: a hook that stops one dangerous command while ordinary work continues.",
    additionalIllustrationCaption: generated.en + "A stone polishing station on a track where rough blocks enter and leave as crisp squared blocks with a faint orange glow inside: a hook that formats and checks files after an agent edits them.",
    closing: "Write the rule in the instructions, enforce the few invariants that matter with fast, tested hooks that fail closed, and leave the real boundary to the sandbox and permission rules.",
    editorialNote: slotNote.en("November 25"),
    practice: {
      title: "Add your first guard",
      intro: "One rule, one script, tested before it runs for the whole team. The commands below come from Claude Code's hooks documentation.",
      steps: [
        { title: "Pick one rule", detail: "Choose an invariant with a mechanical test, such as no edits to generated files or no force-push to the main branch, and write it in your instruction file first." },
        { title: "Write a small script", detail: "Read the event JSON from standard input, exit 0 when the call is fine, and exit 2 with a one-line reason on standard error when it is not. Exit 1 does not block." },
        { title: "Test it by hand", detail: "Pipe a sample event into your script and check the exit code, then repeat with a call it must block, a near miss and input that is not JSON. Replace the path with your script's.", code: "echo '{\"tool_name\":\"Bash\",\"tool_input\":{\"command\":\"ls\"}}' | ./my-hook.sh; echo $?" },
        { title: "Add it to project settings", detail: "Register it under PreToolUse in .claude/settings.json, consider onFailure set to block for a guard, then type this in Claude Code to see the hook and its source, and trigger a harmless matching call in a scratch repository.", code: "/hooks" },
        { title: "Review it like code", detail: "Commit the script with its sample events, get it reviewed, and read the first runs in the debug log for hook errors and slow runs.", code: "claude --debug" },
      ],
    },
    sources: [
      { label: "Claude Code hooks reference", url: "https://code.claude.com/docs/en/hooks" },
      { label: "Claude Code guide: automate actions with hooks", url: "https://code.claude.com/docs/en/hooks-guide" },
      { label: "Codex hooks documentation", url: "https://developers.openai.com/codex/hooks" },
      { label: "Questions and approvals chapter of the GrantTap guide (Russian)", url: "/guide/questions-approvals" },
      { label: "Governance chapter of the GrantTap guide (Russian)", url: "/guide/governance" },
      { label: "Restrictions chapter of the GrantTap guide (Russian)", url: "/guide/restrictions" },
      { label: "Security and encryption boundaries", url: "/security" },
    ],
  },
  ru: {
    title: "Хуки coding-агентов: страховка на каждом вызове инструмента",
    summary: "Хуки coding-агентов в Claude Code, Codex и Cursor: блокировка опасных вызовов, форматирование правок, контекст, сбои хуков и внедрение в команде.",
    category: "Работа с агентами", body: hooksRu,
    coverAlt: "Длинный изогнутый графитовый путь везёт одинаковые каменные блоки через две тонкие каменные арки, одну перед верстаком и одну после него, и над каждой горит маленькая оранжевая лампа.",
    illustrationCaption: generated.ru + "Графитовый путь со стрелкой: большинство блоков идут прямо, а один блок с оранжевой полосой уходит на короткий тупик с каменным упором — хук, который останавливает одну опасную команду, пока обычная работа продолжается.",
    additionalIllustrationCaption: generated.ru + "Каменная шлифовальная станция на пути: грубые блоки входят и выходят ровными гранёными блоками со слабым оранжевым свечением внутри — хук, который форматирует и проверяет файлы после правок агента.",
    closing: "Запишите правило в инструкции, обеспечьте немногие важные инварианты быстрыми проверенными хуками, которые отказывают в закрытом положении, а настоящую границу оставьте sandbox и правилам разрешений.",
    editorialNote: slotNote.ru("25 ноября"),
    practice: {
      title: "Добавьте первую страховку",
      intro: "Одно правило, один скрипт и проверка до того, как он заработает для всей команды. Команды ниже взяты из документации хуков Claude Code.",
      steps: [
        { title: "Выберите одно правило", detail: "Возьмите инвариант, который проверяется механически, например «не править сгенерированные файлы» или «не делать force-push в основную ветку», и сначала запишите его в файл инструкций." },
        { title: "Напишите маленький скрипт", detail: "Читайте JSON события со стандартного ввода, выходите с кодом 0, если вызов в порядке, и с кодом 2 и причиной в одну строку в потоке ошибок, если нет. Код 1 ничего не блокирует." },
        { title: "Проверьте вручную", detail: "Передайте скрипту пример события и посмотрите код выхода, затем повторите с вызовом, который нужно заблокировать, с почти совпадением и с входом, который не является JSON. Подставьте путь к своему скрипту.", code: "echo '{\"tool_name\":\"Bash\",\"tool_input\":{\"command\":\"ls\"}}' | ./my-hook.sh; echo $?" },
        { title: "Добавьте в настройки проекта", detail: "Зарегистрируйте скрипт в PreToolUse в .claude/settings.json, для страховки подумайте об onFailure со значением block, затем наберите эту команду в Claude Code, чтобы увидеть хук и его источник, и вызовите безобидное подходящее действие в черновом репозитории.", code: "/hooks" },
        { title: "Проверьте как код", detail: "Закоммитьте скрипт вместе с примерами событий, отдайте на ревью и посмотрите первые срабатывания в отладочном журнале: нет ли ошибок хука и медленных запусков.", code: "claude --debug" },
      ],
    },
    sources: [
      { label: "Справочник хуков Claude Code", url: "https://code.claude.com/docs/en/hooks" },
      { label: "Руководство Claude Code: автоматизация с помощью хуков", url: "https://code.claude.com/docs/en/hooks-guide" },
      { label: "Документация хуков Codex", url: "https://developers.openai.com/codex/hooks" },
      { label: "Руководство: вопросы и согласования", url: "/guide/questions-approvals" },
      { label: "Руководство: Governance", url: "/guide/governance" },
      { label: "Руководство: ограничения", url: "/guide/restrictions" },
      { label: "Безопасность и границы шифрования", url: "/security" },
    ],
  },
});

export const reproStory = composeStory({
  slug: "show-coding-agent-the-bug-reproduction", date: "2026-11-23", publishedOn: published, reviewedOn: published,
  cover: image("repro-cover"), inlineIllustration: image("repro-evidence"), additionalIllustration: image("repro-steps"),
  en: {
    title: "Show a coding agent the bug: logs, screenshots, recordings",
    summary: "How to show a coding agent a bug: a minimal reproduction, a failing test, the right log lines, screenshots and screen recordings, and what to leave out.",
    category: "Agent practice", body: reproEn,
    coverAlt: "A large clear glass magnifying lens on a slim graphite stand over a miniature landscape of square stone tiles laid out like a circuit board, with one tile under the lens showing a fine glowing orange crack.",
    illustrationCaption: generated.en + "A shallow stone tray holding a rolled blank paper scroll, a small frame of plain clear glass and a short coil of tiny translucent film frames, with orange threads running from all three into one sealed ivory envelope: logs, a screenshot and a recording gathered into one bug report.",
    additionalIllustrationCaption: generated.en + "Five low stone steps rising across a sand plane to a small orange flag on the top step, with a faint dotted path leading up them: reproduction steps that lead an agent reliably to the failure.",
    closing: "Give the agent a reproduction it can run, the smallest evidence that shows the failure and the facts it cannot see. Ask for the root cause and a regression test, and judge the fix by the reproduction, not by the claim.",
    editorialNote: slotNote.en("November 23"),
    practice: {
      title: "A bug report an agent can act on",
      intro: "Five steps that fit in one message to any coding agent. Run the commands in the repository where the bug happens.",
      steps: [
        { title: "Write the symptom and the difference", detail: "One line for the symptom, then the exact steps with real inputs, what you expected and what actually happened, copied rather than paraphrased." },
        { title: "Pin the exact commit", detail: "Paste the hash so the agent reads the same code that failed, and mention any uncommitted changes.", code: "git rev-parse HEAD" },
        { title: "Add one line of environment", detail: "Runtime and OS versions, plus any flags or configuration that were set. Use the version command of your own runtime.", code: "node --version" },
        { title: "Cut the smallest log excerpt", detail: "The first error with the lines before it and timestamps kept; replace secrets and personal data with placeholders, and give the path to the full log. Put your own log file and error marker in the command.", code: "grep -n -m 1 -B 30 ERROR app.log" },
        { title: "Ask for the root cause first", detail: "Ask the agent to reproduce the bug and explain it before changing code, then for the smallest fix and a regression test that fails without it." },
      ],
    },
    sources: [
      { label: "Claude Code docs: common workflows (fixing bugs, working with images)", url: "https://code.claude.com/docs/en/common-workflows" },
      { label: "Claude Code docs: best practices (failing tests, checks to run)", url: "https://code.claude.com/docs/en/best-practices" },
      { label: "Codex docs: image inputs", url: "https://learn.chatgpt.com/docs/image-inputs" },
      { label: "Codex CLI repository", url: "https://github.com/openai/codex" },
      { label: "Files, images and voice chapter of the GrantTap guide (Russian)", url: "/guide/files-voice" },
      { label: "Chat chapter of the GrantTap guide (Russian)", url: "/guide/chat" },
      { label: "Send a video to your coding agent from iPhone", url: "/blog/granttap-send-video-to-coding-agent-iphone" },
    ],
  },
  ru: {
    title: "Покажите coding-агенту баг: логи, скриншоты и запись экрана",
    summary: "Как показать coding-агенту баг: минимальное воспроизведение, падающий тест, нужные строки логов, скриншоты, запись экрана и что не отправлять в чат.",
    category: "Работа с агентами", body: reproRu,
    coverAlt: "Большая прозрачная стеклянная лупа на тонкой графитовой подставке над миниатюрным пейзажем из квадратных каменных плиток, выложенных как печатная плата; под линзой на одной плитке светится тонкая оранжевая трещина.",
    illustrationCaption: generated.ru + "Неглубокий каменный лоток со свёрнутым чистым бумажным свитком, маленькой рамкой с прозрачным стеклом и короткой катушкой крошечных полупрозрачных кадров плёнки, от которых оранжевые нити тянутся к одному запечатанному конверту цвета слоновой кости: логи, скриншот и запись, собранные в один отчёт о баге.",
    additionalIllustrationCaption: generated.ru + "Пять низких каменных ступеней поднимаются над песчаной равниной к маленькому оранжевому флажку на верхней ступени, а вверх ведёт едва заметная пунктирная тропа: шаги воспроизведения, которые надёжно приводят агента к сбою.",
    closing: "Дайте агенту воспроизведение, которое он может запустить, самые компактные свидетельства сбоя и факты, которых он не видит. Просите первопричину и регрессионный тест, а исправление оценивайте по воспроизведению, а не по словам.",
    editorialNote: slotNote.ru("23 ноября"),
    practice: {
      title: "Отчёт о баге, с которым агент может работать",
      intro: "Пять шагов, которые помещаются в одно сообщение любому coding-агенту. Выполняйте команды в репозитории, где проявился баг.",
      steps: [
        { title: "Опишите симптом и расхождение", detail: "Одна строка о симптоме, затем точные шаги с настоящими входными данными, что вы ожидали и что произошло на самом деле — скопированное, а не пересказанное." },
        { title: "Зафиксируйте точный коммит", detail: "Вставьте хеш, чтобы агент читал тот же код, который упал, и упомяните незакоммиченные изменения, если они есть.", code: "git rev-parse HEAD" },
        { title: "Добавьте строку об окружении", detail: "Версии среды выполнения и ОС, а также включённые флаги и настройки. Используйте команду версии своей среды выполнения.", code: "node --version" },
        { title: "Вырежьте минимальную выдержку из лога", detail: "Первая ошибка со строками перед ней и с метками времени; замените секреты и персональные данные заполнителями и дайте путь к полному логу. Подставьте в команду свой файл лога и маркер ошибки.", code: "grep -n -m 1 -B 30 ERROR app.log" },
        { title: "Сначала попросите первопричину", detail: "Попросите агента воспроизвести баг и объяснить его до изменения кода, а затем — минимальное исправление и регрессионный тест, который без него падает." },
      ],
    },
    sources: [
      { label: "Документация Claude Code: типовые сценарии (исправление багов, изображения)", url: "https://code.claude.com/docs/en/common-workflows" },
      { label: "Документация Claude Code: лучшие практики (падающие тесты, проверки)", url: "https://code.claude.com/docs/en/best-practices" },
      { label: "Документация Codex: изображения во входных данных", url: "https://learn.chatgpt.com/docs/image-inputs" },
      { label: "Репозиторий Codex CLI", url: "https://github.com/openai/codex" },
      { label: "Руководство: файлы, изображения и голос", url: "/guide/files-voice" },
      { label: "Руководство: чат, модель и управление", url: "/guide/chat" },
      { label: "Как отправить видео coding-агенту с iPhone", url: "/blog/granttap-send-video-to-coding-agent-iphone" },
    ],
  },
});

export const decemberFiveStories = [videoStory, chatKeyStory, instructionsStory, hooksStory, reproStory];
