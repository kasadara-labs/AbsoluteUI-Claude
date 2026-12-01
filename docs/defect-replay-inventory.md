# Prior AbsoluteUI defect replay inventory

These are the 19 original findings from the 2026-11-29 evaluation, recorded as individual issues in the upstream [tracker](https://github.com/kasadara-labs/AbsoluteUI/issues/1). The issue descriptions and acceptance criteria below provide synthetic replay recipes, not the original private test scripts. All issues were closed by maintainers; closure is not an independent test result. Reproduce against the installed artifact and record the exact version, method, expected/actual, evidence and PASS/FAIL/BLOCKED/NOT RUN per ID. Keep negative and positive controls. Never invent an assertion or claim a fix merely because the broader area passed.

## [DEF-005] Dashboard validation accepts unknown widget types and invalid options

Upstream [#2](https://github.com/kasadara-labs/AbsoluteUI/issues/2) — P0 / High; maintainer status: closed.

### Original reproduction / observed behavior
Call validate_dashboard with definition JSON: `{"schemaVersion":1,"id":"probe","title":"Probe","widgets":[{"id":"w1","type":"definitely-not-a-widget","title":"Probe","layout":{"x":0,"y":0,"w":4,"h":2}}]}`. Also test a text widget with options `{"text":"Hello","notARealOption":123}`. Both reportedly return valid:true; six invalid chart/table options were also missed. Source inspection confirms tools/validate.ts calls checkDefinition without registry-aware option checks.

### Proposed remediation and acceptance criteria
Validate built-in types and their complete options using a headless contract or registry. Explicitly distinguish custom or unchecked contracts; do not fetch data sources. Add positive/negative tests for unknown types, bogus options, migration, and existing reference/header/URL checks.

## [DEF-003] Oversized Data Grid API sections cannot be retrieved

Upstream [#3](https://github.com/kasadara-labs/AbsoluteUI/issues/3) — P0 / High; maintainer status: closed.

### Original reproduction / observed behavior
`get_angular({name:"data-grid",declaration:"AuiDataGrid"})` omits the declaration; `get_component({name:"data-grid",sections:["options"]})` returns a truncation note. Published declaration has 98 signal members. Source inspection confirms whole parts are subject to fit() budget.

### Proposed remediation and acceptance criteria
Implement bounded, discoverable pagination or member/field selection for single oversized declarations and sections, preserving compatibility. Test complete Data Grid coverage, stable ordering, boundaries, invalid parameters, and response limits.

## [DEF-001] Angular validator treats quoted attribute values as input names

Upstream [#4](https://github.com/kasadara-labs/AbsoluteUI/issues/4) — P1 / Medium; maintainer status: closed.

### Original reproduction / observed behavior
`<aui-text-input label="Full name">` produces a false unknown-input warning for Full; `[label]="'Full name'"` also affected. Single-word label is a control.

### Proposed remediation and acceptance criteria
Tokenize attributes respecting quoted values and Angular bindings. Add regression tests for static/bound multi-word values, and genuine unknown input/output detection. Preserve meaningful accessible labels.

## [DEF-006] Dashboard built-in widget types and full option contracts are not discoverable

Upstream [#5](https://github.com/kasadara-labs/AbsoluteUI/issues/5) — P1 / Medium; maintainer status: closed.

### Original reproduction / observed behavior
get_schema dashboard exposes a type pattern or caller-supplied enum, not the registered catalog. Builder optionFields is only a subset; e.g. chart series requires objects with field.

### Proposed remediation and acceptance criteria
Expose authoritative built-in widget inventory and complete validation contracts, with discoverable MCP schema/API. Test catalog parity with actual registry and option validation, including custom scope. Coordinate with DEF-005.

## [DEF-007] ThemeDefinition complete token-set requirement is not conveyed

Upstream [#6](https://github.com/kasadara-labs/AbsoluteUI/issues/6) — P1 / Medium; maintainer status: closed.

### Original reproduction / observed behavior
A definition containing only overridden color tokens passes tsc and validate_usage but fails runtime registration with THEME_INVALID for missing font-family-sans.

### Proposed remediation and acceptance criteria
Document complete token map requirement in ThemeDefinition/registerTheme and show supported deriveFamily workflow. Test examples against installed types and runtime registration; distinguish token checks from rendered accessibility.

## [UP-001] Button may accept whitespace-only accessible names

Upstream [#7](https://github.com/kasadara-labs/AbsoluteUI/issues/7) — P1 / Medium; maintainer status: closed.

### Original reproduction / observed behavior
`Button.enhance(el,{icon:'check',label:'   '})` reportedly accepts whitespace and writes an empty accessible label. Confidence likely: tested with DOM stub, not a browser.

### Proposed remediation and acceptance criteria
First reproduce in a real browser. If confirmed, validate normalized accessible names consistently while respecting supported ARIA naming mechanisms. Add browser positive/negative regressions.

## [UP-004] Lazy component configuration validation misses invalid defaults and unknown component keys

Upstream [#8](https://github.com/kasadara-labs/AbsoluteUI/issues/8) — P2 / Medium; maintainer status: closed.

### Original reproduction / observed behavior
`configureAbsoluteUI({components:{dataTable:{pageSize:-5}}})` before importing data-table stores invalid config until create; `notARealComponent` is never rejected.

### Proposed remediation and acceptance criteria
Review documented config contract and design validation compatible with lazy loading, tree shaking and extension points. Test before/after import, invalid keys, atomicity and change notifications.

## [DEF-002] Angular componentsUsed under-reports components

Upstream [#9](https://github.com/kasadara-labs/AbsoluteUI/issues/9) — P2 / Low; maintainer status: closed.

### Original reproduction / observed behavior
A template using `<aui-text-input>` yields componentsUsed: []; a seven-component onboarding form returns only form. Native TypeScript detection reports the expected components.

### Proposed remediation and acceptance criteria
Improve Angular selector detection for elements and directives. Test multiple components, static and bound attributes and false matches; preserve TypeScript results.

## [DEF-004] Native CSS side-effect import guidance fails strict TypeScript compilation

Upstream [#10](https://github.com/kasadara-labs/AbsoluteUI/issues/10) — P2 / Low; maintainer status: closed.

### Original reproduction / observed behavior
The documented imports `import '@absoluteui/theme/absolute-default.css';` and `import '@absoluteui/components/button/style.css';` produce TS2882 under TypeScript 6.0.3 in the reported native fixture.

### Proposed remediation and acceptance criteria
Document the appropriate CSS module declarations and bundler/compiler configuration (including an ambient declaration where appropriate). Compile the actual documented quick-start with strict settings. Distinguish Angular stylesheet configuration.

## [DEF-008] validate_usage misdiagnoses unsupported method signatures and overloads

Upstream [#11](https://github.com/kasadara-labs/AbsoluteUI/issues/11) — P2 / Low; maintainer status: closed.

### Original reproduction / observed behavior
`Button.create(hostEl, {text, kind, onClick})` reports text as an invalid option rather than identifying the wrong first argument. The documented signature is create(options?, doc?) and text is valid in the appropriate overload.

### Proposed remediation and acceptance criteria
Improve signature-aware heuristic diagnostics; test incorrect argument order and valid overloads. Explicitly describe unsupported signature checking, preserving compiler verification.

## [DEF-009] configureAbsoluteUI accepts unregistered theme names

Upstream [#12](https://github.com/kasadara-labs/AbsoluteUI/issues/12) — P2 / Low; maintainer status: closed.

### Original reproduction / observed behavior
After registering workforce, workforce-dark and workforce-high-contrast, configureAbsoluteUI also accepts workforce-system and not-a-theme without checking registration. A CSS-only system theme may be a legitimate special case.

### Proposed remediation and acceptance criteria
Review registry semantics, CSS-only themes and registration ordering. Introduce compatible validation or development diagnostics; test legitimate and nonexistent names.

## [DEF-010] FormSubmitDetail documentation incorrectly promises an abort signal

Upstream [#13](https://github.com/kasadara-labs/AbsoluteUI/issues/13) — P2 / Low; maintainer status: closed.

### Original reproduction / observed behavior
get_angular('form') describes the submitted output as carrying values and abort signal, but published FormSubmitDetail declares only values. Following docs can yield undefined for $event.signal.

### Proposed remediation and acceptance criteria
Align generated documentation and examples with actual type, or deliberately evolve the contract with compatibility review. Test documentation/type parity and application cancellation guidance.

## [DEF-011] get_api suggests the same invalid package module it rejected

Upstream [#14](https://github.com/kasadara-labs/AbsoluteUI/issues/14) — P2 / Low; maintainer status: closed.

### Original reproduction / observed behavior
`get_api({package:'core',module:'index'})` reports Unknown module ... index. Did you mean index? Omitting module retrieves root.

### Proposed remediation and acceptance criteria
Correct root-module handling and suggestions so they do not repeat invalid input. Add tests for root, invalid modules and genuine close matches.

## [UP-002] Button may accept a completely unnamed element

Upstream [#15](https://github.com/kasadara-labs/AbsoluteUI/issues/15) — P2 / Low; maintainer status: closed.

### Original reproduction / observed behavior
A button with no icon, text or label is reportedly constructed without accessible-name validation. Confidence likely; observed with DOM stub rather than real browser.

### Proposed remediation and acceptance criteria
Reproduce in browser first. Coordinate with UP-001 (#7); account for legitimate ARIA naming sources and add regression tests.

## [UP-003] Null or undefined public API arguments throw native TypeError

Upstream [#16](https://github.com/kasadara-labs/AbsoluteUI/issues/16) — P2 / Low; maintainer status: closed.

### Original reproduction / observed behavior
TextInput.create(host, undefined) throws while reading label; TextInput.create(null, {label}) throws while reading ownerDocument. Callers catching AbsoluteUIError cannot classify these failures.

### Proposed remediation and acceptance criteria
Review documented public API error contract. Add explicit argument validation where appropriate and tests for null/undefined and valid arguments; maintain compatibility.

## [UP-005] Unknown configuration option diagnostic echoes untrusted property keys

Upstream [#17](https://github.com/kasadara-labs/AbsoluteUI/issues/17) — P2 / Low; maintainer status: closed.

### Original reproduction / observed behavior
CFG_UNKNOWN_OPTION includes the unrecognized property key verbatim. Evaluation found no leaked values, but a synthetic secret-shaped key was included in the diagnostic.

### Proposed remediation and acceptance criteria
Review diagnostic contract and sanitize untrusted keys/paths without exposing secret-shaped material; retain actionable safe error codes and known property names. Add synthetic canary regression tests.

## [UP-006] AbsoluteUIError.code is writable at runtime

Upstream [#18](https://github.com/kasadara-labs/AbsoluteUI/issues/18) — P2 / Low; maintainer status: closed.

### Original reproduction / observed behavior
Although code is readonly in published declarations, assigning err.code at runtime succeeds; details is frozen. Minified class name also affects some log matchers.

### Proposed remediation and acceptance criteria
Clarify whether runtime immutability is promised; implement compatible immutable code if intended. Test descriptors and error identity across supported builds. Document stable name/code matching.

## [UP-007] Alert message optionality differs between native and Angular APIs

Upstream [#19](https://github.com/kasadara-labs/AbsoluteUI/issues/19) — P2 / Low; maintainer status: closed.

### Original reproduction / observed behavior
get_angular('alert') marks message optional, while native AlertOptions requires it; native construction without message fails TypeScript compilation.

### Proposed remediation and acceptance criteria
Determine intended wrapper/native behavior and reconcile type definitions and generated docs, including accessible rendering for missing/empty content. Add compilation and runtime regressions.

## [UP-008] KPI deltaMode option is accepted but not implemented

Upstream [#20](https://github.com/kasadara-labs/AbsoluteUI/issues/20) — P2 / Low; maintainer status: closed.

### Original reproduction / observed behavior
kpi checkOptions allowlists deltaMode but reportedly does not read or validate it; values 1 and 'zz' pass and have no effect. Found independently in dashboard trials.

### Proposed remediation and acceptance criteria
Define intended semantics and implement validated behavior, or deprecate/remove compatibly. Add valid/invalid option and runtime behavior tests. Coordinate with DEF-005 (#2) and DEF-006 (#5).

## Evidence disposition from 2026-12-01 re-evaluation

The evaluator explicitly verified DEF-001, DEF-003, DEF-005, DEF-006 and DEF-007. The other 14 were classified BLOCKED because this inventory was missing from the checkout. Several have supporting area-level observations (component detection, CSS imports, argument order, theme application, form/alert documentation, KPI options); this does not automatically establish exact defect replay. The original raw scripts remain unavailable. Use this inventory and linked issues to reconstruct targeted probes and label each result honestly. Do not re-open upstream issues unless a new reproduction demonstrates a problem.
