import { composeStory } from "../compose";
import { generated, image, second } from "./shared";
import { body as en } from "./remote-en";
import { body as ru } from "./remote-ru";

export const remoteStory = composeStory({
  slug: "claude-code-remote-control-vs-granttap", date: "2026-09-27", publishedOn: second.published, reviewedOn: second.reviewed,
  cover: image("remote-cover"), inlineIllustration: image("remote-places"), additionalIllustration: image("remote-away"),
  en: {
    title: "Claude Code Remote Control vs GrantTap: Which Fits?",
    summary: "Claude Code Remote Control or GrantTap? Compare setup, approvals, sleeping computers and data paths on one test task, and see when Anthropic's route is enough.",
    category: "Comparison", body: en,
    coverAlt: "Two scenes on a sand-colored surface: at left, a smartphone with a dark blank screen on a round stone plinth is joined by one orange cable to a small graphite desk with a blank monitor; at right, an identical phone on its plinth sends three orange cables to a desk with a monitor, a pale stone tower computer and a closed laptop on a stone block.",
    illustrationCaption: generated.en + "A sand-colored paper desk with an orange lamp, a blank monitor, a mug and a closed notebook stands in the foreground, while stepping stones lead across the sand to a distant grey stone hall whose glass walls show long rows of graphite cabinets: a Remote Control session runs at your own desk, a cloud session in a managed room far away.",
    additionalIllustrationCaption: generated.en + "Two paper rooms side by side: a train compartment with blurred hills in the window and a phone on the fold-out table, one small orange light at its edge, and a home desk at dusk with a glowing blank monitor and an orange lamp: you decide on the move, and the work goes on only on a computer that stays awake.",
    closing: "Run the four-step task on a scratch repository with Remote Control first, and add GrantTap only if your log shows a second agent, a second computer or a missed approval that Remote Control did not cover.",
    editorialNote: second.editorialNote.en("September 27", "Other products are described from their own documentation as of December 13, 2026; it is the reference for their current behavior."),
    practice: {
      title: "Compare both routes on one scratch repository",
      intro: "Six steps on the computer and the phone. The commands are real; the agent turns in steps 3 and 5 count against your Claude plan's usage limits.",
      steps: [
        { title: "Check Claude Code and its Remote Control options", detail: "Remote Control needs a claude.ai sign-in on a Pro, Max, Ultra, Team or Enterprise plan. The help lists the spawn modes, the session capacity and the permission modes of the version you have; update first if Anthropic's page names a newer version for a feature you need.", code: "claude --version && claude remote-control --help" },
        { title: "Make a scratch repository and start one session", detail: "One file and one commit, so that every change shows in git status. The session spawn mode serves exactly one session; press the spacebar for a QR code, or find rc-trial under Code in the Claude app.", code: "mkdir rc-trial && cd rc-trial && git init && echo notes > notes.md && git add notes.md && git commit -m start && claude remote-control --spawn session --name rc-trial" },
        { title: "Run the four steps from the Claude app", detail: "Ask a read-only question about notes.md, ask for one small edit and approve it on the phone, send a correction while Claude works, then open the diff pane. Turn on Push when actions required in /config beforehand if you want a notification. Write down done, not offered or unclear for every step." },
        { title: "Install or update the GrantTap helper", detail: "Needs Node.js 22.13.0 or newer. Setup finds Claude Code and the other agents, installs their hooks and shows a pairing QR on a computer with no phone yet; status is a read-only readiness check.", code: "npm install -g granttap-mcp@latest && granttap setup && granttap status" },
        { title: "Repeat the four steps in GrantTap", detail: "Stop the Remote Control server with Ctrl+C and reset the repository. In New Task choose Claude Code, this computer and the rc-trial workspace, with the Permissions mode that asks every time. Open each message's delivery details, then check the result where the agent worked.", code: "git status --short && git diff" },
        { title: "Keep one controller per session", detail: "Compare the two logs. If Remote Control covered every step, keep it for single Claude sessions; use GrantTap where a second agent, a second computer or the watch mattered, and never drive one session from both tools at once." },
      ],
    },
    sources: [
      { label: "Claude Code documentation: Remote Control (checked December 13, 2026)", url: "https://code.claude.com/docs/en/remote-control" },
      { label: "Claude Code documentation: Claude Code in the cloud", url: "https://code.claude.com/docs/en/claude-code-on-the-web" },
      { label: "Claude Code documentation: data usage and retention", url: "https://code.claude.com/docs/en/data-usage" },
      { label: "Claude Code documentation: hooks reference", url: "https://code.claude.com/docs/en/hooks" },
      { label: "GrantTap MCP on npm", url: "https://www.npmjs.com/package/granttap-mcp" },
      { label: "Claude Code in GrantTap", url: "/agents/claude-code" },
      { label: "GrantTap security model", url: "/security" },
      { label: "Providers chapter of the GrantTap guide (Russian)", url: "/guide/providers" },
      { label: "Message delivery chapter of the GrantTap guide (Russian)", url: "/guide/message-delivery" },
      { label: "Devices and Apple Watch chapter of the GrantTap guide (Russian)", url: "/guide/devices-watch" },
      { label: "Subscription chapter of the GrantTap guide (Russian)", url: "/guide/subscription" },
    ],
  },
  ru: {
    title: "Claude Code Remote Control или GrantTap: что выбрать",
    summary: "Remote Control в Claude Code или GrantTap? Требования, решения с телефона, спящий компьютер и путь данных на одной задаче, и когда хватает пути Anthropic.",
    category: "Сравнение", body: ru,
    coverAlt: "Две сцены на песочной поверхности: слева смартфон с тёмным пустым экраном на круглом каменном постаменте соединён одним оранжевым кабелем с маленьким графитовым столом с пустым монитором; справа такой же телефон на постаменте тянет три оранжевых кабеля к столу с монитором, к светлому каменному системному блоку и к закрытому ноутбуку на каменной подставке.",
    illustrationCaption: generated.ru + "На переднем плане бумажный стол песочного цвета с оранжевой лампой, пустым монитором, кружкой и закрытым блокнотом, а через песок к далёкому серому каменному залу, за стеклянными стенами которого тянутся ряды графитовых шкафов, ведут плоские камни: сеанс Remote Control идёт за вашим столом, облачный сеанс — в управляемом зале далеко от вас.",
    additionalIllustrationCaption: generated.ru + "Две бумажные комнаты рядом: купе поезда с размытыми холмами за окном и телефоном на откидном столике, у края которого горит маленький оранжевый огонёк, и домашний стол в сумерках со светящимся пустым монитором и оранжевой лампой: решение вы принимаете в дороге, а работа идёт только на компьютере, который не спит.",
    closing: "Сначала пройдите четыре шага на учебном репозитории с Remote Control и добавляйте GrantTap, только если в записях появятся второй агент, второй компьютер или пропущенное решение, которое Remote Control не закрыл.",
    editorialNote: second.editorialNote.ru("27 сентября", "Другие продукты описаны по их собственной документации на 13 декабря 2026 года; актуальное поведение смотрите в ней."),
    practice: {
      title: "Сравните оба пути на одном учебном репозитории",
      intro: "Шесть шагов на компьютере и телефоне. Команды настоящие; ходы агента в шагах 3 и 5 расходуют лимиты вашего плана Claude.",
      steps: [
        { title: "Проверьте Claude Code и параметры Remote Control", detail: "Remote Control нужен вход через claude.ai на плане Pro, Max, Ultra, Team или Enterprise. Справка показывает режимы запуска сеансов, их предельное число и режимы разрешений вашей версии; если на странице Anthropic нужная функция требует более новой версии, сначала обновитесь.", code: "claude --version && claude remote-control --help" },
        { title: "Создайте учебный репозиторий и запустите один сеанс", detail: "Один файл и один коммит, чтобы любое изменение было видно в git status. Режим session обслуживает ровно один сеанс; нажмите пробел, чтобы увидеть QR-код, или найдите rc-trial в разделе Code приложения Claude.", code: "mkdir rc-trial && cd rc-trial && git init && echo notes > notes.md && git add notes.md && git commit -m start && claude remote-control --spawn session --name rc-trial" },
        { title: "Пройдите четыре шага из приложения Claude", detail: "Задайте вопрос о notes.md без изменений, попросите одну небольшую правку и разрешите её на телефоне, отправьте поправку, пока Claude работает, затем откройте панель diff. Если нужен push, заранее включите Push when actions required в /config. Для каждого шага запишите: «сделано», «не предлагается» или «неясно»." },
        { title: "Установите или обновите помощник GrantTap", detail: "Нужен Node.js 22.13.0 или новее. Setup находит Claude Code и других агентов, устанавливает их hooks и показывает QR для подключения на компьютере, у которого ещё нет телефона; status только читает состояние готовности.", code: "npm install -g granttap-mcp@latest && granttap setup && granttap status" },
        { title: "Повторите четыре шага в GrantTap", detail: "Остановите сервер Remote Control клавишами Ctrl+C и верните репозиторий в исходное состояние. В New Task выберите Claude Code, этот компьютер и рабочую папку rc-trial, в строке «Разрешения» — «Спрашивать каждый раз». Открывайте детали доставки каждого сообщения, затем проверьте результат там, где работал агент.", code: "git status --short && git diff" },
        { title: "Один контроллер на сеанс", detail: "Сравните две записи. Если Remote Control закрыл все шаги, оставьте его для одиночных сеансов Claude; GrantTap используйте там, где важны второй агент, второй компьютер или часы, и никогда не управляйте одним сеансом из обоих инструментов сразу." },
      ],
    },
    sources: [
      { label: "Документация Claude Code: Remote Control (проверено 13 декабря 2026 года)", url: "https://code.claude.com/docs/en/remote-control" },
      { label: "Документация Claude Code: Claude Code в облаке", url: "https://code.claude.com/docs/en/claude-code-on-the-web" },
      { label: "Документация Claude Code: использование и хранение данных", url: "https://code.claude.com/docs/en/data-usage" },
      { label: "Документация Claude Code: справочник по hooks", url: "https://code.claude.com/docs/en/hooks" },
      { label: "GrantTap MCP в npm", url: "https://www.npmjs.com/package/granttap-mcp" },
      { label: "Claude Code в GrantTap", url: "/agents/claude-code" },
      { label: "Модель безопасности GrantTap", url: "/security" },
      { label: "Руководство: провайдеры", url: "/guide/providers" },
      { label: "Руководство: доставка сообщений", url: "/guide/message-delivery" },
      { label: "Руководство: устройства и Apple Watch", url: "/guide/devices-watch" },
      { label: "Руководство: подписка", url: "/guide/subscription" },
    ],
  },
});
