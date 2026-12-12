import { composeStory } from "../compose";
import { editorialNote, generated, image, published } from "./shared";
import { body as en } from "./antigravity-en";
import { body as ru } from "./antigravity-ru";

export const antigravityStory = composeStory({
  slug: "antigravity-iphone-cli-ide-remote-sessions", date: "2026-11-17", publishedOn: published, reviewedOn: published,
  cover: image("antigravity-cover"), inlineIllustration: image("antigravity-routes"), additionalIllustration: image("antigravity-return"),
  en: {
    title: "Antigravity on iPhone: CLI, IDE and Remote Agent Sessions",
    summary: "Why the phone shows a different Antigravity conversation: CLI, App, IDE and cloud sessions, Google's Remote Control, and what GrantTap 1.0.12 really does.",
    category: "Troubleshooting", body: en,
    coverAlt: "A smartphone with a blank dark screen on a round stone plinth at left, joined by a thin glowing orange line to a desk at right with a blank monitor, a grey chair and an orange lamp, while a small arched stone pavilion floats apart on a cloud above.",
    illustrationCaption: generated.en + "Three arched stone rooms on one slab: a dark blank block in the first, a blank ivory board on a stand in the second, a paper cloud over the third. From an orange disc in front, three grooves lead to the rooms and only the one to the first room glows: an Antigravity conversation lives in one place, and that is where you continue it.",
    additionalIllustrationCaption: generated.en + "An orange disc rolls along a groove from a blank-screen phone back to a round slot on a graphite desk beside a stone folder, while a branch toward a distant pavilion is closed by a small gate with a dark bar: a follow-up returns to the same computer and folder, and a route the computer cannot enforce is stopped.",
    closing: "Run the two-route test on a scratch repository first, then give Antigravity one small real task on the route that matches where your conversation lives, and check git status in the folder where the agent worked.",
    editorialNote: editorialNote.en("November 17", "Other products are described from their own documentation as of December 12, 2026; it is the reference for their current behaviour."),
    practice: {
      title: "Find and continue the right Antigravity session",
      intro: "Six steps on the computer and the phone. The commands are real; the agent turns in steps 4 and 6 spend your Google quota.",
      steps: [
        { title: "Check agy where GrantTap looks for it", detail: "GrantTap's helper finds agy on your PATH or in ~/.local/bin. The status flag exits with 0 when agy is signed in and 1 when it is not; sign in at the terminal first, because headless runs use the saved sign-in.", code: "agy --version && agy login --status; echo $?" },
        { title: "Bring the helper to 0.8.243", detail: "Earlier helpers refused Antigravity in every Mesh Project as needing Project rules. Then read granttap status for the pairing and helper state.", code: "npm install -g granttap-mcp@latest && granttap status" },
        { title: "Make a scratch repository", detail: "One file and one commit, so that every change the agent makes shows in git status. Check that the computer offers this folder as a workspace in New task.", code: "mkdir agy-phone-test && cd agy-phone-test && git init && echo notes > notes.md && git add notes.md && git commit -m start" },
        { title: "Start, then continue in the same chat", detail: "In New task choose Google Antigravity, the computer and the scratch workspace, and send a small, checkable task. Send the follow-up in the same chat, never as a new task, and see whether the answer uses something only the first turn knew." },
        { title: "Check the result where the agent worked", detail: "Both changes must be in the same folder, and the read-only conversation list should show one new conversation for the test, not two.", code: "git status --short && git diff && agy conversations list --limit 0" },
        { title: "Compare with Google's Remote Control", detail: "In the same folder, start agy with Remote Control, open the printed link on the phone with the same Google account, send one follow-up and check the diff again. The tunnel closes when the terminal does.", code: "agy --remote-control" },
      ],
    },
    sources: [
      { label: "Google Antigravity documentation: Remote Control", url: "https://antigravity.google/docs/remote-control/" },
      { label: "Google Antigravity documentation: Remote Agents", url: "https://antigravity.google/docs/remote-agents/" },
      { label: "Google Antigravity CLI documentation: headless mode", url: "https://antigravity.google/docs/cli/headless/" },
      { label: "Google Antigravity CLI documentation: managing conversations", url: "https://antigravity.google/docs/cli/conversations/" },
      { label: "Google Antigravity CLI documentation: the /resume command and the session cache", url: "https://antigravity.google/docs/cli/commands/resume/" },
      { label: "Google Antigravity documentation: agent permissions", url: "https://antigravity.google/docs/permissions/" },
      { label: "Google Antigravity pricing (checked December 12, 2026)", url: "https://antigravity.google/pricing/" },
      { label: "GrantTap MCP on npm", url: "https://www.npmjs.com/package/granttap-mcp" },
      { label: "Google Antigravity in GrantTap", url: "/agents/antigravity" },
      { label: "Providers chapter of the GrantTap guide (Russian)", url: "/guide/providers" },
      { label: "Task handoff chapter of the GrantTap guide (Russian)", url: "/guide/handoff" },
    ],
  },
  ru: {
    title: "Antigravity на iPhone: сессии CLI, IDE и Remote Agents",
    summary: "Почему телефон показывает не тот разговор Antigravity: сессии CLI, App, IDE и облака, Remote Control от Google и что на деле умеет GrantTap 1.0.12.",
    category: "Диагностика", body: ru,
    coverAlt: "Смартфон с тёмным пустым экраном на круглом каменном постаменте слева соединён тонкой светящейся оранжевой линией со столом справа, на котором пустой монитор, серый стул и оранжевая лампа, а над ними отдельно парит на облаке небольшой каменный павильон с арками.",
    illustrationCaption: generated.ru + "Три каменные комнаты с арками на одной плите: в первой тёмный пустой блок, во второй чистая доска цвета слоновой кости на подставке, над третьей бумажное облако. От оранжевого диска впереди к комнатам ведут три желобка, и светится только тот, что идёт к первой: разговор Antigravity живёт в одном месте, и продолжать его нужно там.",
    additionalIllustrationCaption: generated.ru + "Оранжевый диск катится по желобку от телефона с пустым экраном обратно к круглому гнезду на графитовом столе рядом с каменной папкой, а ответвление к далёкому павильону перекрыто маленькими воротами с тёмной перекладиной: продолжение возвращается на тот же компьютер и в ту же папку, а маршрут, правила которого компьютер не может обеспечить, остановлен.",
    closing: "Сначала проведите тест двух маршрутов на учебном репозитории, затем дайте Antigravity одну небольшую настоящую задачу на маршруте, который соответствует месту, где живёт ваш разговор, и проверьте git status в папке, где работал агент.",
    editorialNote: editorialNote.ru("17 ноября", "Другие продукты описаны по их собственной документации на 12 декабря 2026 года; актуальное поведение смотрите в ней."),
    practice: {
      title: "Найти и продолжить нужную сессию Antigravity",
      intro: "Шесть шагов на компьютере и телефоне. Команды настоящие; агентские ходы в шагах 4 и 6 расходуют вашу квоту Google.",
      steps: [
        { title: "Проверьте agy там, где его ищет GrantTap", detail: "Помощник GrantTap находит agy в PATH или в ~/.local/bin. Флаг status завершается с кодом 0, если вход в agy выполнен, и с кодом 1, если нет; сначала войдите в терминале, потому что headless-запуски используют сохранённый вход.", code: "agy --version && agy login --status; echo $?" },
        { title: "Обновите помощник до 0.8.243", detail: "Более ранние версии отклоняли Antigravity в любом Mesh Project как требующий правил Project. Затем посмотрите в granttap status состояние подключения и помощника.", code: "npm install -g granttap-mcp@latest && granttap status" },
        { title: "Создайте учебный репозиторий", detail: "Один файл и один коммит, чтобы любое изменение агента было видно в git status. Проверьте, что компьютер предлагает эту папку как рабочую в New task.", code: "mkdir agy-phone-test && cd agy-phone-test && git init && echo notes > notes.md && git add notes.md && git commit -m start" },
        { title: "Начните и продолжите в том же чате", detail: "В New task выберите Google Antigravity, компьютер и учебную папку и отправьте небольшую проверяемую задачу. Продолжение отправляйте в тот же чат, а не новой задачей, и проверьте, опирается ли ответ на то, что знал только первый ход." },
        { title: "Проверьте результат там, где работал агент", detail: "Оба изменения должны оказаться в одной папке, а список разговоров, который только читает данные, должен показать для теста один новый разговор, а не два.", code: "git status --short && git diff && agy conversations list --limit 0" },
        { title: "Сравните с Remote Control от Google", detail: "В той же папке запустите agy с Remote Control, откройте напечатанную ссылку на телефоне под тем же аккаунтом Google, отправьте одно продолжение и снова проверьте diff. Туннель закрывается вместе с терминалом.", code: "agy --remote-control" },
      ],
    },
    sources: [
      { label: "Документация Google Antigravity: Remote Control", url: "https://antigravity.google/docs/remote-control/" },
      { label: "Документация Google Antigravity: Remote Agents", url: "https://antigravity.google/docs/remote-agents/" },
      { label: "Документация Google Antigravity CLI: headless-режим", url: "https://antigravity.google/docs/cli/headless/" },
      { label: "Документация Google Antigravity CLI: управление разговорами", url: "https://antigravity.google/docs/cli/conversations/" },
      { label: "Документация Google Antigravity CLI: команда /resume и кэш сессий", url: "https://antigravity.google/docs/cli/commands/resume/" },
      { label: "Документация Google Antigravity: разрешения агента", url: "https://antigravity.google/docs/permissions/" },
      { label: "Цены Google Antigravity (проверено 12 декабря 2026 года)", url: "https://antigravity.google/pricing/" },
      { label: "GrantTap MCP в npm", url: "https://www.npmjs.com/package/granttap-mcp" },
      { label: "Google Antigravity в GrantTap", url: "/agents/antigravity" },
      { label: "Руководство: провайдеры", url: "/guide/providers" },
      { label: "Руководство: передача задачи", url: "/guide/handoff" },
    ],
  },
});
