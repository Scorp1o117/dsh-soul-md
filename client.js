/**
 * dsh-soul-md — browser half.
 *
 * Native sidebar character library and plugin settings, plus the persona
 * switcher in the conversation header and the new-session row.
 *
 * Hand-written ModuleLoader bundle — no build step required.
 */
window.__ModuleLoader__.load({
  id: "dsh-soul-md",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
    var react = require("react");
    var h = react.createElement;

    // ── CSS (theme tokens) ────────────────────────────────────────────────
    var CSS = ".__sm_root{max-width:640px;display:flex;flex-direction:column;gap:10px}" +
      ".__sm_field{display:flex;flex-direction:column;gap:4px}" +
      ".__sm_label{font-size:12px;font-weight:600;color:var(--dsw-alias-label-primary);display:flex;align-items:center;gap:6px}" +
      ".__sm_hint{font-size:11px;color:var(--dsw-alias-label-tertiary)}" +
      ".__sm_input{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);font:inherit;color:var(--dsw-alias-label-primary);border-radius:8px;padding:6px 10px;font-size:13px;box-sizing:border-box;width:100%}" +
      ".__sm_row{display:flex;align-items:center;gap:8px}" +
      ".__sm_check{accent-color:var(--dsw-alias-state-business-primary)}" +
      ".__sm_actions{display:flex;gap:8px;align-items:center;margin-top:4px}" +
      ".__sm_btn{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);border-radius:8px;padding:6px 14px;font:inherit;font-size:13px;cursor:pointer}" +
      ".__sm_btn:hover:not(:disabled){border-color:var(--dsw-alias-state-business-primary)}" +
      ".__sm_btn:disabled{opacity:.5;cursor:default}" +
      ".__sm_btnPrimary{border-color:var(--dsw-alias-state-business-primary, #3964fe);background:var(--dsw-alias-state-business-primary, #3964fe);color:#fff}" +
      ".__sm_status{font-size:12px;color:var(--dsw-alias-label-tertiary)}" +
      ".__sm_error{font-size:12px;color:var(--dsw-alias-state-error-primary)}" +
      ".__sm_unavailable{font-size:13px;color:var(--dsw-alias-label-tertiary)}" +
      ".__sm_group{border:1px solid var(--dsw-alias-border-l2);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:8px}" +
      ".__sm_cardList{display:flex;flex-direction:column;gap:6px}" +
      ".__sm_switch{display:inline-flex;align-items:center;gap:6px;font-size:12px;margin-right:8px}" +
      ".__sm_switchLabel{color:var(--dsw-alias-label-tertiary);white-space:nowrap}" +
      ".__sm_switchSelect{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);border-radius:8px;padding:3px 6px;font:inherit;font-size:12px;max-width:180px}" +
      ".__sm_switchHero{margin-right:0;min-width:0}.__sm_switchHero .__sm_switchSelect{max-width:140px;min-width:0}";
    // Scoped flat controls retain native keyboard and form behavior.
    CSS += `
.dsh-flat.__sm_root{width:100%;max-width:720px;gap:14px;font-size:13px;line-height:1.65;color:var(--dsw-alias-label-primary);--flat-accent:var(--dsw-alias-state-business-primary,#3964fe);--flat-border:var(--dsw-alias-border-l2,#dce2eb)}
.dsh-flat.__sm_root *{box-sizing:border-box;min-width:0}
.dsh-flat.__sm_root p{margin:0}
.dsh-flat.__sm_root label[class$="_field"]{gap:7px}
.dsh-flat.__sm_root [class$="_label"]{font-size:13px;font-weight:500}
.dsh-flat.__sm_root [class$="_hint"]{font-size:12px;line-height:1.65}
.dsh-flat.__sm_root input:not([type=checkbox]),.dsh-flat.__sm_root select,.dsh-flat.__sm_root textarea{width:100%;border:1px solid var(--flat-border);border-radius:6px;background:var(--dsw-alias-bg-layer-3);color:inherit;font:inherit;padding:9px 12px;min-height:40px;box-shadow:none;transition:border-color .15s}
.dsh-flat.__sm_root input:hover:not(:disabled),.dsh-flat.__sm_root select:hover:not(:disabled),.dsh-flat.__sm_root textarea:hover:not(:disabled){border-color:var(--dsw-alias-label-tertiary)}
.dsh-flat.__sm_root select{appearance:none;padding-right:34px;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='m2 2 4 4 4-4' fill='none' stroke='%23778091' stroke-width='1.5'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center}
.dsh-flat.__sm_root input[type=checkbox]{appearance:none;flex:none;width:30px;height:18px;margin:0;border:1px solid var(--flat-border);border-radius:12px;background:var(--dsw-alias-bg-layer-2);position:relative;cursor:pointer;transition:background .15s,border-color .15s}
.dsh-flat.__sm_root input[type=checkbox]::before{content:"";position:absolute;left:2px;top:2px;width:12px;height:12px;border-radius:50%;background:var(--dsw-alias-label-secondary);transition:transform .15s}
.dsh-flat.__sm_root input[type=checkbox]:checked{background:var(--flat-accent);border-color:var(--flat-accent)}
.dsh-flat.__sm_root input[type=checkbox]:checked::before{transform:translateX(12px);background:#fff}
.dsh-flat.__sm_root :is(input,select,textarea,button,summary,a):focus-visible{outline:2px solid var(--flat-accent);outline-offset:3px}
.dsh-flat.__sm_root :is(input,select,textarea,button):disabled{opacity:.5;cursor:default}
.dsh-flat.__sm_root [class$="_actions"]{flex-wrap:wrap;gap:10px;margin-top:4px;padding-top:16px;border-top:1px solid var(--flat-border)}
.dsh-flat.__sm_root .__sm_group{border:0;border-top:1px solid var(--flat-border);border-radius:0;padding:20px 0 0;gap:14px}
@media(prefers-reduced-motion:reduce){.dsh-flat.__sm_root *,.dsh-flat.__sm_root input[type=checkbox]::before{transition:none}}
.dsh-flat.__sm_root button{border-radius:6px;min-height:34px;padding:7px 14px;font:inherit;font-size:12px;box-shadow:none}
.dsh-flat.__sm_root :is(h2,h3){margin:0;font-size:14px;font-weight:600}

.sm-library{--sm-paper:#f7f4ed;--sm-surface:#fffdf8;--sm-ink:#26322e;--sm-muted:#52625b;--sm-line:#dcded3;--sm-accent:#285c4d;--sm-tint:#e6eee3;--sm-focus:#21776a;--sm-danger:#a93648;
  display:block;container:sm-library/inline-size;color:var(--sm-ink);background:var(--sm-paper);font-size:13px;line-height:1.5;min-width:0;min-height:0}
body[data-ds-dark-theme] .sm-library{--sm-paper:#161d1c;--sm-surface:#1f2926;--sm-ink:#e9efe5;--sm-muted:#b5c4ba;--sm-line:#3a4a43;--sm-accent:#a3d9be;--sm-tint:#293c34;--sm-focus:#8bddc0;--sm-danger:#ff9ba9}
.sm-library.is-panel{height:100%;overflow:auto;overscroll-behavior:contain;padding-block-start:var(--dsh-frame-top-clearance,0px)}
.sm-library.is-embedded{border:1px solid var(--sm-line);border-radius:15px}
.sm-library,.sm-library *{box-sizing:border-box}
.sm-library :is(button,input,select,textarea){font:inherit}
.sm-library :is(button,input,select,textarea):focus-visible,.sm-library [tabindex]:focus-visible{outline:2px solid var(--sm-focus);outline-offset:3px}
.sm-library button{cursor:pointer}
.sm-library button:disabled{cursor:default;opacity:.55}
.sm-library p,.sm-library h1,.sm-library h2,.sm-library h3{margin:0}
.sm-library-inner{max-width:1340px;margin-inline:auto;padding:clamp(14px,4cqi,48px)}
.sm-library-head{display:flex;align-items:flex-start;gap:13px;margin-block-end:26px}
.sm-library-mark{display:grid;place-items:center;color:var(--sm-accent);background:var(--sm-tint);border:1px solid var(--sm-line);border-radius:13px;width:46px;height:46px;flex:none;margin-top:4px}
.sm-library-head :is(h1,h2){font-family:Georgia,"Noto Serif CJK SC","Songti SC",SimSun,serif;font-size:clamp(29px,4.1cqi,52px);font-weight:600;letter-spacing:-.045em;line-height:1.1;overflow-wrap:anywhere}
.sm-library-head p,.sm-subtle{color:var(--sm-muted);font-size:13px}
.sm-library-head p{margin-top:8px}
.sm-library-nav{display:flex;flex-wrap:wrap;gap:20px;border-bottom:1px solid var(--sm-line);margin-block-end:24px}
.sm-library-nav button{display:inline-flex;align-items:center;gap:7px;background:none;color:var(--sm-muted);border:0;border-bottom:2px solid transparent;padding:9px 2px 11px;font-weight:650}
.sm-library-nav button[aria-pressed=true]{color:var(--sm-accent);border-bottom-color:currentColor}
.sm-library .sm-library-nav{position:relative;display:inline-grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0;padding:3px;border:1px solid var(--sm-line);border-radius:999px;background:var(--sm-surface);isolation:isolate}
.sm-library .sm-library-nav button{position:relative;z-index:1;justify-content:center;padding:7px 18px;border:0;border-radius:999px;transition:color .18s}
.sm-library .sm-library-nav button[aria-pressed=true]{color:var(--sm-accent)}
.sm-library-nav-pill{position:absolute;z-index:0;inset:3px auto 3px 3px;width:calc(50% - 3px);border-radius:999px;background:var(--sm-tint);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--sm-accent) 30%,transparent);transition:transform .18s cubic-bezier(.2,.8,.2,1)}
.sm-library-nav[data-view=settings] .sm-library-nav-pill{transform:translateX(100%)}
.sm-library-body{display:grid;gap:24px;align-items:start}
.sm-library-body[hidden]{display:none}
.sm-library-shelf,.sm-library-editor{min-width:0}
.sm-library-tools{display:flex;flex-wrap:wrap;align-items:center;gap:9px 12px;min-width:0;margin-bottom:15px}
.sm-library-tools .sm-subtle{font-variant-numeric:tabular-nums;flex:1 1 60px}
.sm-library-search{display:flex;align-items:center;gap:7px;color:var(--sm-muted);background:var(--sm-surface);border:1px solid var(--sm-line);border-radius:8px;padding-inline:9px;min-width:0;flex:1 1 134px}
.sm-library-search input{border:0;background:none;color:var(--sm-ink);outline:none!important;min-width:0;width:100%;padding-block:8px}
.sm-library-search:focus-within{outline:2px solid var(--sm-focus);outline-offset:2px}
.sm-library-search input::placeholder{color:var(--sm-muted)}
.sm-library-search svg,.sm-button svg{flex:none}
.sm-button{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:36px;padding:6px 12px;border:1px solid var(--sm-line);border-radius:8px;background:var(--sm-surface);color:var(--sm-ink);font-weight:650!important}
.sm-button:hover:not(:disabled){border-color:var(--sm-accent);color:var(--sm-accent)}
.sm-button.is-primary{background:var(--sm-accent);border-color:var(--sm-accent);color:var(--sm-paper)}
.sm-button.is-primary:hover:not(:disabled){color:var(--sm-paper);filter:brightness(.92)}
.sm-button.is-danger{color:var(--sm-danger);margin-inline-start:auto}
.sm-gallery{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,132px),1fr));gap:13px}
.sm-gallery li{min-width:0}
.sm-card{display:flex;text-align:start;flex-direction:column;width:100%;height:100%;padding:0;border:1px solid var(--sm-line);border-radius:11px;background:var(--sm-surface);color:var(--sm-ink);overflow:hidden;transition:border-color .16s,box-shadow .16s,transform .16s}
.sm-card[aria-pressed=true]{border-color:var(--sm-accent);box-shadow:0 0 0 1px var(--sm-accent)}
.sm-card-copy{padding:10px 11px 12px;min-width:0;width:100%;display:grid;gap:4px}
.sm-card-name{font-size:15px;font-weight:750;line-height:1.3;overflow-wrap:anywhere}
.sm-card-preview{color:var(--sm-muted);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;font-size:12px;line-height:1.4;overflow-wrap:anywhere}
.sm-card-default{display:inline-flex;align-items:center;gap:4px;width:fit-content;padding:2px 6px;border-radius:8px;background:var(--sm-tint);color:var(--sm-accent);font-size:11px;font-weight:700}
.sm-library-empty{min-height:160px;display:grid;place-content:center;justify-items:center;gap:10px;text-align:center;border:1px dashed var(--sm-line);border-radius:12px;color:var(--sm-muted);background:var(--sm-surface);padding:14px}
.sm-cover{--sky:#965075;--base:#3d2345;--sun:#ffd1a0;--hill:#502752;--ridge:#7d3f5c;--peak:56%;--sun-x:65%;--sun-y:29%;position:relative;display:block;isolation:isolate;overflow:hidden;width:100%;aspect-ratio:1.13;
  background:radial-gradient(ellipse at var(--sun-x) var(--sun-y),var(--sky),transparent 66%),linear-gradient(157deg,var(--base),var(--sky) 65%,var(--base));color:#fff4eb}
.sm-cover[data-cover=tide]{--sky:#328fa2;--base:#123048;--sun:#ddf5e5;--hill:#173a4f;--ridge:#26778a;--peak:30%;--sun-x:62%;--sun-y:43%}
.sm-cover[data-cover=orbit]{--sky:#6457ab;--base:#1d2046;--sun:#f8e8d1;--hill:#242449;--ridge:#454386;--peak:68%;--sun-x:35%;--sun-y:36%}
.sm-cover[data-cover=grove]{--sky:#698f68;--base:#1b3d37;--sun:#f0dc94;--hill:#234838;--ridge:#3d7359;--peak:46%;--sun-x:64%;--sun-y:30%}
.sm-cover[data-cover=dune]{--sky:#c57954;--base:#5a383c;--sun:#ffe6b1;--hill:#75413e;--ridge:#ab604f;--peak:63%;--sun-x:34%;--sun-y:27%}
.sm-cover[data-cover=bloom]{--sky:#ae5e7d;--base:#743e51;--sun:#ffe3e5;--hill:#693349;--ridge:#91556e;--peak:34%;--sun-x:58%;--sun-y:37%}
.sm-cover::before{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;background:repeating-linear-gradient(0deg,transparent 0 3px,#fff1 4px,transparent 5px);opacity:.6}
.sm-cover-image{position:absolute;inset:0;z-index:3;width:100%;height:100%;object-fit:cover}
.sm-cover-sun{position:absolute;left:var(--sun-x);top:var(--sun-y);width:37%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:var(--sun);box-shadow:0 0 44px color-mix(in srgb,var(--sun) 45%,transparent)}
.sm-cover-sun::before,.sm-cover-sun::after{content:"";position:absolute;inset:-19%;border:1px solid #fff5;border-radius:50%}
.sm-cover-sun::after{inset:-37%;border-color:#fff3}
.sm-cover-land{position:absolute;inset:auto -14% -13% -14%;height:66%;background:repeating-linear-gradient(168deg,transparent 0 8px,#fff1 9px,transparent 10px),var(--ridge);clip-path:polygon(0 35%,17% 20%,30% 33%,var(--peak) 0,77% 35%,100% 47%,100% 100%,0 100%)}
.sm-cover-land:last-child{transform:scaleX(-1);height:49%;background:repeating-linear-gradient(165deg,transparent 0 8px,#fff1 9px,transparent 10px),var(--hill)}
.sm-cover[data-cover=tide] .sm-cover-land,.sm-cover[data-cover=dune] .sm-cover-land{clip-path:ellipse(61% 80% at 57% 100%)}
.sm-cover[data-cover=grove] .sm-cover-land{clip-path:polygon(0 33%,13% 18%,16% 31%,24% 3%,30% 31%,36% 19%,46% 39%,60% 10%,66% 31%,73% 25%,80% 39%,88% 12%,100% 36%,100% 100%,0 100%)}
.sm-cover[data-cover=orbit] .sm-cover-sun{width:26%}
.sm-cover[data-cover=orbit] .sm-cover-sun::after{inset:-69% -82%;transform:rotate(-29deg) scaleY(.66)}
.sm-cover[data-cover=bloom] .sm-cover-sun{width:30%;border-radius:46% 54% 58% 42%;transform:translate(-50%,-50%) rotate(-26deg);box-shadow:-12px 11px 0 -4px #fbbdcf80,14px 13px 0 -2px #ffc2d28c,0 0 35px #fad3de90}
.sm-cover[data-cover=bloom] .sm-cover-land{clip-path:ellipse(70% 77% at 32% 100%)}
.sm-cover-spark{position:absolute;left:15%;top:22%;width:10%;aspect-ratio:1;background:currentColor;clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);opacity:.88}
.sm-cover[data-cover=orbit] .sm-cover-spark,.sm-cover[data-cover=dune] .sm-cover-spark{left:74%;top:18%}
.sm-library-editor{background:var(--sm-surface);border:1px solid var(--sm-line);border-radius:13px;padding:16px;display:grid;gap:14px}
.sm-editor-head{display:flex;align-items:flex-start;gap:10px;min-width:0}
.sm-editor-head .sm-cover{width:55px;aspect-ratio:1;border-radius:7px;flex:none}
.sm-editor-head h2{font-family:Georgia,"Noto Serif CJK SC","Songti SC",SimSun,serif;font-size:24px;line-height:1.2;overflow-wrap:anywhere}
.sm-editor-head .sm-subtle{font-weight:650;margin-bottom:4px}
.sm-editor-close{display:none}
.sm-editor-field{display:grid;gap:5px;min-width:0;font-weight:650}
.sm-editor-field .sm-subtle,.sm-editor-field :is(input,textarea){font-weight:400}
.sm-editor-field input,.sm-editor-field textarea{width:100%;padding:8px 10px;background:var(--sm-paper);color:var(--sm-ink);border:1px solid var(--sm-line);border-radius:7px}
.sm-editor-field textarea{min-height:158px;resize:vertical;font-family:ui-monospace,Consolas,monospace;font-size:12px;line-height:1.65}
.sm-editor-covers{margin:0;padding:0;border:0;min-width:0}
.sm-editor-covers legend{font-weight:650;margin-bottom:5px}
.sm-editor-swatches{display:flex;flex-wrap:wrap;gap:5px;margin-block-end:4px}
.sm-editor-swatch{width:30px;height:30px;display:grid;place-items:center;padding:0;border:1px solid var(--sm-line);border-radius:6px;overflow:hidden;background:var(--sm-paper);color:var(--sm-ink)}
.sm-editor-swatch .sm-cover{aspect-ratio:1}
.sm-editor-swatch[aria-pressed=true]{outline:2px solid var(--sm-accent);outline-offset:1px}
.sm-editor-swatch[aria-pressed=true]:focus-visible{outline-offset:4px}
.sm-editor-upload{display:flex;flex-wrap:wrap;align-items:center;gap:5px 9px;margin-block-start:8px}
.sm-editor-upload button{min-height:30px;padding:4px 8px;font-size:12px}
.sm-editor-memory{display:flex;gap:8px;align-items:center;font-weight:650}
.sm-editor-memory input{accent-color:var(--sm-accent);width:16px;height:16px;margin:0}
.sm-editor-actions{display:flex;flex-wrap:wrap;gap:8px}
.sm-feedback{color:var(--sm-accent);font-weight:650;position:sticky;bottom:10px;z-index:3;pointer-events:none;display:flex;justify-content:flex-end}
.sm-feedback span:not(:empty){background:var(--sm-surface);border:1px solid var(--sm-line);border-radius:8px;padding:7px 11px;margin-top:8px}
.sm-feedback [role=alert]{color:var(--sm-danger)}
.sm-library-settings{--dsw-alias-bg-layer-3:var(--sm-surface);--dsw-alias-label-primary:var(--sm-ink);--dsw-alias-label-tertiary:var(--sm-muted);--dsw-alias-border-l2:var(--sm-line)}
.sm-library fieldset.sm-library-settings{padding:0;margin:0;border:0;min-inline-size:0}
.sm-library-settings[hidden]{display:none}
@container sm-library (min-width: 692px){
  .sm-library-body{grid-template-columns:minmax(0,1.6fr) minmax(250px,1fr)}
  .sm-library-editor{padding:18px}
}
@container sm-library (width < 692px){
  .sm-library-body:not(.is-editing) .sm-library-editor,.sm-library-body.is-editing .sm-library-shelf{display:none}
  .sm-editor-close{display:inline-flex;justify-self:start}
}
@container sm-library (max-width: 360px){.sm-gallery{grid-template-columns:repeat(auto-fill,minmax(min(100%,116px),1fr));gap:9px}.sm-library-head{gap:9px}.sm-library-mark{width:38px;height:38px}}
.sm-card{box-shadow:0 1px 0 color-mix(in srgb,var(--sm-ink) 6%,transparent);transition:border-color .16s,box-shadow .24s,transform .24s cubic-bezier(.2,.8,.2,1)}
.sm-card .sm-cover{transform-origin:50% 100%;transition:transform .26s cubic-bezier(.2,.8,.2,1)}
@media (hover:hover){
  .sm-card:hover:not(:disabled){border-color:var(--sm-accent);transform:translateY(-3px);box-shadow:0 10px 22px -12px color-mix(in srgb,var(--sm-ink) 50%,transparent)}
  .sm-card:hover:not(:disabled) .sm-cover{transform:scale(1.04)}
}
.sm-card:active:not(:disabled){transform:translateY(0) scale(.985);transition-duration:.09s}
.sm-card .sm-cover{aspect-ratio:1.35;border-bottom:1px solid var(--sm-line)}
.sm-card[aria-pressed=true]{background:color-mix(in srgb,var(--sm-tint) 55%,var(--sm-surface))}
.sm-card[aria-pressed=true] .sm-card-name{color:var(--sm-accent)}
.sm-card:focus-visible{outline:3px solid var(--sm-focus);outline-offset:2px}
.sm-card-copy{gap:5px;align-content:start}
.sm-card-name{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;letter-spacing:.01em}
.sm-card-default{order:3;border:1px solid color-mix(in srgb,var(--sm-accent) 35%,transparent)}
.sm-card-preview{order:2}
.sm-card:disabled{cursor:default;opacity:.7}
.sm-library-editor{box-shadow:0 1px 0 color-mix(in srgb,var(--sm-ink) 6%,transparent);gap:18px}
.sm-editor-head{padding-bottom:14px;border-bottom:1px solid var(--sm-line);align-items:center}
.sm-editor-head .sm-cover{width:64px;border-radius:10px}
.sm-editor-section{display:grid;gap:10px;min-width:0}
.sm-editor-covers{padding:12px;border:1px solid var(--sm-line);border-radius:10px;background:color-mix(in srgb,var(--sm-tint) 35%,transparent)}
.sm-editor-swatch{width:34px;height:34px;border-radius:8px}
.sm-editor-swatch:hover{border-color:var(--sm-accent)}
.sm-editor-actions{position:sticky;bottom:0;z-index:4;align-items:center;margin:0 -16px -16px;padding:12px 16px;background:var(--sm-surface);border-top:1px solid var(--sm-line);border-radius:0 0 13px 13px;box-shadow:0 -8px 14px -12px color-mix(in srgb,var(--sm-ink) 40%,transparent)}
.sm-editor-actions .sm-button.is-primary{min-width:96px;font-weight:700}
.sm-editor-actions .sm-button:not(.is-primary):not(.is-danger){background:transparent}
.sm-editor-actions .sm-button.is-danger{background:transparent;border-color:transparent}
.sm-editor-actions .sm-button.is-danger:hover:not(:disabled){border-color:var(--sm-danger)}
.sm-editor-dirty{margin-top:-6px}
.sm-feedback{bottom:76px}
@container sm-library (width < 692px){.sm-editor-actions{padding:12px 14px calc(12px + env(safe-area-inset-bottom,0px))}.sm-editor-actions .sm-button{flex:1 1 auto}.sm-editor-actions .sm-button.is-danger{margin-inline-start:0}.sm-editor-field textarea{min-height:130px}}
@container sm-library (min-width: 692px){.sm-editor-actions{margin:0 -18px -18px;padding-inline:18px}}
.sm-library-editor{animation:sm-enter .24s cubic-bezier(.2,.8,.2,1)}
@keyframes sm-enter{from{opacity:0;transform:translateY(8px)}}
@keyframes sm-push{from{opacity:0;transform:translateX(18px)}}
@keyframes sm-pop{0%{transform:scale(.4);opacity:0}60%{transform:scale(1.18);opacity:1}100%{transform:scale(1)}}
@keyframes sm-spin{to{transform:rotate(1turn)}}
@container sm-library (width < 692px){.sm-library-body.is-editing .sm-library-editor{animation-name:sm-push}.sm-library-body:not(.is-editing) .sm-library-shelf{animation:sm-enter .22s cubic-bezier(.2,.8,.2,1)}}
.sm-save-state{order:9;flex:1 0 100%;display:flex;align-items:center;gap:6px;min-height:18px;font-size:12px;font-weight:650;color:var(--sm-muted);font-variant-numeric:tabular-nums}
.sm-save-state svg,.sm-save-spin{flex:none;width:14px;height:14px}
.sm-save-state[data-state=saved]{color:var(--sm-accent)}
.sm-save-state[data-state=saved] svg{animation:sm-pop .32s cubic-bezier(.2,.8,.2,1)}
.sm-save-state:is([data-state=failed],[data-state=conflict]){color:var(--sm-danger)}
.sm-save-spin{border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:sm-spin .8s linear infinite}
.sm-library:has(.sm-library-body:not([hidden]) .sm-editor-actions) .sm-feedback{bottom:150px}
.sm-library:has(.sm-library-body:not([hidden]) .sm-save-state:is([data-state=saving],[data-state=saved])) .sm-feedback [role=status]{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);padding:0;border:0}
.sm-library .sm-editor-head h2:focus-visible{outline:none}
@media(prefers-contrast:more){.sm-library{--sm-line:color-mix(in srgb,var(--sm-ink) 45%,transparent)}}
@media(prefers-reduced-motion:reduce){.sm-library *{transition:none!important;animation:none!important}.sm-library .sm-card,.sm-library .sm-card .sm-cover{transform:none!important}}
`;
    var tagId = "dsh-soul-md/main.css";
    if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
      var tag = document.createElement("style");
      tag.dataset.plugin = "dsh-soul-md";
      tag.dataset.pluginCss = tagId;
      tag.textContent = CSS;
      document.head.appendChild(tag);
    }

    // ── locale ────────────────────────────────────────────────────────────
    var NS = "soulMd";
    var PANEL_ID = "soul-md-character-library";
    var inject = ["slots", "locale", "configForms"];

    /**
     * Whether a namespace section now reflects every queued operation.
     *
     * A settled write says nothing about whether it was APPLIED: the scope
     * contract is "settle after the write and any recovery read", so a write the
     * Host refused with settings/conflict still resolves. Inspecting the section
     * afterwards is the only way to tell a committed change from a refused one.
     */
    function settingsOpsApplied(snapshot, ops) {
      if (!snapshot || snapshot.status !== "ready" || snapshot.value === void 0) return false;
      var user = snapshot.user && typeof snapshot.user === "object" ? snapshot.user : {};
      for (var i = 0; i < ops.length; i++) {
        var op = ops[i];
        var key = op.path[0];
        if (op.op === "unset") {
          if (key in user) return false;
        } else if (key === "memory" && op.value && typeof op.value === "object") {
          var actual = snapshot.value.memory;
          if (!actual || Object.keys(op.value).some(function (field) {
            return JSON.stringify(actual[field]) !== JSON.stringify(op.value[field]);
          })) return false;
        } else if (JSON.stringify(snapshot.value[key]) !== JSON.stringify(op.value)) {
          return false;
        }
      }
      return true;
    }

    /**
     * Apply one batch of namespace operations; resolves whether it took effect.
     *
     * One mutate() carries one revision fence and one persistence decision for
     * the whole batch. Issuing the same changes as separate set()/unset() calls
     * gives each its own fence, and a fence behind the Host document is refused —
     * so an edit could be rejected while the UI still reported success. Hosts
     * without mutate() apply the operations in order, each waiting for its
     * predecessor, which keeps the revision chain intact; never in parallel.
     */
    function commitSettingsOps(scope, ops) {
      if (ops.length === 0) return Promise.resolve(true);
      var run;
      if (typeof scope.mutate === "function") {
        run = scope.mutate(ops, scope.getSnapshot().revision);
      } else {
        run = ops.reduce(function (chain, op) {
          return chain.then(function () {
            return op.op === "unset" ? scope.unset(op.path[0]) : scope.set(op.path[0], op.value);
          });
        }, Promise.resolve());
      }
      return Promise.resolve(run).then(function () {
        return settingsOpsApplied(scope.getSnapshot(), ops);
      });
    }
    // The settings scope queues wire requests, but callers that build a whole
    // sessions map before that queue runs can otherwise overwrite each other.
    // Serialize plugin writes and construct session edits from the latest view.
    function createSettingsWriter(scope) {
      var tail = null;
      return function (ops) {
        function write() {
          try { return Promise.resolve(commitSettingsOps(scope, typeof ops === "function" ? ops() : ops)); }
          catch (error) { return Promise.reject(error); }
        }
        var pending = tail ? tail.then(write) : write();
        var current = pending.then(function () {}, function () {});
        tail = current;
        current.then(function () { if (tail === current) tail = null; });
        return pending;
      };
    }

    // The host exposes one composer block per session, shared with other
    // plugins. Never replace someone else's block or clear one we do not own.
    function holdComposer(blocks, sessionId, reason) {
      if (!blocks || typeof blocks.storeFor !== "function" || typeof blocks.set !== "function") return function () {};
      var store = blocks.storeFor(sessionId);
      if (!store || typeof store.getSnapshot !== "function" || typeof store.subscribe !== "function") return function () {};
      var block = { reason: reason };
      var active = true;
      var ensure = function () {
        if (active && store.getSnapshot() === void 0) blocks.set(sessionId, block);
      };
      var unsubscribe = store.subscribe(ensure);
      ensure();
      return function () {
        if (!active) return;
        active = false;
        unsubscribe();
        if (store.getSnapshot() === block) blocks.set(sessionId, void 0);
      };
    }
    var zh = {
      nav: "人设卡",
      libraryTitle: "角色卡库",
      libraryDescription: "浏览角色、编辑人设，或为新会话指定默认角色。",
      libraryCards: "角色卡",
      librarySettings: "设置",
      libraryCount: "共 {count} 张",
      librarySearch: "搜索角色",
      libraryNoCards: "你的角色卡库还是空的。创建第一张角色卡吧。",
      libraryNoMatches: "没有找到匹配的角色。",
      libraryNew: "新建角色",
      libraryEdit: "编辑角色",
      libraryChoose: "选择角色以查看人设与记忆设置。",
      libraryDefault: "默认角色",
      libraryReset: "撤销改动",
      librarySaveFailed: "保存失败，草稿已保留",
      librarySaveConflict: "有冲突，草稿已保留",
      libraryClose: "返回角色卡库",
      libraryDirty: "有未保存的改动",
      libraryDiscard: "放弃这张角色卡的未保存改动？",
      libraryCardExists: "这个名称已存在或为系统保留名称。",
      libraryCardChanged: "角色卡已在其他位置更改。请撤销改动以加载最新内容。",
      libraryCover: "封面",
      libraryCoverAuto: "自动",
      libraryCoverCustom: "自定义封面",
      libraryCoverUpload: "选择图片",
      libraryCoverUploadHint: "PNG、JPEG 或 WebP，最大 8 MB。图片会居中裁剪。",
      libraryCoverProcessing: "正在处理封面…",
      libraryCoverInvalid: "请选择 8 MB 以内的 PNG、JPEG 或 WebP 图片。",
      libraryCoverFailed: "无法处理这张封面，请换一张图片。",
      coverDawn: "晨曦",
      coverTide: "深潮",
      coverOrbit: "星轨",
      coverGrove: "森林",
      coverDune: "沙丘",
      coverBloom: "花影",
      confirmDelete: '删除人设卡“{name}”？',
      invalidCardName: "请输入人设卡名称",
      invalidCardContent: "请输入人设卡内容",
      intro: "输入人设卡名称和内容，保存后插件自动管理。人设按会话选择 → 工作区人设 → 默认卡解析，可在新会话页或聊天标题栏切换。",
      cardMemoryLabel: "记忆",
      cardMemoryHint: "每张卡可单独关闭记忆：关闭后不再注入，也不能使用记忆工具；已有文件保留。当前会话中先前注入的内容仍可能存在，彻底隔离请新建会话。",
      showPersonaSwitcher: "显示会话人设选择器",
      showPersonaSwitcherHint: "更改后立即保存。关闭后新会话页和聊天标题栏都不显示；已有会话选择不受影响。",
      cardName: "人设卡名称",
      cardContent: "人设卡内容（Markdown）",
      cardContentHint: "角色设定、说话风格、工作准则……AI 会用 soul_read / soul_update 自己读和演化这张卡。",
      saveCard: "保存人设卡",
      save: "保存",
      deleteCard: "删除",
      setDefault: "设为默认",
      activeHint: "没有会话级选择时使用的人设卡；选「不启用」则默认关闭人设。",
      noneOption: "不启用",
      autoOption: "自动（跟随工作区或默认卡）",
      saved: "已保存",
      saving: "保存中…",
      error: "操作失败",
      notApplied: "写入未生效，请检查当前设置",
      invalidMemoryNumber: "字符上限和文件大小上限必须是大于零的整数",
      unavailable: "设置命名空间不可用（服务端未注册 soul-md 命名空间？）",
      loading: "加载中…",
      memoryTitle: "长期记忆（插件托管）",
      memoryIntro: "AI 用 memory_append / memory_read / memory_rewrite 读写记忆：当前人设卡有自己的记忆，没选卡时用全局记忆。记忆文件由插件自动管理。",
      memoryInjectHint: "把记忆渲染为 soul:memory 提示词段落（AI 可随时读到记忆）。",
      memoryLayeredHint: "默认开启。优先保留 topics/*.md 的标题和摘要索引；core.md 超过注入上限时保留首尾。AI 可用 memory_read(topic) 按需读取全文。",
      fieldMemoryRecall: "自动关键词召回",
      memoryRecallHint: "默认使用关键词；从第二条用户消息起检索主题正文，只提示 key 和摘要。关键词匹配不等于语义检索。",
      fieldMemoryRecallPlacement: "召回注入位置",
      memoryRecallPlacementHint: "默认使用运行时上下文以保留稳定的提示词前缀；宿主禁用或不支持时回退到系统提示词。",
      recallPlacementContext: "运行时上下文（默认）", recallPlacementSystem: "系统提示词",
      fieldMemoryIndexMode: "注入主题索引",
      memoryIndexModeHint: "默认全量索引；仅召回模式须开启关键词召回，可减少主题多时的每轮开销。memory_read 仍返回完整索引。",
      fieldMemoryCompactionRecall: "压缩后补偿已查阅主题",
      memoryCompactionRecallHint: "默认开启；成功压缩或裁剪后的下一条用户消息，提示本会话已读写主题的 key 和摘要。仅在当前进程有效，不注入全文。",
      fieldMemoryRecallMaxTopics: "每组召回主题上限（最多 20）",
      fieldMemoryRecallMaxChars: "召回与压缩补偿总字符上限（最多 8000）",
      recallOff: "关闭", recallKeyword: "关键词", indexAll: "全量索引", indexRecall: "仅召回",
      skipSubagentsHint: "默认开启。DSH 以 origin: \"subagent\" 创建的委派子会话不再自动接收人设与记忆；子代理的工具仍使用它原本的人设卡与记忆作用域。",
      allowTemplatesHint: "默认关闭，花括号原样保留。仅当卡片或记忆需要使用 {{cwd}} 等宿主变量时开启；未知变量仍会使提示词渲染失败。",
      memoryMaxCharsHint: "注入段落的字符上限；超限时保留首尾，全文可用 memory_read 读取。",
      memoryMaxBytesHint: "单份记忆文件大小上限。",
      switchLabel: "人设",
      switchTitle: "切换当前会话的人设（会话级，优先于工作区/默认卡）",
      heroSwitchTitle: "选择当前会话的人设。切换工作区可能打开另一个会话，请确认人设。",
      savingPersona: "正在保存会话人设…",
      wsTitle: "工作区人设",
      wsHint: "给每个工作区指定人设卡：该工作区的会话默认使用这张卡（会话级切换仍然优先）。",
      wsFollow: "跟随默认卡",
      wsEmpty: "还没有工作区记录——在会话页新建/选择一个工作区后，这里会出现它的设置。",
      wsName: "工作区",
      fieldMemoryInject: "注入为 soul:memory 提示词段落",
      fieldMemoryLayered: "启用分层记忆（core + topics 索引）",
      fieldMemoryScope: "记忆作用域",
      memoryScopePersona: "人设记忆",
      memoryScopeGlobal: "全局记忆",
      memoryScopeHint: "人设模式写入当前人设，读取时可回退到全局。全局模式只读写共享记忆。人设的记忆禁用设置在两种模式下都生效。",
      fieldMemoryCoreSeparate: "为 core.md 单独分配注入预算",
      memoryCoreSeparateHint: "默认关闭，仅在分层记忆开启时生效。开启后，core.md 先于主题索引注入，并使用独立上限。",
      fieldMemoryCoreInjectMaxChars: "core.md 注入字符上限",
      memoryCoreInjectMaxCharsHint: "仅在使用独立预算时生效。超限时保留首尾，可用 memory_read 读取原文。",
      fieldSkipSubagents: "子代理会话跳过人设与记忆注入",
      fieldAllowTemplates: "允许人设与记忆使用提示词变量",
      fieldMemoryInjectMaxChars: "注入字符上限",
      fieldMemoryMaxBytes: "记忆文件大小上限",
      cardNamePlaceholder: "希希芙"
    };
    var en = {
      nav: "Persona Card",
      libraryTitle: "Character Library",
      libraryDescription: "Browse your personas, edit their cards, and pick the default for new sessions.",
      libraryCards: "Character cards",
      librarySettings: "Settings",
      libraryCount: "{count} cards",
      librarySearch: "Search characters",
      libraryNoCards: "Your library is empty. Create your first character card.",
      libraryNoMatches: "No characters match your search.",
      libraryNew: "New character",
      libraryEdit: "Edit character",
      libraryChoose: "Select a character to view its persona and memory settings.",
      libraryDefault: "Default character",
      libraryReset: "Revert changes",
      librarySaveFailed: "Not saved. Draft kept",
      librarySaveConflict: "Conflict. Draft kept",
      libraryClose: "Back to character library",
      libraryDirty: "Unsaved changes",
      libraryDiscard: "Discard unsaved changes to this character card?",
      libraryCardExists: "That name is already in use or reserved.",
      libraryCardChanged: "This card changed elsewhere. Revert changes to load the latest version.",
      libraryCover: "Cover",
      libraryCoverAuto: "Automatic",
      libraryCoverCustom: "Custom cover",
      libraryCoverUpload: "Choose image",
      libraryCoverUploadHint: "PNG, JPEG or WebP, up to 8 MB. The image is cropped to the center.",
      libraryCoverProcessing: "Preparing cover…",
      libraryCoverInvalid: "Choose a PNG, JPEG or WebP image up to 8 MB.",
      libraryCoverFailed: "Could not prepare this cover. Try another image.",
      coverDawn: "Daybreak",
      coverTide: "Tide",
      coverOrbit: "Orbit",
      coverGrove: "Grove",
      coverDune: "Dune",
      coverBloom: "Bloom",
      confirmDelete: 'Delete persona card "{name}"?',
      invalidCardName: "Enter a persona card name",
      invalidCardContent: "Enter persona card content",
      intro: "Save a persona card and the plugin manages its files. Persona resolves as session choice > workspace persona > default card; choose one on the new-session page or in the conversation header.",
      cardMemoryLabel: "Memory",
      cardMemoryHint: "Turn memory off per card to stop injection and memory-tool access; existing files are kept. Earlier content may remain in the current conversation, so start a new session for isolation.",
      showPersonaSwitcher: "Show the session persona selector",
      showPersonaSwitcherHint: "Changes save immediately. Turning this off hides both selectors and preserves existing session choices.",
      cardName: "Card name",
      cardContent: "Card content (Markdown)",
      cardContentHint: "Role, speaking style, work rules… the AI reads and evolves this card itself via soul_read / soul_update.",
      saveCard: "Save card",
      save: "Save",
      deleteCard: "Delete",
      setDefault: "Set default",
      activeHint: "The card used when a session has no explicit choice; pick \"disabled\" to turn the persona off by default.",
      noneOption: "Disabled",
      autoOption: "Auto (workspace or default)",
      saved: "Saved",
      saving: "Saving…",
      error: "Operation failed",
      notApplied: "Write did not take effect; check the current settings",
      invalidMemoryNumber: "The character and file size caps must be positive integers",
      unavailable: "Settings namespace unavailable (soul-md namespace not registered server-side?)",
      loading: "Loading…",
      memoryTitle: "Long-term memory (plugin-managed)",
      memoryIntro: "The AI reads/writes memory with memory_append / memory_read / memory_rewrite: the active persona card has its own memory, otherwise the global memory is used. Files are managed by the plugin.",
      memoryInjectHint: "Also render the memory as the soul:memory prompt section (the agent always sees its memory).",
      memoryLayeredHint: "On by default. The topics/*.md title and summary index takes priority; if core.md exceeds the injection cap, its beginning and end remain visible. memory_read(topic) retrieves full topic text on demand.",
      fieldMemoryRecall: "Automatic keyword recall",
      memoryRecallHint: "Keyword recall is on by default. From the second user message, search topic bodies and inject keys and summaries only. Lexical matching is not semantic search.",
      fieldMemoryRecallPlacement: "Recall placement",
      memoryRecallPlacementHint: "Runtime context preserves the stable prompt prefix by default. Falls back to the system prompt when the host disables or does not support runtime context.",
      recallPlacementContext: "Runtime context (default)", recallPlacementSystem: "System prompt",
      fieldMemoryIndexMode: "Injected topic index",
      memoryIndexModeHint: "Full index by default. Recall-only mode requires keyword recall and reduces per-turn topic overhead. memory_read still returns the full index.",
      fieldMemoryCompactionRecall: "Recall consulted topics after compaction",
      memoryCompactionRecallHint: "On by default. The next user message after successful compaction/pruning restores keys and summaries of topics read/written in this session. Process-local; no full bodies injected.",
      fieldMemoryRecallMaxTopics: "Topic limit per recall group (up to 20)",
      fieldMemoryRecallMaxChars: "Combined recall/recovery character cap (up to 8000)",
      recallOff: "Off", recallKeyword: "Keyword", indexAll: "Full index", indexRecall: "Recall only",
      skipSubagentsHint: "On by default. Sessions DSH created as delegated children (origin: subagent) do not automatically receive persona or memory prompts. Child tools keep the same persona card and memory scope.",
      allowTemplatesHint: "Off by default so braces remain literal. Enable only if cards or memory need host variables such as {{cwd}}; unknown variables will still fail prompt rendering.",
      memoryMaxCharsHint: "Cap for the injected section (chars); truncation retains both ends. Use memory_read for the full text.",
      memoryMaxBytesHint: "Max size of one memory file.",
      switchLabel: "Persona",
      switchTitle: "Switch this session's persona (session-level, overrides workspace/default)",
      heroSwitchTitle: "Choose this session's persona. Switching workspaces may open another session; check its selection.",
      savingPersona: "Saving session persona…",
      wsTitle: "Workspace personas",
      wsHint: "Assign a persona card per workspace: sessions of that workspace use it by default (session-level switching still wins).",
      wsFollow: "Follow default",
      wsEmpty: "No workspace records yet — create/select a workspace in the session page and its setting appears here.",
      wsName: "Workspace",
      fieldMemoryInject: "Inject as soul:memory prompt section",
      fieldMemoryLayered: "Enable layered memory (core + topic index)",
      fieldMemoryScope: "Memory scope",
      memoryScopePersona: "Persona memory",
      memoryScopeGlobal: "Global memory",
      memoryScopeHint: "Persona mode writes to the current persona and can fall back to global memory when reading. Global mode only uses shared memory. Per-persona memory opt-outs apply in both modes.",
      fieldMemoryCoreSeparate: "Use a separate injection budget for core.md",
      memoryCoreSeparateHint: "Off by default. In layered mode, this places core.md ahead of the topic index and gives it its own character limit.",
      fieldMemoryCoreInjectMaxChars: "core.md injection character limit",
      memoryCoreInjectMaxCharsHint: "Applies with a separate core budget. Truncation retains both ends. Use memory_read for the full text.",
      fieldSkipSubagents: "Skip persona + memory in subagent sessions",
      fieldAllowTemplates: "Allow prompt variables in persona and memory",
      fieldMemoryInjectMaxChars: "Inject char cap",
      fieldMemoryMaxBytes: "Memory file size cap",
      cardNamePlaceholder: "Xixifu"
    };

    var MEMORY_FIELDS = [
      { key: "inject", label: "fieldMemoryInject", type: "checkbox", hint: "memoryInjectHint" },
      { key: "scope", label: "fieldMemoryScope", type: "select", options: [["persona", "memoryScopePersona"], ["global", "memoryScopeGlobal"]], hint: "memoryScopeHint" },
      { key: "layered", label: "fieldMemoryLayered", type: "checkbox", hint: "memoryLayeredHint" },
      { key: "coreSeparate", label: "fieldMemoryCoreSeparate", type: "checkbox", hint: "memoryCoreSeparateHint" },
      { key: "coreInjectMaxChars", label: "fieldMemoryCoreInjectMaxChars", type: "number", hint: "memoryCoreInjectMaxCharsHint" },
      { key: "recall", label: "fieldMemoryRecall", type: "select", options: [["off", "recallOff"], ["keyword", "recallKeyword"]], hint: "memoryRecallHint" },
      { key: "recallPlacement", label: "fieldMemoryRecallPlacement", type: "select", options: [["context", "recallPlacementContext"], ["system", "recallPlacementSystem"]], hint: "memoryRecallPlacementHint" },
      { key: "indexMode", label: "fieldMemoryIndexMode", type: "select", options: [["all", "indexAll"], ["recall", "indexRecall"]], hint: "memoryIndexModeHint" },
      { key: "compactionRecall", label: "fieldMemoryCompactionRecall", type: "checkbox", hint: "memoryCompactionRecallHint" },
      { key: "recallMaxTopics", label: "fieldMemoryRecallMaxTopics", type: "number", max: 20 },
      { key: "recallMaxChars", label: "fieldMemoryRecallMaxChars", type: "number", max: 8000 },
      { key: "injectMaxChars", label: "fieldMemoryInjectMaxChars", type: "number", hint: "memoryMaxCharsHint" },
      { key: "maxBytes", label: "fieldMemoryMaxBytes", type: "number", hint: "memoryMaxBytesHint" }
    ];
    var MEMORY_DEFAULTS = { inject: true, scope: "persona", layered: true, coreSeparate: false, coreInjectMaxChars: 8000, recall: "keyword", recallPlacement: "context", indexMode: "all", compactionRecall: true, recallMaxTopics: 5, recallMaxChars: 1600, injectMaxChars: 8000, maxBytes: 1048576 };

    // Line artwork adapted from kubai-icons-static 0.18.0 (MIT, see vendor/KUBAI-LICENSE).
    var ICON_PATHS = {
      book: ["M12 9A3 3 0 0 1 15 6H19.5A1.5 1.5 0 0 1 21 7.5V15.5A1.5 1.5 0 0 1 19.5 17H15A3 3 0 0 0 12 20A3 3 0 0 0 9 17H4.5A1.5 1.5 0 0 1 3 15.5V7.5A1.5 1.5 0 0 1 4.5 6H9A3 3 0 0 1 12 9Z", "M12 9L12 20"],
      search: ["M4 10A6 6 0 1 1 16 10A6 6 0 1 1 4 10Z", "M14.243 14.243L20 20"],
      plus: ["M12 4L12 20M4 12L20 12"],
      check: ["M4 11.785L9.617 17.402L20 5.998"],
      back: ["M20.7 12L4.7 12M9.7 17L4.7 12L9.7 7"],
      alert: ["M3 12A9 9 0 1 1 21 12A9 9 0 1 1 3 12Z", "M12 6.5L12 12.5", "M12 16.75L12 16.76"]
    };
    // Layered (duotone-mono) category artwork from the same package, see vendor/kubai-icons.
    var LAYERED_ICONS = {
      cards: "<g transform=\"translate(8 8) scale(1.083) translate(-8 -8)\"><g><g><path opacity=\"0.4\" d=\"M2 5.6C2 4.114 2 3.172 2.586 2.586C3.172 2 4.114 2 5.6 2L5.7 2C6.443 2 6.914 2 7.207 2.293C7.5 2.586 7.5 3.057 7.5 3.8L7.5 5.7C7.5 6.443 7.5 6.914 7.207 7.207C6.914 7.5 6.443 7.5 5.7 7.5L3.8 7.5C3.057 7.5 2.586 7.5 2.293 7.207C2 6.914 2 6.443 2 5.7ZM8.5 3.8C8.5 3.057 8.5 2.586 8.793 2.293C9.086 2 9.557 2 10.3 2L10.4 2C11.886 2 12.828 2 13.414 2.586C14 3.172 14 4.114 14 5.6L14 5.7C14 6.443 14 6.914 13.707 7.207C13.414 7.5 12.943 7.5 12.2 7.5L10.3 7.5C9.557 7.5 9.086 7.5 8.793 7.207C8.5 6.914 8.5 6.443 8.5 5.7ZM8.5 10.3C8.5 9.557 8.5 9.086 8.793 8.793C9.086 8.5 9.557 8.5 10.3 8.5L12.2 8.5C12.943 8.5 13.414 8.5 13.707 8.793C14 9.086 14 9.557 14 10.3L14 10.4C14 11.886 14 12.828 13.414 13.414C12.828 14 11.886 14 10.4 14L10.3 14C9.557 14 9.086 14 8.793 13.707C8.5 13.414 8.5 12.943 8.5 12.2ZM2 10.3C2 9.557 2 9.086 2.293 8.793C2.586 8.5 3.057 8.5 3.8 8.5L5.7 8.5C6.443 8.5 6.914 8.5 7.207 8.793C7.5 9.086 7.5 9.557 7.5 10.3L7.5 12.2C7.5 12.943 7.5 13.414 7.207 13.707C6.914 14 6.443 14 5.7 14L5.6 14C4.114 14 3.172 14 2.586 13.414C2 12.828 2 11.886 2 10.4Z\" fill=\"currentColor\"/></g><g><path d=\"M2 5.6C2 4.114 2 3.172 2.586 2.586C3.172 2 4.114 2 5.6 2L5.7 2C6.443 2 6.914 2 7.207 2.293C7.5 2.586 7.5 3.057 7.5 3.8L7.5 5.7C7.5 6.443 7.5 6.914 7.207 7.207C6.914 7.5 6.443 7.5 5.7 7.5L3.8 7.5C3.057 7.5 2.586 7.5 2.293 7.207C2 6.914 2 6.443 2 5.7Z\" fill=\"currentColor\"/></g></g></g>",
      settings: "<g><g><path opacity=\"0.4\" d=\"M2.75 8A5.25 5.25 0 1 1 13.25 8A5.25 5.25 0 1 1 2.75 8ZM12.2 8C12.2 7.493 12.2 7.139 12.42 6.92C12.639 6.7 12.993 6.7 13.5 6.7L13.7 6.7C14.207 6.7 14.561 6.7 14.78 6.92C15 7.139 15 7.493 15 8L15 8C15 8.507 15 8.861 14.78 9.08C14.561 9.3 14.207 9.3 13.7 9.3L13.5 9.3C12.993 9.3 12.639 9.3 12.42 9.08C12.2 8.861 12.2 8.507 12.2 8ZM10.97 10.97C11.329 10.611 11.578 10.361 11.889 10.361C12.2 10.361 12.45 10.611 12.808 10.97L12.95 11.111C13.308 11.47 13.558 11.72 13.558 12.031C13.558 12.341 13.308 12.591 12.95 12.95L12.95 12.95C12.591 13.308 12.341 13.558 12.031 13.558C11.72 13.558 11.47 13.308 11.111 12.95L10.97 12.808C10.611 12.45 10.361 12.2 10.361 11.889C10.361 11.578 10.611 11.329 10.97 10.97ZM8 12.2C8.507 12.2 8.861 12.2 9.08 12.42C9.3 12.639 9.3 12.993 9.3 13.5L9.3 13.7C9.3 14.207 9.3 14.561 9.08 14.78C8.861 15 8.507 15 8 15L8 15C7.493 15 7.139 15 6.92 14.78C6.7 14.561 6.7 14.207 6.7 13.7L6.7 13.5C6.7 12.993 6.7 12.639 6.92 12.42C7.139 12.2 7.493 12.2 8 12.2ZM5.03 10.97C5.389 11.329 5.639 11.578 5.639 11.889C5.639 12.2 5.389 12.45 5.03 12.808L4.889 12.95C4.53 13.308 4.28 13.558 3.969 13.558C3.659 13.558 3.409 13.308 3.05 12.95L3.05 12.95C2.692 12.591 2.442 12.341 2.442 12.031C2.442 11.72 2.692 11.47 3.05 11.111L3.192 10.97C3.55 10.611 3.8 10.361 4.111 10.361C4.422 10.361 4.671 10.611 5.03 10.97ZM3.8 8C3.8 8.507 3.8 8.861 3.58 9.08C3.361 9.3 3.007 9.3 2.5 9.3L2.3 9.3C1.793 9.3 1.439 9.3 1.22 9.08C1 8.861 1 8.507 1 8L1 8C1 7.493 1 7.139 1.22 6.92C1.439 6.7 1.793 6.7 2.3 6.7L2.5 6.7C3.007 6.7 3.361 6.7 3.58 6.92C3.8 7.139 3.8 7.493 3.8 8ZM5.03 5.03C4.671 5.389 4.422 5.639 4.111 5.639C3.8 5.639 3.55 5.389 3.192 5.03L3.05 4.889C2.692 4.53 2.442 4.28 2.442 3.969C2.442 3.659 2.692 3.409 3.05 3.05L3.05 3.05C3.409 2.692 3.659 2.442 3.969 2.442C4.28 2.442 4.53 2.692 4.889 3.05L5.03 3.192C5.389 3.55 5.639 3.8 5.639 4.111C5.639 4.422 5.389 4.671 5.03 5.03ZM8 3.8C7.493 3.8 7.139 3.8 6.92 3.58C6.7 3.361 6.7 3.007 6.7 2.5L6.7 2.3C6.7 1.793 6.7 1.439 6.92 1.22C7.139 1 7.493 1 8 1L8 1C8.507 1 8.861 1 9.08 1.22C9.3 1.439 9.3 1.793 9.3 2.3L9.3 2.5C9.3 3.007 9.3 3.361 9.08 3.58C8.861 3.8 8.507 3.8 8 3.8ZM10.97 5.03C10.611 4.671 10.361 4.422 10.361 4.111C10.361 3.8 10.611 3.55 10.97 3.192L11.111 3.05C11.47 2.692 11.72 2.442 12.031 2.442C12.341 2.442 12.591 2.692 12.95 3.05L12.95 3.05C13.308 3.409 13.558 3.659 13.558 3.969C13.558 4.28 13.308 4.53 12.95 4.889L12.808 5.03C12.45 5.389 12.2 5.639 11.889 5.639C11.578 5.639 11.329 5.389 10.97 5.03Z\" fill=\"currentColor\"/></g><g><path d=\"M5.75 8A2.25 2.25 0 1 1 10.25 8A2.25 2.25 0 1 1 5.75 8Z\" fill=\"currentColor\"/></g></g>"
    };
    function layeredIcon(name, size) {
      return h("svg", { viewBox: "0 0 16 16", width: size, height: size, fill: "none", "aria-hidden": true, focusable: false,
        dangerouslySetInnerHTML: { __html: LAYERED_ICONS[name] } });
    }

    function icon(name, size) {
      return h("svg", { viewBox: "0 0 24 24", width: size, height: size, fill: "none", stroke: "currentColor",
        strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, focusable: false },
        ICON_PATHS[name].map(function (path) { return h("path", { key: path, d: path }); }));
    }

    var COVER_NAMES = { dawn: "coverDawn", tide: "coverTide", orbit: "coverOrbit", grove: "coverGrove", dune: "coverDune", bloom: "coverBloom" };
    var COVER_IDS = Object.keys(COVER_NAMES);
    var COVER_DATA_LIMIT = 72 * 1024;

    function isCustomCover(value) {
      return typeof value === "string" && value.length <= COVER_DATA_LIMIT
        && /^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
    }

    async function prepareCover(file) {
      if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 8 * 1024 * 1024) {
        throw cardError("libraryCoverInvalid");
      }
      var bitmap = await createImageBitmap(file);
      try {
        var canvas = document.createElement("canvas");
        var drawing = canvas.getContext("2d", { alpha: false });
        var ratio = 512 / 452;
        var cropWidth = Math.min(bitmap.width, bitmap.height * ratio);
        var cropHeight = cropWidth / ratio;
        for (var width of [512, 384]) {
          canvas.width = width;
          canvas.height = Math.round(width / ratio);
          drawing.fillStyle = "#f7f4ed";
          drawing.fillRect(0, 0, canvas.width, canvas.height);
          drawing.drawImage(bitmap, (bitmap.width - cropWidth) / 2, (bitmap.height - cropHeight) / 2,
            cropWidth, cropHeight, 0, 0, canvas.width, canvas.height);
          for (var quality of [0.84, 0.62]) {
            var encoded = canvas.toDataURL("image/webp", quality);
            if (!encoded.startsWith("data:image/webp")) encoded = canvas.toDataURL("image/jpeg", quality);
            if (isCustomCover(encoded)) return encoded;
          }
        }
        throw cardError("libraryCoverFailed");
      } finally {
        bitmap.close();
      }
    }

    function coverArt(name, preset) {
      var hash = 0;
      for (var char of name) hash = (Math.imul(31, hash) + char.codePointAt(0)) >>> 0;
      var id = Object.hasOwn(COVER_NAMES, preset) ? preset : COVER_IDS[hash % COVER_IDS.length];
      return h("span", { className: "sm-cover", "data-cover": id, "aria-hidden": true },
        h("span", { className: "sm-cover-sun" }), h("span", { className: "sm-cover-spark" }),
        h("span", { className: "sm-cover-land" }), h("span", { className: "sm-cover-land" }),
        isCustomCover(preset) ? h("img", { className: "sm-cover-image", key: preset, src: preset, alt: "",
          onError: function (event) { event.currentTarget.hidden = true; } }) : null);
    }

    function cardValues(settings, name) {
      var cover = settings.cardCovers?.[name];
      return {
        name: name,
        content: name ? settings.cards?.[name] ?? "" : "",
        cover: name && (Object.hasOwn(COVER_NAMES, cover) || isCustomCover(cover)) ? cover : "",
        memory: !name || !settings.memory?.disabledCards?.includes(name)
      };
    }

    function cardError(key) {
      return Object.assign(new Error(key), { detailKey: key });
    }

    function SoulSection(props) {
      useLocale(props.locale);
      var t = props.t;
      var scope = props.scope;
      var [snapshot, setSnapshot] = react.useState(function () { return scope.getSnapshot(); });
      var ready = snapshot.status === "ready" && snapshot.value !== void 0;
      var [cardDraft, setCardDraft] = react.useState({});
      var [selected, setSelected] = react.useState(null);
      var [editing, setEditing] = react.useState(false);
      var [showSettings, setShowSettings] = react.useState(false);
      var [query, setQuery] = react.useState("");
      var [readingCover, setReadingCover] = react.useState(false);
      var coverInput = react.useRef(null);
      var coverRead = react.useRef(null);
      var editorTitle = react.useRef(null);
      var newButton = react.useRef(null);
      var editorTrigger = react.useRef(null);
      var focusIntent = react.useRef(null);
      var [memDraft, setMemDraft] = react.useState({});
      var [skipDraft, setSkipDraft] = react.useState(null);
      var [templatesDraft, setTemplatesDraft] = react.useState(null);
      var [switcherDraft, setSwitcherDraft] = react.useState(null);
      var [busy, setBusy] = react.useState(false);
      var writePending = react.useRef(false);
      var [notice, setNotice] = react.useState(null);
      var [error, setError] = react.useState(null);

      react.useEffect(function () {
        // No refresh call here: the scope's public seam has no load(). Reads ride
        // the shared describe mirror, which re-reads on every Host
        // `settings/document-updated`; a guarded scope.load() was dead code that
        // only looked like a refresh.
        var alive = true;
        var sync = function () { if (alive) setSnapshot(scope.getSnapshot()); };
        var un = typeof scope.subscribe === "function" ? scope.subscribe(sync) : null;
        // The settings scope is bound once for this plugin and shared across
        // every mount of the section. Unmounting must only unsubscribe — never
        // dispose the scope, or a later remount finds a `disposed` scope whose
        // write queue no-ops, silently dropping saves.
        return function () { alive = false; if (un) un(); };
      }, [scope]);

      react.useEffect(function () {
        return function () { coverRead.current = null; };
      }, []);

      react.useEffect(function () {
        if (focusIntent.current === "editor") editorTitle.current?.focus();
        if (focusIntent.current === "shelf") {
          var trigger = editorTrigger.current;
          (trigger?.isConnected ? trigger : newButton.current)?.focus();
        }
        focusIntent.current = null;
      });

      if (snapshot.status === "unavailable") {
        return h("p", { className: "__sm_unavailable" }, t("unavailable"));
      }
      if (!ready) return h("p", { className: "__sm_status" }, t("loading"));

      var value = snapshot.value;
      var cards = value.cards && typeof value.cards === "object" ? value.cards : {};
      var cardNames = Object.keys(cards).sort();
      var active = typeof value.active === "string" ? value.active : "";
      var wsList = Array.isArray(value.workspaceList) ? value.workspaceList : [];
      var wsMap = value.workspaces && typeof value.workspaces === "object" ? value.workspaces : {};
      var cardKey = selected ?? (Object.hasOwn(cards, active) ? active : cardNames[0] ?? "");
      var cardBase = cardValues(value, cardKey);
      var card = { ...cardBase };
      var touched = Object.keys(cardDraft);
      touched.forEach(function (field) { card[field] = cardDraft[field].value; });
      var dirty = touched.length > 0;
      var locked = busy || readingCover || snapshot.writable === false;
      var search = query.trim().toLocaleLowerCase();
      var visibleCards = cardNames.filter(function (name) { return name.toLocaleLowerCase().includes(search); });

      function setNotice0() { setNotice(null); setError(null); }

      /**
       * One write path for every field of this section.
       *
       * Reports success only when the namespace section confirms the change, so a
       * refused write can no longer masquerade as "saved"; on failure the form is
       * reloaded from whatever the Host actually holds.
       */
      function runWrite(ops, onOk) {
        if (writePending.current) return;
        writePending.current = true;
        setBusy(true); setNotice0();
        props.write(ops).then(function (ok) {
          writePending.current = false;
          setBusy(false);
          setSnapshot(scope.getSnapshot());
          if (!ok) {
            setError({ key: "error", detailKey: "notApplied" });
            setMemDraft(function () { return {}; });
            setSkipDraft(null);
            setSwitcherDraft(null);
            return;
          }
          setNotice({ key: "saved" });
          if (onOk) onOk();
        }).catch(function (e) {
          writePending.current = false;
          setBusy(false); setSnapshot(scope.getSnapshot());
          setSwitcherDraft(null);
          setError(e?.detailKey ? { key: "error", detailKey: e.detailKey } : { key: "error", detail: String(e && e.message || e) });
        });
      }

      function onWsChange(path, v) {
        runWrite(function () {
          var next = { ...scope.getSnapshot().value?.workspaces, [path]: v };
          if (v === "") delete next[path];
          return [{ op: "set", path: ["workspaces"], value: next }];
        });
      }

      function onSaveCard() {
        var name = cardKey || card.name.trim();
        if (!name) { setError({ key: "error", detailKey: "invalidCardName" }); return; }
        if (!card.content.trim() && (!cardKey || cardDraft.content)) { setError({ key: "error", detailKey: "invalidCardContent" }); return; }
        runWrite(function () {
          var latest = scope.getSnapshot().value || {};
          var latestCards = latest.cards || {};
          if (!cardKey && (name === "none" || Object.hasOwn(latestCards, name))) throw cardError("libraryCardExists");
          var latestCard = cardValues(latest, cardKey);
          if (cardKey && (!Object.hasOwn(latestCards, cardKey) || touched.some(function (field) {
            return latestCard[field] !== cardDraft[field].base && latestCard[field] !== cardDraft[field].value;
          }))) throw cardError("libraryCardChanged");

          var ops = [];
          if (!cardKey || cardDraft.content) ops.push({ op: "set", path: ["cards"], value: { ...latestCards, [name]: card.content } });
          if (cardDraft.cover) {
            var covers = { ...latest.cardCovers, [name]: card.cover };
            if (!card.cover) delete covers[name];
            ops.push({ op: "set", path: ["cardCovers"], value: covers });
          }
          if (cardDraft.memory) {
            var disabledCards = (latest.memory?.disabledCards || []).filter(function (item) { return item !== name; });
            if (!card.memory) disabledCards.push(name);
            ops.push({ op: "set", path: ["memory"], value: { ...latest.memory, disabledCards: disabledCards } });
          }
          return ops;
        }, function () {
          setSelected(name);
          setCardDraft({});
          // The save button disables itself once clean; keep keyboard focus inside the editor.
          focusIntent.current = "editor";
        });
      }

      function changeCard(field, next) {
        if (selected === null) setSelected(cardKey);
        setCardDraft(function (prev) {
          var draft = { ...prev };
          var base = prev[field]?.base ?? cardBase[field];
          if (next === cardBase[field]) delete draft[field];
          else draft[field] = { base: base, value: next };
          return draft;
        });
        setNotice0();
      }

      function onCoverFile(event) {
        var file = event.currentTarget.files?.[0];
        event.currentTarget.value = "";
        if (!file || coverRead.current) return;
        if (selected === null) setSelected(cardKey);
        var request = {};
        coverRead.current = request;
        setReadingCover(true);
        setNotice0();
        prepareCover(file).then(function (image) {
          if (coverRead.current === request) changeCard("cover", image);
        }).catch(function (error) {
          if (coverRead.current === request) setError({ key: "error", detailKey: error?.detailKey || "libraryCoverFailed" });
        }).finally(function () {
          if (coverRead.current !== request) return;
          coverRead.current = null;
          setReadingCover(false);
        });
      }

      function onEditCard(name, event) {
        if (name !== cardKey) {
          if (dirty && !window.confirm(t("libraryDiscard"))) return;
          setCardDraft({});
          setNotice0();
        }
        if (event) editorTrigger.current = event.currentTarget;
        if (!editing || name !== cardKey) focusIntent.current = "editor";
        setSelected(name);
        setEditing(true);
      }

      function closeEditor() {
        if (dirty && !window.confirm(t("libraryDiscard"))) return;
        setCardDraft({});
        setNotice0();
        setEditing(false);
        focusIntent.current = "shelf";
      }

      function onDeleteCard(name) {
        if (!window.confirm(t("confirmDelete", { name: name }))) return;
        runWrite(function () {
          var latest = scope.getSnapshot().value || {};
          var next = { ...latest.cards };
          if (next[name] !== cards[name]) throw cardError("libraryCardChanged");
          delete next[name];
          var ops = [{ op: "set", path: ["cards"], value: next }];
          var active = latest.active;
          if (name === active) ops.push({ op: "unset", path: ["active"] });
          if (Object.hasOwn(latest.cardCovers || {}, name)) {
            var covers = { ...latest.cardCovers };
            delete covers[name];
            ops.push({ op: "set", path: ["cardCovers"], value: covers });
          }
          if (latest.memory?.disabledCards?.includes(name)) ops.push({ op: "set", path: ["memory"], value: {
            ...latest.memory, disabledCards: latest.memory.disabledCards.filter(function (item) { return item !== name; })
          } });
          return ops;
        }, function () {
          setCardDraft({});
          setSelected(null);
          setEditing(false);
          focusIntent.current = "shelf";
        });
      }

      function onSetActive(name) {
        runWrite(function () {
          if (!Object.hasOwn(scope.getSnapshot().value?.cards || {}, name)) throw cardError("libraryCardChanged");
          return [{ op: "set", path: ["active"], value: name }];
        });
      }

      function skipValue() { return skipDraft !== null ? skipDraft : Boolean(value.skipSubagents ?? true); }
      function templatesValue() { return templatesDraft !== null ? templatesDraft : Boolean(value.allowTemplates); }
      function memDraftValue(f) {
        var m = memDraft[f.key];
        if (f.type === "checkbox") return m !== void 0 ? m : Boolean(value.memory?.[f.key] ?? MEMORY_DEFAULTS[f.key]);
        return m !== void 0 ? m : String(value.memory?.[f.key] ?? MEMORY_DEFAULTS[f.key]);
      }
      function setMemField(f, v) {
        setMemDraft(function (prev) { var next = Object.assign({}, prev); next[f.key] = v; return next; });
        setNotice0();
      }
      function memNext() {
        var out = {};
        MEMORY_FIELDS.forEach(function (f) {
          var cur = memDraftValue(f);
          if (f.type === "checkbox") out[f.key] = Boolean(cur);
          else if (f.type === "select") {
            if (f.options.some(function (option) { return option[0] === cur; })) out[f.key] = cur;
          }
          else {
            var number = Number(cur);
            if (String(cur).trim() === "" || !Number.isSafeInteger(number) || number < 1 || (f.max && number > f.max)) return;
            out[f.key] = number;
          }
        });
        return Object.keys(out).length === MEMORY_FIELDS.length ? out : null;
      }
      function memBase() {
        var out = {};
        MEMORY_FIELDS.forEach(function (f) {
          var cur = value.memory?.[f.key] ?? MEMORY_DEFAULTS[f.key];
          out[f.key] = f.type === "checkbox" ? Boolean(cur) : f.type === "select" ? String(cur) : Number(cur);
        });
        return out;
      }
      function onSaveMemory() {
        var next = memNext();
        if (!next) { setError({ key: "error", detailKey: "invalidMemoryNumber" }); return; }
        var base = memBase();
        var changes = {};
        Object.keys(next).forEach(function (field) {
          if (next[field] !== base[field]) changes[field] = next[field];
        });
        var nextSkip = skipValue();
        var baseSkip = Boolean(value.skipSubagents ?? true);
        var nextTemplates = templatesValue();
        var baseTemplates = Boolean(value.allowTemplates);
        var ops = function () {
          var updates = [];
          var latest = scope.getSnapshot().value || {};
          if (Object.keys(changes).length) updates.push({ op: "set", path: ["memory"], value: { ...latest.memory, ...changes } });
          if (nextSkip !== baseSkip) updates.push({ op: "set", path: ["skipSubagents"], value: nextSkip });
          if (nextTemplates !== baseTemplates) updates.push({ op: "set", path: ["allowTemplates"], value: nextTemplates });
          return updates;
        };
        runWrite(ops, function () { setMemDraft(function () { return {}; }); setSkipDraft(null); setTemplatesDraft(null); });
      }

      function renderShelf() {
        return h("section", { className: "sm-library-shelf", "aria-label": t("libraryCards") },
          h("div", { className: "sm-library-tools" },
            h("p", { className: "sm-subtle", "aria-live": "polite" }, t("libraryCount", { count: visibleCards.length })),
            cardNames.length > 0 ? h("label", { className: "sm-library-search" }, icon("search", 16),
              h("input", { type: "search", value: query, "aria-label": t("librarySearch"), placeholder: t("librarySearch"),
                onChange: function (e) { setQuery(e.target.value); } })) : null,
            h("button", { type: "button", className: "sm-button is-primary", ref: newButton, disabled: locked,
              onClick: function (event) { onEditCard("", event); } }, icon("plus", 16), t("libraryNew"))
          ),
          visibleCards.length ? h("ul", { className: "sm-gallery" }, visibleCards.map(function (name) {
            var preview = cards[name].split(/\r?\n/).find(function (line) { return line.trim(); });
            return h("li", { key: name },
              h("button", { type: "button", className: "sm-card", "aria-pressed": name === cardKey, disabled: busy || readingCover,
                "aria-label": name === active ? name + " · " + t("libraryDefault") : name,
                onClick: function (event) { onEditCard(name, event); } },
                coverArt(name, value.cardCovers?.[name]),
                h("span", { className: "sm-card-copy" },
                  h("span", { className: "sm-card-name" }, name),
                  name === active ? h("span", { className: "sm-card-default" }, icon("check", 12), t("libraryDefault")) : null,
                  preview ? h("span", { className: "sm-card-preview" }, preview.trim().replace(/^#{1,6}\s+/, "")) : null)));
          })) : h("div", { className: "sm-library-empty" }, icon("book", 25),
            t(cardNames.length ? "libraryNoMatches" : "libraryNoCards"))
        );
      }

      function renderEditor() {
        if (!editing && !cardKey) return h("div", { className: "sm-library-editor sm-subtle" }, t("libraryChoose"));
        var exists = Object.hasOwn(cards, cardKey);
        return h("form", { key: cardKey || "\u0000new", className: "sm-library-editor", "aria-label": exists ? cardKey : t("libraryNew"), onKeyDown: function (event) {
          if (event.key === "Escape" && !event.defaultPrevented && !busy && !readingCover) { event.preventDefault(); closeEditor(); }
        }, onSubmit: function (event) {
          event.preventDefault();
          if (!locked && dirty) onSaveCard();
        } },
          h("button", { type: "button", className: "sm-button sm-editor-close", onClick: closeEditor, disabled: busy || readingCover }, icon("back", 15), t("libraryClose")),
          h("div", { className: "sm-editor-head" }, coverArt(card.name, card.cover),
            h("div", null, exists ? h("p", { className: "sm-subtle" }, t("libraryEdit")) : null,
              h("h2", { ref: editorTitle, tabIndex: -1 }, exists ? cardKey : t("libraryNew")),
              exists && cardKey === active ? h("span", { className: "sm-card-default" }, icon("check", 12), t("libraryDefault")) : null)),
          h("div", { className: "sm-editor-section" },
          !cardKey ? h("label", { className: "sm-editor-field" }, t("cardName"),
            h("input", { type: "text", value: card.name, disabled: locked, placeholder: t("cardNamePlaceholder"),
              onChange: function (event) { changeCard("name", event.target.value); } })) : null,
          h("label", { className: "sm-editor-field" }, t("cardContent"),
            h("textarea", { value: card.content, disabled: locked, spellCheck: false,
              onChange: function (event) { changeCard("content", event.target.value); } }),
            h("span", { className: "sm-subtle" }, t("cardContentHint")))),
          h("fieldset", { className: "sm-editor-covers", disabled: locked },
            h("legend", null, t("libraryCover")),
            h("div", { className: "sm-editor-swatches" }, [""].concat(COVER_IDS).map(function (id) {
              var label = t(COVER_NAMES[id] || "libraryCoverAuto");
              return h("button", { key: id, type: "button", className: "sm-editor-swatch", "aria-label": label,
                title: label, "aria-pressed": id === card.cover, onClick: function () { changeCard("cover", id); } },
                id ? coverArt("", id) : icon("book", 17));
            })),
            h("p", { className: "sm-subtle" }, t(isCustomCover(card.cover) ? "libraryCoverCustom" : COVER_NAMES[card.cover] || "libraryCoverAuto")),
            h("div", { className: "sm-editor-upload" },
              h("button", { type: "button", className: "sm-button", onClick: function () { coverInput.current?.click(); } },
                icon("plus", 14), t("libraryCoverUpload")),
              h("input", { ref: coverInput, type: "file", accept: "image/png,image/jpeg,image/webp", hidden: true, onChange: onCoverFile }),
              h("p", { className: "sm-subtle" }, t("libraryCoverUploadHint")))),
          h("div", { className: "sm-editor-section" },
          h("label", { className: "sm-editor-memory" }, h("input", { type: "checkbox", checked: card.memory, disabled: locked,
            onChange: function (event) { changeCard("memory", event.target.checked); } }), t("cardMemoryLabel")),
          h("p", { className: "sm-subtle" }, t("cardMemoryHint"))),
          h("div", { className: "sm-editor-actions", role: "group", "aria-label": t("libraryEdit") },
            h("button", { type: "submit", className: "sm-button is-primary", disabled: locked || !dirty }, t("saveCard")),
            saveState(),
            h("button", { type: "button", className: "sm-button", disabled: !dirty || busy || readingCover, onClick: function () { setCardDraft({}); setNotice0(); } }, t("libraryReset")),
            exists && cardKey !== active ? h("button", { type: "button", className: "sm-button", disabled: locked || dirty, onClick: function () { onSetActive(cardKey); } }, t("setDefault")) : null,
            exists ? h("button", { type: "button", className: "sm-button is-danger", disabled: locked || dirty, onClick: function () { onDeleteCard(cardKey); } }, t("deleteCard")) : null),
        );
      }

      // Save result shown next to the save button; one fixed-size slot so nothing shifts.
      function saveState() {
        var conflict = error && /^libraryCard(Changed|Exists)$/.test(error.detailKey || "");
        var state = busy ? "saving" : conflict ? "conflict" : error ? "failed" : notice?.key === "saved" ? "saved" : dirty ? "dirty" : "idle";
        var text = { saving: t("saving"), conflict: t("librarySaveConflict"), failed: t("librarySaveFailed"), saved: t("saved"), dirty: t("libraryDirty"), idle: "" }[state];
        var mark = state === "saved" ? icon("check", 14) : state === "failed" || state === "conflict" ? icon("alert", 14) : state === "saving" ? h("span", { className: "sm-save-spin" }) : null;
        return h("span", { className: "sm-save-state", "data-state": state, title: text || undefined }, mark, h("span", null, text));
      }

      function renderSettings() {
        return h("fieldset", { className: "__sm_root dsh-flat sm-library-settings", hidden: !showSettings, disabled: locked },
          h("p", { className: "__sm_hint" }, t("intro")),

          h("div", { className: "__sm_group" },
            h("label", { className: "__sm_field" },
              h("span", { className: "__sm_row" },
                h("input", { className: "__sm_check", type: "checkbox", checked: switcherDraft !== null ? switcherDraft : value.showPersonaSwitcher !== false, disabled: busy, onChange: function (e) {
                  if (writePending.current) return;
                  var checked = e.target.checked;
                  setSwitcherDraft(checked);
                  runWrite([{ op: "set", path: ["showPersonaSwitcher"], value: checked }], function () { setSwitcherDraft(null); });
                } }),
                h("span", { className: "__sm_label" }, t("showPersonaSwitcher"))
              ),
              h("span", { className: "__sm_hint" }, t("showPersonaSwitcherHint"))
            ),
            h("label", { className: "__sm_field" },
              h("span", { className: "__sm_label" }, t("libraryDefault")),
              h("span", { className: "__sm_hint" }, t("activeHint")),
              h("select", { className: "__sm_input", value: active || "", disabled: busy, onChange: function (e) { var v = e.target.value; if (!v) runWrite([{ op: "unset", path: ["active"] }]); else onSetActive(v); } },
                h("option", { value: "" }, t("noneOption")),
                cardNames.map(function (n) { return h("option", { key: n, value: n }, n); })
              )
            )
          ),

          // ── per-workspace persona mapping ────────────────────────────────
          h("div", { className: "__sm_group" },
            h("p", { className: "__sm_label", style: { margin: 0 } }, t("wsTitle")),
            h("p", { className: "__sm_hint", style: { margin: "0 0 2px" } }, t("wsHint")),
            wsList.length === 0
              ? h("p", { className: "__sm_hint" }, t("wsEmpty"))
              : h("div", { className: "__sm_cardList" },
                  wsList.map(function (ws) {
                    var current = wsMap[ws.path] || "";
                    if (current && current !== "none" && !(current in cards)) current = "";
                    return h("label", { key: ws.path, className: "__sm_field" },
                      h("span", { className: "__sm_label", title: ws.path }, (ws.title || ws.path)),
                      h("select", { className: "__sm_input", value: current, disabled: busy, onChange: function (e) { onWsChange(ws.path, e.target.value); } },
                        h("option", { value: "" }, t("wsFollow")),
                        h("option", { value: "none" }, t("noneOption")),
                        cardNames.map(function (n) { return h("option", { key: n, value: n }, n); })
                      )
                    );
                  })
                )
          ),

          // ── memory (plugin-managed) ──────────────────────────────────────
          h("div", { className: "__sm_group" },
            h("p", { className: "__sm_label", style: { margin: 0 } }, t("memoryTitle")),
            h("p", { className: "__sm_hint", style: { margin: "0 0 2px" } }, t("memoryIntro")),
            h("label", { className: "__sm_field" },
              h("span", { className: "__sm_row" },
                h("input", { className: "__sm_check", type: "checkbox", checked: skipValue(), onChange: function (e) { setSkipDraft(e.target.checked); setNotice0(); } }),
                h("span", { className: "__sm_label" }, t("fieldSkipSubagents"))
              ),
              h("span", { className: "__sm_hint" }, t("skipSubagentsHint"))
            ),
            h("label", { className: "__sm_field" },
              h("span", { className: "__sm_row" },
                h("input", { className: "__sm_check", type: "checkbox", checked: templatesValue(), onChange: function (e) { setTemplatesDraft(e.target.checked); setNotice0(); } }),
                h("span", { className: "__sm_label" }, t("fieldAllowTemplates"))
              ),
              h("span", { className: "__sm_hint" }, t("allowTemplatesHint"))
            ),
            MEMORY_FIELDS.map(function (f) {
              if (f.type === "select") {
                return h("label", { key: f.key, className: "__sm_field" },
                  h("span", { className: "__sm_label" }, t(f.label)),
                  h("select", { className: "__sm_input", value: memDraftValue(f), onChange: function (e) { setMemField(f, e.target.value); } },
                    f.options.map(function (option) { return h("option", { key: option[0], value: option[0] }, t(option[1])); })),
                  f.hint ? h("span", { className: "__sm_hint" }, t(f.hint)) : null
                );
              }
              if (f.type === "checkbox") {
                return h("label", { key: f.key, className: "__sm_field" },
                  h("span", { className: "__sm_row" },
                    h("input", { className: "__sm_check", type: "checkbox", checked: Boolean(memDraftValue(f)), onChange: function (e) { setMemField(f, e.target.checked); } }),
                    h("span", { className: "__sm_label" }, t(f.label))
                  ),
                  f.hint ? h("span", { className: "__sm_hint" }, t(f.hint)) : null
                );
              }
              return h("label", { key: f.key, className: "__sm_field" },
                h("span", { className: "__sm_label" }, t(f.label)),
                h("input", { className: "__sm_input", type: "number", min: 1, max: f.max, step: 1, value: memDraftValue(f), onChange: function (e) { setMemField(f, e.target.value); } }),
                f.hint ? h("span", { className: "__sm_hint" }, t(f.hint)) : null
              );
            }),
            h("div", { className: "__sm_actions" },
              h("button", { type: "button", className: "__sm_btn __sm_btnPrimary", onClick: onSaveMemory, disabled: busy }, t("save"))
            )
          )
        );
      }

      return h("section", { className: "sm-library " + (props.panel ? "is-panel" : "is-embedded"), "aria-label": t("libraryTitle") },
        h("div", { className: "sm-library-inner" },
          h("header", { className: "sm-library-head" },
            h("span", { className: "sm-library-mark" }, icon("book", 24)),
            h("div", null, h(props.panel ? "h1" : "h2", null, t("libraryTitle")), h("p", null, t("libraryDescription")))),
          h("nav", { className: "sm-library-nav", "aria-label": t("libraryTitle"), "data-view": showSettings ? "settings" : "cards" },
            h("span", { className: "sm-library-nav-pill", "aria-hidden": true }),
            h("button", { type: "button", "aria-pressed": !showSettings, onClick: function () { setShowSettings(false); setNotice0(); } }, layeredIcon("cards", 16), t("libraryCards")),
            h("button", { type: "button", "aria-pressed": showSettings, onClick: function () { setShowSettings(true); setNotice0(); } }, layeredIcon("settings", 16), t("librarySettings"))),
          h("div", { className: "sm-library-body" + (editing ? " is-editing" : ""), hidden: showSettings }, renderShelf(), renderEditor()),
          renderSettings(),
          h("div", { className: "sm-feedback" },
            h("span", { role: "status" }, busy ? t("saving") : readingCover ? t("libraryCoverProcessing") : messageText(t, notice)),
            error ? h("span", { role: "alert" }, messageText(t, error)) : null)
        ));
    }

    // ── per-session persona switcher ───────────────────────────────────────
    function PersonaSwitcher(props) {
      useLocale(props.locale);
      var t = props.t;
      var scope = props.scope;
      var sessionId = props.sessionId;
      var [snapshot, setSnapshot] = react.useState(function () { return scope.getSnapshot(); });
      var [busy, setBusy] = react.useState(false);
      var [error, setError] = react.useState(null);
      var [draft, setDraft] = react.useState(null);
      var writePending = react.useRef(false);
      react.useEffect(function () {
        // No refresh call here: the scope's public seam has no load(). Reads ride
        // the shared describe mirror, which re-reads on every Host
        // `settings/document-updated`; a guarded scope.load() was dead code that
        // only looked like a refresh.
        var alive = true;
        var sync = function () { if (alive) setSnapshot(scope.getSnapshot()); };
        var un = typeof scope.subscribe === "function" ? scope.subscribe(sync) : null;
        // The settings scope is bound once for this plugin and shared across
        // every mount of the section. Unmounting must only unsubscribe — never
        // dispose the scope, or a later remount finds a `disposed` scope whose
        // write queue no-ops, silently dropping saves.
        return function () { alive = false; if (un) un(); };
      }, [scope]);
      var ready = snapshot.status === "ready" && snapshot.value !== void 0;
      if (!ready || !sessionId || snapshot.value.showPersonaSwitcher === false) return null;
      var value = snapshot.value;
      var cards = value.cards && typeof value.cards === "object" ? value.cards : {};
      var sessions = value.sessions && typeof value.sessions === "object" ? value.sessions : {};
      var choice = sessions[sessionId] || "";
      if (choice && choice !== "none" && !(choice in cards)) choice = "";
      var cardNames = Object.keys(cards).sort();
      function onChange(e) {
        if (writePending.current) return;
        writePending.current = true;
        setBusy(true);
        setError(null);
        var v = e.target.value;
        setDraft(v);
        var release = props.hero ? props.holdComposer(sessionId, t("savingPersona")) : function () {};
        props.write(function () {
          var current = scope.getSnapshot();
          if (!current || current.status !== "ready" || !current.value) throw new Error(t("unavailable"));
          var next = Object.assign({}, current.value.sessions || {});
          if (v === "") delete next[sessionId];
          else next[sessionId] = v;
          return [{ op: "set", path: ["sessions"], value: next }];
        }).then(function (ok) {
          writePending.current = false;
          setBusy(false);
          setDraft(null);
          setSnapshot(scope.getSnapshot());
          if (!ok) setError({ key: "error", detailKey: "notApplied" });
        }).catch(function (e) {
          writePending.current = false;
          setBusy(false);
          setDraft(null);
          setSnapshot(scope.getSnapshot());
          setError({ key: "error", detail: String(e && e.message || e) });
        }).finally(release);
      }
      return h("label", { className: props.hero ? "__sm_switch __sm_switchHero" : "__sm_switch", title: t(props.hero ? "heroSwitchTitle" : "switchTitle") },
        h("span", { className: "__sm_switchLabel" }, t("switchLabel")),
        h("select", { className: "__sm_switchSelect", value: draft !== null ? draft : choice, disabled: busy, onChange: onChange },
          h("option", { value: "" }, t("autoOption")),
          h("option", { value: "none" }, t("noneOption")),
          cardNames.map(function (n) {
            return h("option", { key: n, value: n }, n);
          })
        ),
        error ? h("span", { className: "__sm_error", role: "alert" }, messageText(t, error)) : null
      );
    }

    // ── plugin ────────────────────────────────────────────────────────────

    // Follow the host language without remounting the form or losing drafts.
    function useLocale(locale) {
      var refresh = react.useState(0)[1];
      react.useEffect(function () {
        if (!locale || typeof locale.subscribe !== "function") return;
        return locale.subscribe(function () { refresh(function (revision) { return revision + 1; }); });
      }, [locale]);
    }
    // Keep translation keys in state so feedback follows later language changes.
    function messageText(t, message) {
      if (!message) return "";
      return t(message.key) + (message.detailKey ? ": " + t(message.detailKey) : message.detail ? ": " + message.detail : "");
    }

    function apply(ctx) {
      var t = ctx.locale.bind(NS);
      ctx.effect(function () { return ctx.locale.register(NS, { zh: zh, en: en }); }, "dsh-soul-md: dictionaries");
      // ONE scope for the namespace, shared by the section and both switchers.
      // Two binds would each keep their own revision
      // bookkeeping (`pendingRevision`, write queue) over one Host document, so a
      // write from the header and one from this section could each fence against
      // a revision the other had already superseded — the Host refuses the stale
      // write and the scope still settles it as success.
      var scope = ctx.configForms.get("soul-md");
      var write = createSettingsWriter(scope);
      var heldComposers = new Set();
      function hold(sessionId, reason) {
        var conversation = typeof ctx.get === "function" ? ctx.get("conversation") : void 0;
        var release = holdComposer(conversation && conversation.blocks, sessionId, reason);
        function done() { heldComposers.delete(done); release(); }
        heldComposers.add(done);
        return done;
      }
      ctx.effect(function () {
        return function () { Array.from(heldComposers).forEach(function (release) { release(); }); };
      }, "dsh-soul-md: release composer blocks");
      ctx.slots.inject("plugins.bundle.config", function () {
        return ctx.slots.register({
          name: "plugins.bundle.config",
          key: "dsh-soul-md",
          locale: NS
        }, function (props) {
          return h(SoulSection, Object.assign({}, props, { scope: scope, write: write, t: t, locale: ctx.locale }));
        });
      });
      ctx.slots.inject("main", function () {
        ctx.slots.register({ name: "main", key: PANEL_ID, locale: NS }, function () {
          return h(SoulSection, { panel: true, scope: scope, write: write, t: t, locale: ctx.locale });
        });
        return ctx.slots.inject("sidebar.panellist", function () {
          return ctx.slots.register({ name: "sidebar.panellist", id: PANEL_ID, order: 35,
            label: function () { return t("libraryTitle"); }, locale: NS }, function (props) {
            return icon("book", props.size || 18);
          });
        });
      });
      ctx.slots.inject("conversation.session.header.actions", function () {
        return ctx.slots.register({
          name: "conversation.session.header.actions",
          id: "soul-md-persona",
          order: 40
        }, function (props) {
          return h(PersonaSwitcher, Object.assign({}, props, { key: props.sessionId, scope: scope, write: write, t: t, locale: ctx.locale }));
        });
      });
      ctx.slots.inject("conversation.hero.options", function () {
        return ctx.slots.register({
          name: "conversation.hero.options",
          id: "soul-md-persona-hero",
          order: 40
        }, function (props) {
          return h(PersonaSwitcher, Object.assign({}, props, { key: props.sessionId, scope: scope, write: write, t: t, locale: ctx.locale, hero: true, holdComposer: hold }));
        });
      });
    }

    exports.apply = apply;
    exports.inject = inject;
    return module.exports;
  }
});

