# Windows browser input and sheet feasibility

Research date: 2026-12-09. Planning only; no Windows browser tests or game implementation were performed. Sources below were fetched directly from their owners. Recommendations are engineering judgments, not measured feasibility results.

## Recommendation

Proceed with a **small custom, stylised sheet simulation and a curated, browser-tested shortcut pool**. Use ordinary `keydown`/`keyup` capture as the baseline. Treat bare-Alt ribbon sequences as an early feasibility gate, not as proven. Consider Keyboard Lock only as an optional fullscreen enhancement; neither fullscreen nor a library guarantees desktop Excel shortcuts will work. Microsoft itself changes shortcuts in Excel for the web because the browser consumes some desktop bindings. [S1–S5]

A convincing simulation does not need Excel, workbook files, a formula engine, or a backend: each command can provide a small fresh fixture, selection, relevant formatting/data state, and a deterministic visible result. This is a recommendation based on the confirmed one-command-at-a-time product scope, not a claim that a custom component implements Excel.

## Documented input facts

- Excel distinguishes chords (`+`, keys together) from sequences (`,`, keys in order). Its published shortcuts assume a US keyboard layout. Ribbon access keys activate tabs/commands with Alt and Key Tips; F10 is another desktop entry point. Excel for the web explicitly uses different shortcuts, including a different ribbon-access prefix. The game targets Windows desktop Excel semantics, so web Excel mappings must not silently replace desktop training content. [S1]
- UI Events defines `keydown`, `keyup`, `key`, `code`, modifier state, `location`, `repeat`, and composition state. `key` represents the interpreted key value; `code` identifies physical placement independently of layout/modifiers. A punctuation chord therefore needs deliberate handling: the printed `!` is a shifted character on US keyboards, not a standalone physical key. Do not use deprecated numeric `keyCode` as the command model. [S2]
- Events target the focused element; the target can change between keydown and keyup (Tab is the spec's example). Auto-repeat produces further keydown events with `repeat: true`. Default actions normally occur before keyup. Cancel a delivered, cancelable keydown before its default action; waiting for keyup is too late for reliable suppression. Cancellation does not create an event that the OS/browser never delivered. [S2, S3]
- A focused document is different from browser chrome, an OS dialog, or another window. No documentation reviewed establishes a universally capturable Windows shortcut list. A browser shortcut table documents conflicts, not proof that every listed key is unpreventable in every browser state. [S2–S6]

## Conflict inventory and launch policy

These are **candidate conflict classes**, not measured pass/fail results:

| Class | Documented conflict examples | Recommended baseline policy |
| --- | --- | --- |
| Window/system control | Alt+Tab switches apps; Alt+F4 closes the window; Ctrl+Alt+Del opens the security screen; Ctrl+Shift+Esc opens Task Manager; Windows-key combinations invoke shell actions. [S6] | Exclude. Do not promise to override them, including under lock. |
| Tab/window/address control | Edge assigns Ctrl+N/T/W, Ctrl+Tab, Ctrl+1…9, Ctrl+L, Ctrl+F4 to window/tab/address actions. This directly conflicts with useful Excel Ctrl+1 and sheet-switching-adjacent patterns. [S5] | Quarantine until tests. Exclude destructive/navigating commands from baseline if any target browser consumes them. |
| Browser content/actions | Edge assigns Ctrl+R/F5 reload, Ctrl+P print, Ctrl+S save, Ctrl+O open, Ctrl+H history, Ctrl+J downloads, Ctrl+D favorite; zoom uses Ctrl+plus/minus. [S5] | Test exact chord including Shift. Do not infer Ctrl+Shift+L behavior from Ctrl+L. Avoid commands that navigate, reload, or open dialogs when suppression fails. |
| Alt/menu/function keys | Edge bare Alt and F10 focus its menu; Alt+Left/Right navigate; F1 help, F6 pane focus, F11 fullscreen, F12 devtools. Excel uses Alt/ribbon and many function keys. [S1, S5] | Alt down **and release** behavior is P0. Test F2/F4/Shift+F variants independently. Never assume canceling one Alt event prevents the later menu action. |
| Editing/navigation/selection | Ctrl/Shift+arrows, Home/End, PageUp/Down, Tab, Space can affect browser focus, scrolling, selection, or inputs; Ctrl+Space may also invoke Chinese IME behavior. [S2, S6] | Promising candidates, but suppress only during active play and test focus/IME/layout cases. |

A launch pool should consist only of exact shortcuts that pass the selected browser matrix. **Ctrl+B/I/U, Ctrl+arrows, Ctrl+Shift+arrows, Ctrl+Shift+L, Alt ribbon paths and Ctrl+1 are test candidates, not approved commands.** A failed high-value shortcut should be excluded from that browser's pool or gated behind a verified optional mode; never award a different key combination as though it were the desktop shortcut.

## Proposed input contract

These are decisions to validate in a later input spike:

1. Start/resume with an explicit user action that focuses a clearly labelled game surface. Capture at one central document-level handler while play is active, with a focused surface boundary; avoid accidental text editing or a grid library also processing the same event. Preserve normal keyboard use in menus/settings outside active play. [Basis: S2]
2. Match chords using a fresh nonmodifier keydown plus modifier flags; accept either left/right Ctrl/Shift unless a task explicitly says otherwise. Record both `key` and `code` in diagnostics. Define US-English Windows keyboard and English desktop Excel as the initial content baseline; test UK punctuation and AltGr before claiming additional layouts. Suppress scoring during composition; do not mistake AltGr-generated Ctrl/Alt state for an intentional shortcut. [Basis: S1, S2]
3. Ignore repeated keydown for scoring. Completing a command immediately displays the next command, but a held key cannot auto-complete it. Require a fresh trigger press; specify whether carried Ctrl/Shift modifiers are allowed (recommended: yes for normal rapid chords). Key-up changes key lighting; progress/completion is committed only once. [Basis: S2; design recommendation]
4. Represent a ribbon path as ordered tokens/states, not one large chord. For example, show `Alt, H, …`, light accepted steps, then apply the sheet effect only at the final token. Test both Alt press/release then letters and Alt held through the first letter; document accepted desktop-valid variants. Repeated letters require distinct presses. Escape cancels the in-progress path; the next prompt must not inherit it. Keep instructions visible; do not impose rhythm timing. [Basis: S1; design recommendation]
5. Reset pressed-key state and incomplete sequences on window blur, document hiding, or fullscreen loss; pause the run and explicitly refocus/resume. Lost focus means key releases may have gone elsewhere, so never leave modifiers visually or logically stuck. Do not penalize an interrupted partial command as a wrong entry. Reconcile modifier flags on subsequent events. [Basis: S2, S3; defensive design inference]
6. Wrong-step feedback should identify the failed token and reset the current attempt, without leaking the trailing keys into the next command. Tune any sequence timeout in usability testing; the score-attack clock already rewards speed. No correctness threshold should depend on music or animation duration. [Design recommendation]

## Keyboard Lock: useful optional experiment, limited baseline value

The WICG draft exposes the API in secure contexts and restricts requests to an active top-level browsing context. Its interception behavior depends on focused, JavaScript-initiated fullscreen. Browser-menu/F11 fullscreen is different; Pointer Lock alone does not enable Keyboard Lock. Chrome's own API guide says only keys granted by the underlying OS can be captured. Therefore it is not an OS-wide keyboard hook or a solution to every reserved shortcut. [S3, S4]

The API can request particular physical key codes or all keys, and the browser must retain an escape mechanism. Chrome documents holding Escape for two seconds; the draft requires a long Escape exit. Retain a visible exit/pause affordance and release lock on leaving play. Feature-detect and handle a rejected lock/fullscreen request. The Fullscreen specification requires transient user activation for ordinary fullscreen requests. [S3, S4, S7]

Support is not uniform. The UI Events spec embeds cross-engine support information for core keyboard events, whereas Keyboard Lock is still a WICG draft. MDN's compatibility dataset (an implementation index, **not a browser vendor guarantee**) reports Chrome support since 68, Edge mirroring Chromium, and no Firefox/Safari support. Target current Windows Chrome/Edge for a possible optional lock experiment; test Firefox's ordinary-input pool separately before offering support. [S2–S4, S8]

**Fresh documentation inconsistency:** Chrome's old guide says lock requires permission from Chrome 130; the linked blog retains text saying Chrome 131. However that same first-party blog now has a March 17, 2026 warning: “We have decided not to launch the Keyboard Lock and Pointer Lock permissions.” Do not implement onboarding around an assumed mandatory permission modal. Verify current stable Chrome/Edge behavior and enterprise policy during the spike; the newer warning supersedes the stale launch assumption for planning. [S4, S9]

## Sheet approaches

No dependency size, render latency, integration time, or accessibility performance was measured. “Lighter” below describes architectural scope, not bundle benchmarks. First-party main-branch sources can change; pin a package version and recheck its license/dependencies when selecting it.

| Approach | Documented capability/license | Fit and cost for this game (assessment) |
| --- | --- | --- |
| Small custom DOM/CSS simulation | Project-owned implementation; no third-party grid license. | Recommended. Render only a small visible sheet with row/column headers, selected cell/range, finance-style values, formats, hidden/filter states, and a decorative ribbon/formula bar. Own command→state transitions and effects. Clear DOM labels and focus treatment are easier to control. Does not provide general workbook editing or Excel parity. |
| Glide Data Grid | Canvas-based React grid, on-demand cells, customized cell rendering, selection/editing support; custom renderers use Canvas. MIT license with notice retention. README advertises accessibility but explicitly acknowledges possible flaws. [S10, S11] | Strong if large scrolling data or canvas rendering becomes essential. For a small dramatic sheet it introduces grid APIs, canvas drawing and a separate accessibility/integration surface. Built-in interaction must not compete with the command recognizer. |
| React Data Grid | React component with row/column virtualization, formatters, editing, copying/pasting, keyboard navigation and customizable renderers. Current README specifies React 19.2+, TypeScript and no external dependencies; license is MIT with notice retention. [S12, S13] | Best fallback for a DOM-oriented reusable grid, if the app chooses a compatible React stack. Provides much more editing/navigation than this simulation needs. Its keyboard/editor defaults must be disabled or coordinated. It does not supply an Excel ribbon/shortcut game. |
| Handsontable | First-party README describes spreadsheet-like editing, keyboard shortcuts and multiple framework wrappers. Current license allows strictly personal/evaluation use under its noncommercial terms and puts commercial use under a separate agreement; it also restricts competing-software use. It is not MIT. [S14, S15] | Closest spreadsheet interaction out of these options, but a poor default for a small arcade simulation due to licensing review and extra behavior. “Free demo” is not production permission. Formula-engine integration would require a separate licensing/dependency review. |

Recommended fixture contract: command ID and semantic input, visible before-state, expected after-state, selected range, and a concise announced result (for example “Column B formatted as currency”). Simulate command-specific effects honestly: selection expansion needs a defined data region; filter toggling needs visible filter headers; number formatting needs visible values. A prompt that normally opens a dialog should show a small stylised dialog/state if included, rather than pretending it instantly applies an unrelated format. These are product decisions, not library capabilities.

## Bounded validation plan and exit criteria

1. **Real Windows capture matrix first.** Later create a disposable event logger, not the game. Record Windows build, browser/version, keyboard/layout, language, extensions and any policy. Cover current stable Edge and Chrome, with Firefox as a compatibility probe. Run in a normal tab, JavaScript fullscreen without lock, and (where supported) fullscreen with lock; test F11 fullscreen separately to expose the distinction. Record delivered down/up, key/code/modifiers/repeat, cancellation, focus, side effects, and lock/fullscreen errors. Synthetic DOM events or Linux tests cannot certify Windows accelerator behavior.
2. **Prioritize exact likely launch commands.** Include ordinary Ctrl formatting/navigation, Ctrl+Shift+punctuation, Ctrl+1, Ctrl+Shift+L, Ctrl+Space/Shift+Space, Ctrl+PageUp/Down, F2/F4, Ctrl+S, and several full Alt paths from the shortcut catalogue. Probe dangerous navigation/close controls only on a disposable page with no work to lose. Explicitly cover bare Alt release, held-Alt variants, Escape, F10, wrong letter, repeated letter and modifier carry-over. No broad assertion that “Ctrl combinations work” passes this gate.
3. **Robustness and access.** Interrupt a held chord by switching tabs/windows; test refocus, hidden tab, fullscreen exit, auto-repeat, Sticky Keys, an active IME, UK punctuation/AltGr, laptop Fn behavior, and reduced-motion/keyboard-only operation. Verify keys never remain lit and a command never scores twice. Expand supported layouts only after evidence.
4. **Tiny renderer comparison only if needed.** Build one temporary custom fixture and one chosen-grid fixture that show currency formatting, range expansion, and filter toggling. Check recognizer ownership, readable values at browser zoom, key lighting, focus and result announcement while effects run. Profile on a normal Windows laptop before setting an animation budget. Do not benchmark million-row features the game does not need.
5. **Release gate.** Every included exact command must complete repeatedly with the documented press/release variants, produce zero browser/OS side effects, score once, and show the correct sheet result in every claimed baseline browser. A plain-tab Alt failure blocks promising the full ribbon-command experience: either resolve it in a clearly disclosed tested fullscreen mode, reduce support/scope with product agreement, or revisit platform. Do not hide a failed core requirement behind a fallback shortcut.

Open uncertainties: Windows delivery/cancellation of exact Alt and conflicting chords; actual contemporary lock/permission behavior; allowed international layouts; hardware rollover/Fn interactions; component versions and rendering/accessibility performance. None was settled by source reading alone.

## Sources

- **S1** Microsoft, [Keyboard shortcuts in Excel](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-excel-1798d9d5-842a-42b8-9c99-9b7213f0040f), Windows and web sections.
- **S2** W3C, [UI Events](https://w3c.github.io/uievents/), keyboard events, focus, key values and cancellation.
- **S3** WICG, [Keyboard Lock draft](https://wicg.github.io/keyboard-lock/), API, fullscreen integration and security considerations.
- **S4** Chrome for Developers, [Capture Keys with the Keyboard Lock API](https://developer.chrome.com/docs/capabilities/web-apis/keyboard-lock).
- **S5** Microsoft, [Keyboard shortcuts in Microsoft Edge](https://support.microsoft.com/en-us/microsoft-edge/keyboard-shortcuts-in-microsoft-edge-50d3edab-30d9-c7e4-21ce-37fe2713cfad), Windows section.
- **S6** Microsoft, [Keyboard shortcuts in Windows](https://support.microsoft.com/en-us/windows/keyboard-shortcuts-in-windows-dcc61a57-8ff0-cffe-9796-cb9706c75eec).
- **S7** WHATWG, [Fullscreen Standard](https://fullscreen.spec.whatwg.org/), `requestFullscreen()`.
- **S8** MDN maintainers, [Keyboard compatibility data](https://github.com/mdn/browser-compat-data/blob/main/api/Keyboard.json); corroborating implementation index, not primary browser-vendor authority.
- **S9** Chrome for Developers, [Keyboard Lock and Pointer Lock permissions article](https://developer.chrome.com/blog/keyboard-lock-pointer-lock-permission), warning updated 2026-03-17; historical body conflicts with that warning.
- **S10** Glide Apps, [Glide Data Grid README](https://github.com/glideapps/glide-data-grid/blob/main/README.md).
- **S11** Glide Apps, [MIT license](https://github.com/glideapps/glide-data-grid/blob/main/LICENSE).
- **S12** React Data Grid maintainers, [README](https://github.com/Comcast/react-data-grid/blob/main/README.md) (fetched via the `adazzle/react-data-grid` redirect).
- **S13** React Data Grid maintainers, [MIT license](https://github.com/Comcast/react-data-grid/blob/main/LICENSE).
- **S14** Handsontable, [README](https://github.com/handsontable/handsontable/blob/master/README.md).
- **S15** Handsontable, [license text](https://github.com/handsontable/handsontable/blob/master/LICENSE.txt).
