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
    var CSS =
      ".__sm_status{font-size:12px;color:var(--dsw-alias-label-tertiary)}" +
      ".__sm_error{font-size:12px;color:var(--dsw-alias-state-error-primary)}" +
      ".__sm_unavailable{font-size:13px;color:var(--dsw-alias-label-tertiary)}" +
      ".__sm_switch{display:inline-flex;align-items:center;gap:6px;font-size:12px;margin-right:8px}" +
      ".__sm_switchLabel{color:var(--dsw-alias-label-tertiary);white-space:nowrap}" +
      ".__sm_switchSelect{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);border-radius:8px;padding:3px 6px;font:inherit;font-size:12px;max-width:180px}" +
      ".__sm_switchHero{margin-right:0;min-width:0}.__sm_switchHero .__sm_switchSelect{max-width:140px;min-width:0}";
    CSS += `
.sm-library{
  --sm-paper:#fcfcfd;--sm-surface:#fff;--sm-ink:#17171b;--sm-muted:#686871;--sm-line:#e5e5e9;
  --sm-fill:#f0f0f3;--sm-focus:#435ac3;--sm-primary:#17171b;--sm-on-primary:#fcfcfd;--sm-danger:#a92e48;--sm-success:#276544;
  --sm-hover:color-mix(in srgb,var(--sm-fill) 94%,var(--sm-ink));
  --sm-main-gutter:clamp(18px,5.5cqi,84px);--sm-rail-gutter:clamp(22px,2.6cqi,38px);
  display:block;container:sm-library/inline-size;background:var(--sm-paper);color:var(--sm-ink);
  font:400 15px/1.55 system-ui,sans-serif;min-width:0;min-height:0;color-scheme:light
}
body[data-ds-dark-theme] .sm-library:not([data-theme=light]),.sm-library[data-theme=dark]{--sm-paper:#18181c;--sm-surface:#202025;--sm-ink:#f1f1f4;--sm-muted:#aaaab4;--sm-line:#343439;--sm-fill:#26262c;--sm-focus:#a6b6ff;--sm-primary:#f1f1f4;--sm-on-primary:#18181c;--sm-danger:#ffa0ac;--sm-success:#8cdbac;color-scheme:dark}
.sm-library.is-panel{height:100%;overflow:auto;overscroll-behavior:contain;padding-block-start:var(--dsh-frame-top-clearance,0px)}
.sm-library,.sm-library *{box-sizing:border-box}
.sm-library [hidden]{display:none!important}
.sm-library :is(button,input,select,textarea){font:inherit}
.sm-library :is(button,input,select,textarea):focus-visible,.sm-library [tabindex]:focus-visible{outline:2px solid var(--sm-focus);outline-offset:3px}
.sm-library button{cursor:pointer}
.sm-library :is(button,input,select,textarea):disabled{cursor:default;opacity:.55}
.sm-library :is(p,h1,h2,h3,ul){margin:0}
.sm-library-inner{position:relative;display:grid;grid-template-columns:minmax(0,1fr);align-content:start;min-height:100%;max-width:1530px;margin-inline:auto}
.sm-library-body,.sm-library-settings{display:contents}
.sm-main-column{width:100%;max-width:825px;margin-inline:auto;padding-inline:var(--sm-main-gutter);min-width:0}
.sm-library-head{padding-block:clamp(22px,4.1cqi,54px) 26px}
.sm-page-tools{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-block-end:24px}
.sm-page-title{font-size:clamp(33px,5.2cqi,59px);font-weight:800;letter-spacing:-.045em;line-height:1.08;overflow-wrap:anywhere;text-wrap:pretty}
.sm-page-title:lang(zh){letter-spacing:0}
.sm-library-head .sm-subtle{margin-top:12px}
.sm-subtle{color:var(--sm-muted);font-size:13px;line-height:1.55;overflow-wrap:anywhere}
.sm-library-nav{position:relative;display:inline-grid;grid-template-columns:repeat(2,minmax(0,1fr));max-width:100%;padding:3px;border-radius:999px;background:var(--sm-fill);isolation:isolate}
.sm-library-nav button{position:relative;z-index:1;border:0;background:none;color:var(--sm-muted);padding:6px clamp(10px,2cqi,19px);border-radius:999px;font-size:13px;font-weight:650;min-height:34px;overflow-wrap:anywhere}
.sm-library-nav button[aria-pressed=true]{color:var(--sm-ink)}
.sm-library-nav-pill{position:absolute;z-index:0;inset:3px auto 3px 3px;width:calc(50% - 3px);border-radius:999px;background:var(--sm-surface);transition:transform .18s cubic-bezier(.2,.8,.2,1)}
.sm-library-nav[data-view=settings] .sm-library-nav-pill{transform:translateX(100%)}
.sm-button{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:39px;padding:7px 16px;border:0;border-radius:999px;background:var(--sm-fill);color:var(--sm-ink);font-size:13px!important;font-weight:650!important;text-align:center}
.sm-button svg,.sm-library-search svg{flex:none}
.sm-button:hover:not(:disabled){background:var(--sm-hover)}
.sm-button.is-primary{background:var(--sm-primary);color:var(--sm-on-primary)}
.sm-button.is-primary:hover:not(:disabled){background:color-mix(in srgb,var(--sm-primary) 92%,var(--sm-paper))}
.sm-button.is-danger{color:var(--sm-danger)}
.sm-button.is-text{background:transparent}
.sm-library-shelf{padding-block-end:42px;animation:sm-enter .18s ease-out}
.sm-library-tools{display:flex;flex-wrap:wrap;align-items:center;gap:12px 18px;margin-block-end:24px}
.sm-library-tools .sm-subtle{font-variant-numeric:tabular-nums}
.sm-library-search{display:flex;align-items:center;gap:8px;color:var(--sm-muted);background:var(--sm-fill);border-radius:999px;padding-inline:13px;min-width:0;flex:1 1 170px;max-width:320px}
.sm-library-search input{border:0;background:none;color:var(--sm-ink);outline:none!important;min-width:0;width:100%;min-height:40px;font-size:14px}
.sm-library-search:focus-within{outline:2px solid var(--sm-focus);outline-offset:2px}
.sm-library-search input::placeholder{color:var(--sm-muted)}
.sm-gallery{list-style:none;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:21px clamp(13px,2.4cqi,27px)}
.sm-gallery li{min-width:0}
.sm-card{display:flex;flex-direction:column;align-items:stretch;text-align:start;width:100%;height:100%;padding:0 0 15px;border:0;border-bottom:1px solid var(--sm-line);background:none;color:var(--sm-ink)}
.sm-library .sm-card:focus-visible{outline:3px solid var(--sm-focus);outline-offset:4px;border-radius:8px}
.sm-card-plate{display:block;overflow:hidden;border-radius:9px}
.sm-card .sm-cover{aspect-ratio:1.36;transition:transform .18s ease-out}
@media (hover:hover){
  .sm-card:hover:not(:disabled){border-bottom-color:var(--sm-muted)}
  .sm-card:hover:not(:disabled) .sm-cover{transform:scale(1.025)}
}
.sm-card-copy{display:grid;gap:4px;padding-block-start:10px;min-width:0}
.sm-card-name{font-size:16px;font-weight:750;line-height:1.3;overflow-wrap:anywhere}
.sm-card-name,.sm-card-preview{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.sm-card-preview{color:var(--sm-muted);font-size:13px;line-height:1.45;overflow-wrap:anywhere}
.sm-card-default{display:flex;align-items:center;gap:5px;color:var(--sm-muted);font-size:12px;font-weight:650}
.sm-card-default svg{flex:none}
.sm-library-empty{display:grid;justify-items:start;gap:12px;min-height:170px;align-content:center;border-block:1px solid var(--sm-line);color:var(--sm-muted);padding-block:20px}
.sm-library-empty p{color:var(--sm-ink);font-weight:600;overflow-wrap:anywhere}
.sm-library-rail{display:none}
.sm-library-rail h2,.sm-settings-rail h2,.sm-editor-rail h2{font-size:21px;line-height:1.25;font-weight:750;overflow-wrap:anywhere}
.sm-rail-role{display:grid;grid-template-columns:54px minmax(0,1fr) auto;align-items:center;gap:12px;width:100%;border:0;border-bottom:1px solid var(--sm-line);background:none;color:var(--sm-ink);text-align:start;margin-block:5px 12px;padding:14px 0;font-weight:700!important;overflow-wrap:anywhere}
.sm-rail-role:hover{border-bottom-color:var(--sm-muted)}
.sm-rail-role .sm-cover{border-radius:7px;aspect-ratio:1}
.sm-rail-role > span:nth-child(2){display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
.sm-rail-none{margin-block:12px!important}

.sm-cover{--sky:#965075;--base:#3d2345;--sun:#ffd1a0;--hill:#502752;--ridge:#7d3f5c;--peak:56%;--sun-x:65%;--sun-y:29%;position:relative;display:block;isolation:isolate;overflow:hidden;width:100%;aspect-ratio:1.13;
  background:radial-gradient(ellipse at var(--sun-x) var(--sun-y),var(--sky),transparent 66%),linear-gradient(157deg,var(--base),var(--sky) 65%,var(--base));color:#fff4eb}
.sm-cover[data-cover=tide]{--sky:#328fa2;--base:#123048;--sun:#ddf5e5;--hill:#173a4f;--ridge:#26778a;--peak:30%;--sun-x:62%;--sun-y:43%}
.sm-cover[data-cover=orbit]{--sky:#6457ab;--base:#1d2046;--sun:#f8e8d1;--hill:#242449;--ridge:#454386;--peak:68%;--sun-x:35%;--sun-y:36%}
.sm-cover[data-cover=grove]{--sky:#698f68;--base:#1b3d37;--sun:#f0dc94;--hill:#234838;--ridge:#3d7359;--peak:46%;--sun-x:64%;--sun-y:30%}
.sm-cover[data-cover=dune]{--sky:#c57954;--base:#5a383c;--sun:#ffe6b1;--hill:#75413e;--ridge:#ab604f;--peak:63%;--sun-x:34%;--sun-y:27%}
.sm-cover[data-cover=bloom]{--sky:#ae5e7d;--base:#743e51;--sun:#ffe3e5;--hill:#693349;--ridge:#91556e;--peak:34%;--sun-x:58%;--sun-y:37%}
.sm-cover::before{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;background:repeating-linear-gradient(0deg,transparent 0 3px,#fff1 4px,transparent 5px);opacity:.6}
.sm-cover-image{position:absolute;inset:0;z-index:3;width:100%;height:100%;object-fit:contain;background:var(--sm-paper,#f7f4ed)}
/* Card layout: the gallery and the editor preview share one frame shape. */
.sm-library[data-card-layout=portrait] .sm-card .sm-cover,
.sm-library[data-card-layout=portrait] .sm-editor-rail > .sm-cover{aspect-ratio:3/4}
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

.sm-library-editor{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr);min-width:0;animation:sm-enter .2s ease-out}
.sm-library-head:has(+ .sm-library-body .sm-library-editor) .sm-page-tools{margin-block-end:0}
.sm-editor-main,.sm-editor-rail{display:grid;align-content:start;gap:23px;padding-block-end:26px}
.sm-editor-identity{display:grid;gap:10px}
.sm-editor-close{justify-self:start;margin-bottom:4px}
.sm-editor-section{display:grid;gap:9px;min-width:0;border-top:1px solid var(--sm-line);padding-top:18px}
.sm-editor-field{display:grid;gap:8px;min-width:0;font-weight:700}
.sm-editor-field .sm-subtle{font-weight:400}
.sm-editor-field :is(input,textarea),.sm-theme-json,.sm-setting-control,.sm-settings-picker select{width:100%;min-width:0;min-height:41px;padding:9px 12px;background:var(--sm-surface);color:var(--sm-ink);border:1px solid var(--sm-line);border-radius:8px;font-size:14px;font-weight:400}
.sm-editor-field textarea{min-height:clamp(168px,24cqi,290px);resize:vertical;font-family:ui-monospace,"Cascadia Mono",Consolas,monospace;font-size:13px;line-height:1.65}
.sm-editor-rail{width:100%;min-width:0;max-width:825px;margin-inline:auto;padding-inline:var(--sm-main-gutter);gap:13px}
.sm-editor-rail > .sm-cover{max-width:260px;border-radius:9px;aspect-ratio:1.36}
.sm-editor-covers{margin:0;padding:0;border:0;min-inline-size:0}
.sm-editor-swatches{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));max-width:260px;gap:6px;margin-block-end:8px}
.sm-editor-swatch{width:100%;aspect-ratio:1;display:grid;place-items:center;padding:0;border:0;border-radius:5px;overflow:hidden;background:var(--sm-fill);color:var(--sm-ink)}
.sm-editor-swatch .sm-cover{aspect-ratio:1}
.sm-editor-swatch[aria-pressed=true]{outline:2px solid var(--sm-ink);outline-offset:1px}
.sm-editor-swatch[aria-pressed=true]:focus-visible{outline-color:var(--sm-focus);outline-offset:4px}
.sm-editor-upload{display:grid;justify-items:start;gap:7px;margin-block-start:12px}
.sm-editor-memory{display:flex;justify-content:space-between;align-items:center;gap:14px;font-weight:700}
.sm-check{appearance:none;flex:none;width:37px;height:22px;margin:0;border:1px solid var(--sm-line);border-radius:999px;background:var(--sm-fill);position:relative;cursor:pointer;transition:background-color .15s}
.sm-check::before{content:"";position:absolute;top:3px;left:3px;width:14px;height:14px;border-radius:50%;background:var(--sm-muted);transition:transform .15s}
.sm-check:checked{background:var(--sm-ink);border-color:var(--sm-ink)}
.sm-check:checked::before{transform:translateX(15px);background:var(--sm-paper)}
.sm-editor-secondary{display:flex;flex-wrap:wrap;gap:7px;padding-block-start:13px;border-top:1px solid var(--sm-line)}
.sm-editor-actions{position:sticky;bottom:0;z-index:2;align-self:end;min-width:0;background:var(--sm-paper);padding-block:12px;display:grid;gap:5px}
.sm-actions-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.sm-actions-row .is-primary{min-width:132px}
.sm-save-state{min-height:20px;display:flex;align-items:center;gap:6px;color:var(--sm-muted);font-size:12px;overflow-wrap:anywhere}
.sm-save-state[data-state=saved]{color:var(--sm-success)}
.sm-save-state:is([data-state=failed],[data-state=conflict]),.sm-feedback [role=alert]{color:var(--sm-danger)}
.sm-save-state svg{flex:none}
.sm-save-spin{width:12px;height:12px;border:2px solid var(--sm-line);border-top-color:currentColor;border-radius:50%;animation:sm-spin .65s linear infinite}
.sm-feedback{font-size:13px;display:grid;gap:4px;color:var(--sm-muted);overflow-wrap:anywhere}
.sm-feedback span:empty{display:none}
.sm-editor-actions .sm-feedback [role=status]{display:none}
.sm-editor-actions{border-top:1px solid var(--sm-line)}

.sm-settings-fields{border:0;margin-block:0;min-inline-size:0;padding-block:3px 36px}
.sm-settings-content{margin-block-end:20px}
.sm-setting-group + .sm-setting-group{margin-top:34px}
.sm-setting-group h2{font-size:22px;font-weight:750;line-height:1.25;margin-block-end:12px;overflow-wrap:anywhere}
.sm-setting-group > .sm-subtle{margin-block-end:13px}
.sm-setting-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:9px 22px;min-width:0;padding:16px 0;border-bottom:1px solid var(--sm-line)}
.sm-setting-row.sm-setting-switch{flex-wrap:nowrap}
.sm-setting-row:first-of-type{border-top:1px solid var(--sm-line)}
.sm-setting-copy{display:grid;gap:4px;flex:1 1 185px;min-width:0;overflow-wrap:anywhere}
.sm-setting-label{font-size:14px;font-weight:700}
.sm-setting-control{width:min(100%,205px);flex:none}
.sm-setting-control[type=number]{width:104px;text-align:start}
.sm-settings-footer{position:sticky;z-index:2;bottom:0;background:var(--sm-paper);padding-block:12px;margin-block-start:17px;display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px}
.sm-settings-footer:has(button){border-top:1px solid var(--sm-line)}
.sm-settings-nav{display:none;position:sticky;top:24px}
.sm-settings-picker{display:flex;flex-wrap:wrap;align-items:center;gap:7px 12px;color:var(--sm-muted);font-size:13px;margin-block-end:25px}
.sm-settings-picker select{width:auto;max-width:100%;min-width:min(100%,160px);font-weight:650}
.sm-settings-nav ul{list-style:none;padding:0;display:grid;gap:4px;margin-top:16px}
.sm-category{display:grid;grid-template-columns:34px minmax(0,1fr);align-items:center;gap:12px;width:100%;padding:10px 12px;min-height:61px;text-align:start;border:0;border-radius:14px;background:none;color:var(--sm-ink)}
.sm-category:hover,.sm-category[aria-current=true]{background:var(--sm-fill)}
.sm-category[data-category=personas]{--sm-icon-ink:light-dark(#704b93,#dab3f4);--sm-icon-layer:light-dark(#b89bd4,#8f6bab)}
.sm-category[data-category=workspaces]{--sm-icon-ink:light-dark(#8f5b2b,#f5ce8e);--sm-icon-layer:light-dark(#d4a45f,#ae7d43)}
.sm-category[data-category=memory]{--sm-icon-ink:light-dark(#387252,#b4e0bc);--sm-icon-layer:light-dark(#79b391,#5b906e)}
.sm-category[data-category=recall]{--sm-icon-ink:light-dark(#315e99,#adcbf7);--sm-icon-layer:light-dark(#81add9,#587fab)}
.sm-category[data-category=limits]{--sm-icon-ink:light-dark(#306d6a,#99e0d6);--sm-icon-layer:light-dark(#78b5ac,#4f8a83)}
.sm-category[data-category=appearance]{--sm-icon-ink:light-dark(#9d4765,#f8b3c3);--sm-icon-layer:light-dark(#d990a0,#ae687f)}
.sm-category > svg{color:var(--sm-icon-ink,var(--sm-ink))}
.sm-category > svg [fill=currentColor][opacity]{fill:var(--sm-icon-layer,currentColor);opacity:1}
.sm-category > span{display:grid;gap:3px;min-width:0;overflow-wrap:anywhere}
.sm-category-name{font-size:15px;font-weight:750;line-height:1.25}
.sm-category .sm-subtle{font-size:12px}
.sm-theme-swatch-list{display:flex;flex-wrap:wrap;gap:6px;list-style:none;padding:0;margin-top:12px!important}
.sm-theme-swatch-list li{margin:0}
.sm-theme-swatch{display:block;width:30px;height:26px;border:1px solid var(--sm-line);border-radius:5px}
.sm-theme-form{display:grid;gap:10px}
.sm-theme-form > [role=alert]{color:var(--sm-danger)}
.sm-theme-json{resize:vertical;min-height:116px;font:13px/1.55 ui-monospace,"Cascadia Mono",Consolas,monospace!important}
.sm-theme-form .sm-theme-json{min-height:122px}
.sm-theme-prompt{display:grid;gap:8px;margin-top:18px;justify-items:start}
.sm-theme-prompt textarea{min-height:160px}
@keyframes sm-enter{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:translateY(0)}}
@keyframes sm-spin{to{transform:rotate(1turn)}}
@container sm-library (width >= 560px){.sm-gallery{grid-template-columns:repeat(3,minmax(0,1fr))}}
@container sm-library (width < 295px){.sm-gallery{grid-template-columns:minmax(0,1fr)}}
@container sm-library (width >= 820px){
  .sm-library-inner{--sm-rail-width:clamp(240px,27cqi,340px);grid-template-columns:minmax(0,1fr) var(--sm-rail-width)}
  .sm-library-inner::before{content:"";position:absolute;inset-block:0;inset-inline-end:var(--sm-rail-width);border-inline-start:1px solid var(--sm-line);pointer-events:none}
  .sm-library-head,.sm-library-shelf,.sm-settings-fields{grid-column:1}
  .sm-library-rail,.sm-settings-rail{grid-column:2;grid-row:1/span 2;min-width:0;padding:clamp(27px,4.5cqi,60px) var(--sm-rail-gutter) 32px}
  .sm-library-rail,.sm-settings-nav{display:block}
  .sm-settings-picker{display:none}
  .sm-library-editor{grid-template-columns:subgrid}
  .sm-editor-main{grid-column:1;grid-row:1}
  .sm-editor-rail{grid-column:2;grid-row:1/span 2;padding-inline:var(--sm-rail-gutter)}
  .sm-editor-actions{grid-column:1;grid-row:2}
}
@container sm-library (width < 820px){
  .sm-library-head .sm-subtle{max-width:55ch}
  .sm-settings-rail{display:none}
  .sm-library-editor{animation-name:sm-enter-narrow}
  @keyframes sm-enter-narrow{from{opacity:0;transform:translateY(11px)}to{opacity:1;transform:translateY(0)}}
}
@container sm-library (width < 430px){
  .sm-page-tools{gap:9px;margin-block-end:21px}
  .sm-library-head{padding-block-end:22px}
  .sm-library-head .is-primary{padding-inline:11px}
  .sm-setting-control:not([type=number]){width:100%}
  .sm-actions-row .is-primary{flex:1}
}
@media(prefers-contrast:more){.sm-library{--sm-line:color-mix(in srgb,var(--sm-ink) 48%,transparent)}}
@media(prefers-reduced-motion:reduce){.sm-library *{transition:none!important;animation:none!important}.sm-library .sm-check::before{transition:none}.sm-library .sm-card .sm-cover{transform:none!important}}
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
      librarySettingsAppearance: "外观",
      librarySettingsAppearanceHint: "角色卡版式、主题和自定义配色",
      cardLayout: "角色卡版式",
      cardLayoutChoice: "框型",
      cardLayoutHint: "只改卡片框型（横版 1.36:1，竖版 3:4），已上传的封面不会被重新裁切，新上传的图片会完整保留。",
      cardLayoutLandscape: "横版",
      cardLayoutPortrait: "竖版",
      themeTitle: "主题",
      themeChoice: "配色方案",
      themeScope: "应用于角色卡库及 Soul MD 设置。",
      themeHost: "跟随 DSH",
      themeLight: "浅色",
      themeDark: "深色",
      themePalette: "当前配色",
      themeColorBackground: "底色",
      themeColorSurface: "表面",
      themeColorText: "正文",
      themeColorMuted: "次要文字",
      themeColorBorder: "分隔线",
      themeColorSelection: "选中与次要控件",
      themeColorPrimary: "主要操作",
      themeColorFocus: "键盘焦点",
      themeImportTitle: "自定义主题",
      themeJson: "粘贴主题 JSON",
      themeImport: "导入并启用",
      themeInvalid: "请输入第 1 版主题 JSON。名称须为 1–48 字，颜色值须为 #RRGGBB。",
      themeDuplicate: "已有同名主题。换一个名称后重新导入。",
      themeLimit: "最多可保存 12 套自定义主题。",
      themeMissing: "找不到这套主题。已跟随 DSH 外观。",
      themeCopy: "复制给 DSH Agent 的提示词",
      themeCopied: "提示词已复制",
      themeCopyFailed: "无法写入剪贴板。可手动复制下方提示词。",
      themePromptLabel: "DSH Agent 提示词",
      themeExampleName: "苔原",
      themeAgentPrompt: "请为 DSH 的 Soul MD 角色卡库及插件设置设计一套自定义主题，只输出一个可直接粘贴的 JSON 对象。格式为 version: 1，name: 1–48 字的唯一名称，base: light 或 dark，colors: 至少一个颜色。colors 允许 background（底色）、surface（表面）、text（正文）、muted（次要文字）、border（分隔线）、selection（选中和次要控件）、primary（主要操作）、focus（键盘焦点）。每个值必须是 #RRGGBB。省略的颜色沿用 base。确保文字、按钮及焦点与背景有清晰对比。\n\n最小有效示例\n{example}\n\n生成后，请让我在 DSH 左栏打开「角色卡库」→「设置」→「外观」，将 JSON 粘贴到「粘贴主题 JSON」，再按「导入并启用」。之后可通过「配色方案」切换已保存的主题，或选「跟随 DSH」恢复默认。",
      librarySettingsCategories: "设置分类",
      librarySettingsPersonas: "角色",
      librarySettingsPersonasHint: "默认角色与会话选择器",
      librarySettingsNewSessions: "新会话使用",
      libraryDefaultContext: "会话和工作区都未指定角色时使用。",
      librarySettingsSessions: "会话",
      librarySettingsWorkspaces: "工作区",
      librarySettingsWorkspacesHint: "每个工作区的默认人设",
      librarySettingsMemory: "记忆",
      librarySettingsMemoryHint: "记忆范围、结构与提示词",
      librarySettingsPrompts: "提示词",
      librarySettingsRecall: "召回",
      librarySettingsRecallHint: "相关主题的检索与注入",
      librarySettingsLimits: "容量",
      librarySettingsLimitsHint: "注入长度、主题数和文件大小",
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
      libraryCoverUploadHint: "PNG、JPEG 或 WebP，最大 8 MB。图片按原始比例完整保留，按长边缩到 512 像素，不再裁剪。",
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
      memoryIntro: "AI 用 memory_append / memory_read / memory_rewrite 读写记忆：当前人设卡有自己的记忆，未解析到人设时默认拒绝记忆读写；只有明确设置 memory.scope 为 global 才读写共享全局记忆。记忆文件由插件自动管理。",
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
      skipSubagentsHint: "默认开启。DSH 以 origin: \"subagent\" 创建的委派子会话不再自动接收人设与记忆；子代理的记忆工具使用自身解析到的人设卡与作用域，未绑定子代理不会继承父会话的记忆写权限。",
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
      fieldMemoryDir: "记忆目录",
      memoryDirHint: "留空使用 $DSH_HOME/soul-md/memory。绝对路径原样使用；相对路径相对 $DSH_HOME 解析。配置值无效时记忆读写会报错停止，不会回退到其他目录。",
      fieldMemoryLayered: "启用分层记忆（core + topics 索引）",
      fieldMemoryScope: "记忆作用域",
      memoryScopePersona: "人设记忆",
      memoryScopeGlobal: "全局记忆",
      memoryScopeHint: "人设模式要求解析到有效的当前人设卡，写入该卡记忆，读取未命中时可回退到全局；未解析（none、失效绑定、冲突、子代理未绑定、工作区路径不匹配、无绑定或保留名 global）时拒绝记忆读写。全局模式只读写共享记忆；人设的记忆禁用设置在两种模式下都生效。",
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
      librarySettingsAppearance: "Appearance",
      librarySettingsAppearanceHint: "Card layout, theme and custom palettes",
      cardLayout: "Character card layout",
      cardLayoutChoice: "Frame",
      cardLayoutHint: "Only the card frame changes (landscape 1.36:1, portrait 3:4). Existing covers are not re-cropped; new uploads keep the whole image.",
      cardLayoutLandscape: "Landscape",
      cardLayoutPortrait: "Portrait",
      themeTitle: "Theme",
      themeChoice: "Color scheme",
      themeScope: "Applies to the Character Library and Soul MD settings.",
      themeHost: "Follow DSH",
      themeLight: "Light",
      themeDark: "Dark",
      themePalette: "Current palette",
      themeColorBackground: "Background",
      themeColorSurface: "Surface",
      themeColorText: "Text",
      themeColorMuted: "Secondary text",
      themeColorBorder: "Dividers",
      themeColorSelection: "Selection and secondary controls",
      themeColorPrimary: "Primary action",
      themeColorFocus: "Keyboard focus",
      themeImportTitle: "Custom themes",
      themeJson: "Paste theme JSON",
      themeImport: "Import and activate",
      themeInvalid: "Enter version 1 theme JSON with a 1–48 character name and #RRGGBB colors.",
      themeDuplicate: "A theme with that name already exists. Rename it and import again.",
      themeLimit: "You can save up to 12 custom themes.",
      themeMissing: "This theme could not be found. The library is following DSH.",
      themeCopy: "Copy prompt for DSH Agent",
      themeCopied: "Prompt copied",
      themeCopyFailed: "Clipboard access failed. Copy the prompt below manually.",
      themePromptLabel: "DSH Agent prompt",
      themeExampleName: "Tundra",
      themeAgentPrompt: "Design a custom theme for the Soul MD Character Library and plugin settings in DSH. Return only one JSON object ready to paste. Use version: 1, name: a unique 1–48 character name, base: light or dark, and colors: at least one color. The allowed color keys are background, surface, text, muted (secondary text), border, selection (selected and secondary controls), primary (primary action), and focus (keyboard focus). Each value must be #RRGGBB. Omitted colors inherit from base. Give text, actions, and focus clear contrast against their backgrounds.\n\nMinimal valid example\n{example}\n\nWhen the JSON is ready, ask me to open Character Library in the DSH sidebar, then Settings → Appearance. I should paste the JSON into Paste theme JSON and press Import and activate. I can use Color scheme to select a saved theme or Follow DSH to restore the default.",
      librarySettingsCategories: "Categories",
      librarySettingsPersonas: "Personas",
      librarySettingsPersonasHint: "Default persona and session selector",
      librarySettingsNewSessions: "Use in new sessions",
      libraryDefaultContext: "Used when neither the session nor workspace has a persona selected.",
      librarySettingsSessions: "Conversations",
      librarySettingsWorkspaces: "Workspaces",
      librarySettingsWorkspacesHint: "Persona defaults by workspace",
      librarySettingsMemory: "Memory",
      librarySettingsMemoryHint: "Memory scope, structure and prompts",
      librarySettingsPrompts: "Prompts",
      librarySettingsRecall: "Recall",
      librarySettingsRecallHint: "Find and inject relevant topics",
      librarySettingsLimits: "Limits",
      librarySettingsLimitsHint: "Injection length, topic count and file size",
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
      libraryCoverUploadHint: "PNG, JPEG or WebP, up to 8 MB. The whole image is kept at its original aspect ratio, scaled to a 512 px long edge, and is no longer cropped.",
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
      memoryIntro: "The AI reads/writes memory with memory_append / memory_read / memory_rewrite: the active persona card owns its memory. When no persona resolves, memory reads and writes are rejected by default; only an explicit memory.scope setting of \"global\" reads and writes shared global memory. Files are managed by the plugin.",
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
      skipSubagentsHint: "On by default. Sessions DSH created as delegated children (origin: subagent) do not automatically receive persona or memory prompts. Child memory tools use their own resolved persona card and scope; an unbound subagent does not inherit its parent's memory write permission.",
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
      fieldMemoryDir: "Memory directory",
      memoryDirHint: "Empty uses $DSH_HOME/soul-md/memory. Absolute paths are used as-is; relative paths resolve under $DSH_HOME. An invalid value stops memory reads and writes instead of falling back.",
      fieldMemoryLayered: "Enable layered memory (core + topic index)",
      fieldMemoryScope: "Memory scope",
      memoryScopePersona: "Persona memory",
      memoryScopeGlobal: "Global memory",
      memoryScopeHint: "Persona mode requires a resolved persona card, writes to that card, and keeps the documented global read fallback. Unresolved personas (none, stale bindings, conflicts, unbound subagents, workspace path mismatches, no binding, or the reserved name global) reject memory reads and writes. Global mode only uses shared memory. Per-persona memory opt-outs apply in both modes.",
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

    var ru = {
      librarySettingsAppearance: "Внешний вид",
      librarySettingsAppearanceHint: "Макет карт личностей, тема и пользовательские палитры",
      cardLayout: "Макет карты личности",
      cardLayoutChoice: "Рамка",
      cardLayoutHint: "Меняется только рамка карточки (горизонтальная 1.36:1, вертикальная 3:4). Существующие обложки не обрезаются заново; новые загружаются целиком, с сохранением всего изображения.",
      cardLayoutLandscape: "Горизонтальный",
      cardLayoutPortrait: "Вертикальный",
      themeTitle: "Тема",
      themeChoice: "Цветовая схема",
      themeScope: "Применяется к библиотеке личностей и настройкам Soul MD.",
      themeHost: "Следовать за DSH",
      themeLight: "Светлая",
      themeDark: "Тёмная",
      themePalette: "Текущая палитра",
      themeColorBackground: "Фон",
      themeColorSurface: "Поверхность",
      themeColorText: "Текст",
      themeColorMuted: "Второстепенный текст",
      themeColorBorder: "Разделители",
      themeColorSelection: "Выделение и второстепенные элементы",
      themeColorPrimary: "Основное действие",
      themeColorFocus: "Фокус с клавиатуры",
      themeImportTitle: "Пользовательские темы",
      themeJson: "Вставьте JSON темы",
      themeImport: "Импортировать и включить",
      themeInvalid: "Введите JSON темы версии 1: имя от 1 до 48 символов, цвета в формате #RRGGBB.",
      themeDuplicate: "Тема с таким именем уже существует. Переименуйте её и импортируйте снова.",
      themeLimit: "Можно сохранить не более 12 пользовательских тем.",
      themeMissing: "Эта тема не найдена. Библиотека следует за DSH.",
      themeCopy: "Скопировать промпт для DSH Agent",
      themeCopied: "Промпт скопирован",
      themeCopyFailed: "Не удалось получить доступ к буферу обмена. Скопируйте промпт ниже вручную.",
      themePromptLabel: "Промпт для DSH Agent",
      themeExampleName: "Тундра",
      themeAgentPrompt: "Спроектируйте пользовательскую тему для библиотеки личностей Soul MD и настроек плагина в DSH. Верните только один JSON-объект, готовый к вставке. Используйте version: 1, name: уникальное имя от 1 до 48 символов, base: light или dark и colors: минимум один цвет. Допустимые ключи цветов: background, surface, text, muted (второстепенный текст), border, selection (выделение и второстепенные элементы), primary (основное действие), focus (фокус с клавиатуры). Каждое значение должно быть #RRGGBB. Пропущенные цвета наследуются от base. Обеспечьте текст, действия и фокусу достаточный контраст с их фонами.\n\nМинимальный корректный пример\n{example}\n\nКогда JSON будет готов, попросите меня открыть библиотеку личностей в боковой панели DSH, затем «Настройки» → «Внешний вид». Я вставлю JSON в поле «Вставьте JSON темы» и нажму «Импортировать и включить». Дальше можно выбрать сохранённую тему через «Цветовая схема» или вернуть тему по умолчанию через «Следовать за DSH».",
      librarySettingsCategories: "Категории",
      librarySettingsPersonas: "Личности",
      librarySettingsPersonasHint: "Личность по умолчанию и переключатель в сессиях",
      librarySettingsNewSessions: "Использовать в новых сессиях",
      libraryDefaultContext: "Используется, если в сессии и рабочем пространстве личность не выбрана.",
      librarySettingsSessions: "Сессии",
      librarySettingsWorkspaces: "Рабочие пространства",
      librarySettingsWorkspacesHint: "Личности по умолчанию для каждого рабочего пространства",
      librarySettingsMemory: "Память",
      librarySettingsMemoryHint: "Область, структура и промпты памяти",
      librarySettingsPrompts: "Промпты",
      librarySettingsRecall: "Извлечение",
      librarySettingsRecallHint: "Находит релевантные темы и внедряет их",
      librarySettingsLimits: "Ограничения",
      librarySettingsLimitsHint: "Длина внедряемого текста, число тем и размер файлов",
      nav: "Карта личности",
      libraryTitle: "Библиотека личностей",
      libraryDescription: "Просматривайте личности, редактируйте их карты и выбирайте карту по умолчанию для новых сессий.",
      libraryCards: "Карты личностей",
      librarySettings: "Настройки",
      libraryCount: "Всего карт: {count}",
      librarySearch: "Поиск личностей",
      libraryNoCards: "Библиотека пуста. Создайте первую карту личности.",
      libraryNoMatches: "По запросу ничего не найдено.",
      libraryNew: "Новая личность",
      libraryEdit: "Редактировать личность",
      libraryChoose: "Выберите личность, чтобы посмотреть её описание и настройки памяти.",
      libraryDefault: "Личность по умолчанию",
      libraryReset: "Отменить изменения",
      librarySaveFailed: "Не удалось сохранить. Черновик остался",
      librarySaveConflict: "Конфликт. Черновик остался",
      libraryClose: "Назад в библиотеку личностей",
      libraryDirty: "Есть несохранённые изменения",
      libraryDiscard: "Отменить несохранённые изменения этой карты личности?",
      libraryCardExists: "Такое имя уже занято или зарезервировано.",
      libraryCardChanged: "Эта карта была изменена в другом месте. Отмените изменения, чтобы загрузить последнюю версию.",
      libraryCover: "Обложка",
      libraryCoverAuto: "Автоматически",
      libraryCoverCustom: "Своя обложка",
      libraryCoverUpload: "Выбрать изображение",
      libraryCoverUploadHint: "PNG, JPEG или WebP, до 8 МБ. Изображение сохраняется целиком с исходными пропорциями и масштабируется по длинной стороне до 512 пикселей; больше оно не обрезается.",
      libraryCoverProcessing: "Подготовка обложки…",
      libraryCoverInvalid: "Выберите изображение PNG, JPEG или WebP размером до 8 МБ.",
      libraryCoverFailed: "Не удалось подготовить эту обложку. Попробуйте другое изображение.",
      coverDawn: "Рассвет",
      coverTide: "Прилив",
      coverOrbit: "Орбита",
      coverGrove: "Роща",
      coverDune: "Дюна",
      coverBloom: "Цветение",
      confirmDelete: "Удалить карту личности «{name}»?",
      invalidCardName: "Введите имя карты личности",
      invalidCardContent: "Введите содержимое карты личности",
      intro: "Сохраните карту личности — плагин будет сам управлять её файлами. Личность определяется так: выбор в сессии → личность рабочего пространства → карта по умолчанию; переключить можно на странице новой сессии или в заголовке беседы.",
      cardMemoryLabel: "Память",
      cardMemoryHint: "Память можно отключить для отдельной карты: внедрение и доступ к инструментам памяти прекращаются, существующие файлы сохраняются. Ранее внедрённое может остаться в текущей сессии — для полной изоляции начните новую сессию.",
      showPersonaSwitcher: "Показывать переключатель личностей в сессии",
      showPersonaSwitcherHint: "Изменения сохраняются сразу. При отключении оба переключателя скрываются, а уже выбранные в сессии личности сохраняются.",
      cardName: "Имя карты",
      cardContent: "Содержимое карты (Markdown)",
      cardContentHint: "Образ личности, манера речи, правила работы… ИИ сам читает и развивает эту карту через soul_read / soul_update.",
      saveCard: "Сохранить карту",
      save: "Сохранить",
      deleteCard: "Удалить",
      setDefault: "Назначить по умолчанию",
      activeHint: "Карта, которая используется, когда в сессии нет явного выбора; выберите «Отключено», чтобы по умолчанию выключить личность.",
      noneOption: "Отключено",
      autoOption: "Авто (рабочее пространство или карта по умолчанию)",
      saved: "Сохранено",
      saving: "Сохранение…",
      error: "Сбой операции",
      notApplied: "Запись не вступила в силу; проверьте текущие настройки",
      invalidMemoryNumber: "Лимиты символов и размер файлов должны быть положительными целыми числами",
      unavailable: "Пространство имён настроек недоступно (soul-md не зарегистрировано на стороне сервера?)",
      loading: "Загрузка…",
      memoryTitle: "Долгосрочная память (под управлением плагина)",
      memoryIntro: "ИИ работает с памятью через memory_append / memory_read / memory_rewrite: память принадлежит активной карте личности. Когда личность не определена, чтение и запись памяти отклоняются; только явная настройка memory.scope со значением \"global\" читает и пишет общую память. Файлами управляет плагин.",
      memoryInjectHint: "Также внедрять память как раздел промпта soul:memory (агент всегда видит свою память).",
      memoryLayeredHint: "Включено по умолчанию. Приоритет — заголовки и краткие описания индекса topics/*.md; если core.md превышает лимит внедрения, сохраняются его начало и конец. memory_read(topic) по запросу возвращает полный текст темы.",
      fieldMemoryRecall: "Автоматическое извлечение по ключевым словам",
      memoryRecallHint: "Извлечение по ключевым словам включено по умолчанию. Начиная со второго сообщения пользователя ведётся поиск по текстам тем, внедряются только ключи и краткие описания. Лексическое совпадение — не семантический поиск.",
      fieldMemoryRecallPlacement: "Место внедрения извлечения",
      memoryRecallPlacementHint: "По умолчанию используется контекст выполнения, чтобы сохранить стабильный префикс промпта. Если хост отключает или не поддерживает контекст выполнения, возвращается к системному промпту.",
      recallPlacementContext: "Контекст выполнения (по умолчанию)",
      recallPlacementSystem: "Системный промпт",
      fieldMemoryIndexMode: "Внедряемый индекс тем",
      memoryIndexModeHint: "По умолчанию полный индекс. Режим «только извлечение» требует извлечения по ключевым словам и снижает накладные расходы на каждый ход. memory_read по-прежнему возвращает полный индекс.",
      fieldMemoryCompactionRecall: "Напоминать об изученных темах после сжатия",
      memoryCompactionRecallHint: "Включено по умолчанию. В следующем сообщении пользователя после успешного сжатия или усечения восстанавливаются ключи и краткие описания тем, прочитанных или изменённых в этой сессии. Действует в рамках процесса; полные тексты не внедряются.",
      fieldMemoryRecallMaxTopics: "Лимит тем на группу извлечения (до 20)",
      fieldMemoryRecallMaxChars: "Общий лимит символов извлечения и восстановления (до 8000)",
      recallOff: "Выкл.",
      recallKeyword: "Ключевые слова",
      indexAll: "Полный индекс",
      indexRecall: "Только извлечение",
      skipSubagentsHint: "Включено по умолчанию. Дочерние сессии, созданные DSH как делегированные (origin: \"subagent\"), не получают автоматически промпты личности и памяти. Инструменты памяти у субагентов используют их собственную определённую карту личности и область; несвязанный субагент не наследует право записи в память родительской сессии.",
      allowTemplatesHint: "По умолчанию выключено, чтобы фигурные скобки оставались литералами. Включайте только если картам или памяти нужны переменные хоста вроде {{cwd}}; неизвестные переменные по-прежнему приведут к сбою рендеринга промпта.",
      memoryMaxCharsHint: "Лимит символов внедряемого раздела; при усечении сохраняются начало и конец. Полный текст доступен через memory_read.",
      memoryMaxBytesHint: "Максимальный размер одного файла памяти.",
      switchLabel: "Личность",
      switchTitle: "Переключить личность этой сессии (уровень сессии, имеет приоритет над рабочим пространством и картой по умолчанию)",
      heroSwitchTitle: "Выберите личность для этой сессии. Переключение рабочего пространства может открыть другую сессию — проверьте её выбор.",
      savingPersona: "Сохранение личности сессии…",
      wsTitle: "Личности рабочих пространств",
      wsHint: "Назначьте карту личности каждому рабочему пространству: сессии этого пространства используют её по умолчанию (переключатель на уровне сессии всё равно приоритетнее).",
      wsFollow: "Следовать карте по умолчанию",
      wsEmpty: "Записей о рабочих пространствах пока нет — создайте или выберите рабочее пространство на странице сессии, и его настройка появится здесь.",
      wsName: "Рабочее пространство",
      fieldMemoryInject: "Внедрять как раздел промпта soul:memory",
      fieldMemoryDir: "Каталог памяти",
      memoryDirHint: "Пустое значение — $DSH_HOME/soul-md/memory. Абсолютные пути используются как есть; относительные разрешаются относительно $DSH_HOME. Недопустимое значение останавливает чтение и запись памяти вместо отката к другому каталогу.",
      fieldMemoryLayered: "Включить слоистую память (core + индекс тем)",
      fieldMemoryScope: "Область памяти",
      memoryScopePersona: "Память личности",
      memoryScopeGlobal: "Глобальная память",
      memoryScopeHint: "Режим личности требует определённую карту личности: запись идёт в память этой карты, при промахе чтения возможен откат к глобальной. При неразрешённой личности (none, устаревшие привязки, конфликты, несвязанные субагенты, несовпадение пути рабочего пространства, отсутствие привязки или зарезервированное имя global) чтение и запись памяти отклоняются. Глобальный режим работает только с общей памятью. Отключение памяти для отдельной личности действует в обоих режимах.",
      fieldMemoryCoreSeparate: "Отдельный лимит внедрения для core.md",
      memoryCoreSeparateHint: "По умолчанию выключено; действует только в слоистом режиме. core.md внедряется раньше индекса тем и получает собственный лимит символов.",
      fieldMemoryCoreInjectMaxChars: "Лимит символов внедрения core.md",
      memoryCoreInjectMaxCharsHint: "Действует при отдельном лимите для core. При усечении сохраняются начало и конец. Полный текст доступен через memory_read.",
      fieldSkipSubagents: "Пропускать личность и память в сессиях субагентов",
      fieldAllowTemplates: "Разрешить переменные промпта в личности и памяти",
      fieldMemoryInjectMaxChars: "Лимит символов при внедрении",
      fieldMemoryMaxBytes: "Лимит размера файла памяти",
      cardNamePlaceholder: "Xixifu"
    };

    var libraryInstanceCount = 0;
    var SETTINGS_SECTIONS = [
      ["personas", "librarySettingsPersonas", "librarySettingsPersonasHint", "personas"],
      ["workspaces", "librarySettingsWorkspaces", "librarySettingsWorkspacesHint", "workspaces"],
      ["memory", "librarySettingsMemory", "librarySettingsMemoryHint", "memory"],
      ["recall", "librarySettingsRecall", "librarySettingsRecallHint", "recall"],
      ["limits", "librarySettingsLimits", "librarySettingsLimitsHint", "settings"],
      ["appearance", "librarySettingsAppearance", "librarySettingsAppearanceHint", "appearance"],
    ];

    var THEME_TOKENS = {
      background: ["--sm-paper", "themeColorBackground"], surface: ["--sm-surface", "themeColorSurface"],
      text: ["--sm-ink", "themeColorText"], muted: ["--sm-muted", "themeColorMuted"],
      border: ["--sm-line", "themeColorBorder"], selection: ["--sm-fill", "themeColorSelection"],
      primary: ["--sm-primary", "themeColorPrimary"], focus: ["--sm-focus", "themeColorFocus"]
    };
    var THEME_LIMIT = 12;

    function isRecord(value) {
      return value !== null && typeof value === "object" && !Array.isArray(value);
    }

    function validTheme(theme) {
      return isRecord(theme) && theme.version === 1
        && Object.keys(theme).length === 4 && typeof theme.name === "string"
        && theme.name === theme.name.trim() && /^[^\u0000-\u001f\u007f]{1,48}$/.test(theme.name)
        && (theme.base === "light" || theme.base === "dark") && isRecord(theme.colors)
        && Object.keys(theme.colors).length > 0
        && Object.entries(theme.colors).every(function ([token, color]) {
          return Object.hasOwn(THEME_TOKENS, token) && typeof color === "string" && /^#[0-9a-f]{6}$/i.test(color);
        });
    }

    function readAppearance(value) {
      var themes = Array.isArray(value?.themes) ? value.themes.filter(validTheme).slice(0, THEME_LIMIT) : [];
      var selected = themes.find(function (theme) { return "custom:" + theme.name === value?.selection; });
      var selection = selected || value?.selection === "dark" || value?.selection === "light" ? value.selection : "host";
      return { themes: themes, selection: selection, selected: selected };
    }

    function themeProperties(theme) {
      if (!theme) return undefined;
      var style = {};
      for (var [token, color] of Object.entries(theme.colors)) style[THEME_TOKENS[token][0]] = color;
      if (theme.colors.primary) {
        // At this luminance, black and white offer the same contrast.
        var [red, green, blue] = theme.colors.primary.slice(1).match(/../g).map(function (component) {
          var srgb = parseInt(component, 16) / 255;
          return srgb <= .04045 ? srgb / 12.92 : ((srgb + .055) / 1.055) ** 2.4;
        });
        style["--sm-on-primary"] = .2126 * red + .7152 * green + .0722 * blue > .179 ? "#000" : "#fff";
      }
      return style;
    }

    var MEMORY_FIELDS = [
      { key: "dir", group: "memory", label: "fieldMemoryDir", type: "text", hint: "memoryDirHint" },
      { key: "inject", group: "memory", label: "fieldMemoryInject", type: "checkbox", hint: "memoryInjectHint" },
      { key: "scope", group: "memory", label: "fieldMemoryScope", type: "select", options: [["persona", "memoryScopePersona"], ["global", "memoryScopeGlobal"]], hint: "memoryScopeHint" },
      { key: "layered", group: "memory", label: "fieldMemoryLayered", type: "checkbox", hint: "memoryLayeredHint" },
      { key: "coreSeparate", group: "memory", label: "fieldMemoryCoreSeparate", type: "checkbox", hint: "memoryCoreSeparateHint" },
      { key: "coreInjectMaxChars", group: "limits", label: "fieldMemoryCoreInjectMaxChars", type: "number", hint: "memoryCoreInjectMaxCharsHint" },
      { key: "recall", group: "recall", label: "fieldMemoryRecall", type: "select", options: [["off", "recallOff"], ["keyword", "recallKeyword"]], hint: "memoryRecallHint" },
      { key: "recallPlacement", group: "recall", label: "fieldMemoryRecallPlacement", type: "select", options: [["context", "recallPlacementContext"], ["system", "recallPlacementSystem"]], hint: "memoryRecallPlacementHint" },
      { key: "indexMode", group: "recall", label: "fieldMemoryIndexMode", type: "select", options: [["all", "indexAll"], ["recall", "indexRecall"]], hint: "memoryIndexModeHint" },
      { key: "compactionRecall", group: "recall", label: "fieldMemoryCompactionRecall", type: "checkbox", hint: "memoryCompactionRecallHint" },
      { key: "recallMaxTopics", group: "limits", label: "fieldMemoryRecallMaxTopics", type: "number", max: 20 },
      { key: "recallMaxChars", group: "limits", label: "fieldMemoryRecallMaxChars", type: "number", max: 8000 },
      { key: "injectMaxChars", group: "limits", label: "fieldMemoryInjectMaxChars", type: "number", hint: "memoryMaxCharsHint" },
      { key: "maxBytes", group: "limits", label: "fieldMemoryMaxBytes", type: "number", hint: "memoryMaxBytesHint" }
    ];
    var MEMORY_DEFAULTS = { dir: "", inject: true, scope: "persona", layered: true, coreSeparate: false, coreInjectMaxChars: 8000, recall: "keyword", recallPlacement: "context", indexMode: "all", compactionRecall: true, recallMaxTopics: 5, recallMaxChars: 1600, injectMaxChars: 8000, maxBytes: 1048576 };

    // Line artwork adapted from kubai-icons-static 0.18.0 (MIT, see vendor/KUBAI-LICENSE).
    var ICON_PATHS = {
      book: ["M12 9A3 3 0 0 1 15 6H19.5A1.5 1.5 0 0 1 21 7.5V15.5A1.5 1.5 0 0 1 19.5 17H15A3 3 0 0 0 12 20A3 3 0 0 0 9 17H4.5A1.5 1.5 0 0 1 3 15.5V7.5A1.5 1.5 0 0 1 4.5 6H9A3 3 0 0 1 12 9Z", "M12 9L12 20"],
      search: ["M4 10A6 6 0 1 1 16 10A6 6 0 1 1 4 10Z", "M14.243 14.243L20 20"],
      plus: ["M12 4L12 20M4 12L20 12"],
      check: ["M4 11.785L9.617 17.402L20 5.998"],
      right: ["M9 6L15 12L9 18"],
      back: ["M20.7 12L4.7 12M9.7 17L4.7 12L9.7 7"],
      alert: ["M3 12A9 9 0 1 1 21 12A9 9 0 1 1 3 12Z", "M12 6.5L12 12.5", "M12 16.75L12 16.76"]
    };
    // Layered (duotone-mono) category artwork from the same package, see vendor/kubai-icons.
    var LAYERED_ICONS = {
      appearance: "<defs><mask id=\"d-o1\" maskUnits=\"userSpaceOnUse\" x=\"-2\" y=\"-2\" width=\"20\" height=\"20\"><rect x=\"-2\" y=\"-2\" width=\"20\" height=\"20\" fill=\"#fff\"/><path d=\"M6.762 9.237C6.275 8.75 6.275 7.958 6.762 7.47L11.854 2.378C12.342 1.891 13.134 1.891 13.621 2.378L13.621 2.378C14.109 2.866 14.109 3.658 13.621 4.146L8.53 9.237C8.042 9.725 7.25 9.725 6.762 9.237Z\" fill=\"#000\"/></mask></defs><g transform=\"translate(8 8) scale(1.083) translate(-8 -8)\"><g><g mask=\"url(#d-o1)\"><g><path d=\"M2.626 13.374C1.845 12.593 1.845 11.327 2.626 10.546L4.641 8.53L7.47 11.359L5.454 13.374C4.673 14.155 3.407 14.155 2.626 13.374Z\" fill=\"currentColor\"/></g></g><g><path opacity=\"0.4\" d=\"M6.762 9.237C6.275 8.75 6.275 7.958 6.762 7.47L11.854 2.378C12.342 1.891 13.134 1.891 13.621 2.378L13.621 2.378C14.109 2.866 14.109 3.658 13.621 4.146L8.53 9.237C8.042 9.725 7.25 9.725 6.762 9.237Z\" fill=\"currentColor\"/></g></g></g>",
      personas: "<defs><clipPath id=\"d-c1\" clipPathUnits=\"userSpaceOnUse\"><path d=\"M0 0L4.5 0L4.5 16L0 16Z\"/></clipPath></defs><g><g><path opacity=\"0.4\" d=\"M2 4.6C2 3.114 2 2.172 2.586 1.586C3.172 1 4.114 1 5.6 1L10.4 1C11.886 1 12.828 1 13.414 1.586C14 2.172 14 3.114 14 4.6L14 11.4C14 12.886 14 13.828 13.414 14.414C12.828 15 11.886 15 10.4 15L5.6 15C4.114 15 3.172 15 2.586 14.414C2 13.828 2 12.886 2 11.4Z\" fill=\"currentColor\"/></g><g><g clip-path=\"url(#d-c1)\"><path d=\"M2 4.6C2 3.114 2 2.172 2.586 1.586C3.172 1 4.114 1 5.6 1L10.4 1C11.886 1 12.828 1 13.414 1.586C14 2.172 14 3.114 14 4.6L14 11.4C14 12.886 14 13.828 13.414 14.414C12.828 15 11.886 15 10.4 15L5.6 15C4.114 15 3.172 15 2.586 14.414C2 13.828 2 12.886 2 11.4Z\" fill=\"currentColor\"/></g></g><g><path d=\"M7.5 6A1.75 1.75 0 1 1 11 6A1.75 1.75 0 1 1 7.5 6Z\" fill=\"currentColor\"/></g><g><path d=\"M6.25 11.188C6.25 9.841 7.341 8.75 8.688 8.75L9.813 8.75C11.159 8.75 12.25 9.841 12.25 11.188L12.25 11.188C12.25 11.636 11.886 12 11.438 12L7.063 12C6.614 12 6.25 11.636 6.25 11.188Z\" fill=\"currentColor\"/></g></g>",
      workspaces: "<defs><mask id=\"d-g1\" maskUnits=\"userSpaceOnUse\" x=\"-2\" y=\"-2\" width=\"20\" height=\"20\"><rect x=\"-2\" y=\"-2\" width=\"20\" height=\"20\" fill=\"#fff\"/><g><path d=\"M1 9.3C1 8.557 1 8.086 1.293 7.793C1.586 7.5 2.057 7.5 2.8 7.5L11.718 7.5C13.424 7.5 14.366 7.5 14.81 8.179C15.254 8.859 14.876 9.722 14.191 11.284L13.945 11.846C13.555 12.735 13.286 13.349 12.787 13.674C12.289 14 11.619 14 10.648 14L5.5 14C3.643 14 2.464 14 1.732 13.268C1 12.536 1 11.357 1 9.5Z\" fill=\"#000\" stroke=\"#000\" stroke-width=\"2\" stroke-linejoin=\"round\"/></g></mask><mask id=\"d-o1\" maskUnits=\"userSpaceOnUse\" x=\"-2\" y=\"-2\" width=\"20\" height=\"20\"><rect x=\"-2\" y=\"-2\" width=\"20\" height=\"20\" fill=\"#fff\"/><path d=\"M1 9.3C1 8.557 1 8.086 1.293 7.793C1.586 7.5 2.057 7.5 2.8 7.5L11.718 7.5C13.424 7.5 14.366 7.5 14.81 8.179C15.254 8.859 14.876 9.722 14.191 11.284L13.945 11.846C13.555 12.735 13.286 13.349 12.787 13.674C12.289 14 11.619 14 10.648 14L5.5 14C3.643 14 2.464 14 1.732 13.268C1 12.536 1 11.357 1 9.5Z\" fill=\"#000\"/></mask></defs><g><g mask=\"url(#d-o1)\"><g mask=\"url(#d-g1)\"><g><path d=\"M1 4.7C1 3.586 1 2.879 1.439 2.439C1.879 2 2.586 2 3.7 2L5 2C5.415 2 6.121 2 6.561 2.439C7 2.879 7 3.586 7 4L7 4L9 4C10.857 4 12.036 4 12.768 4.732C13.5 5.464 13.5 6.643 13.5 8.5L13.5 9.5C13.5 11.357 13.5 12.536 12.768 13.268C12.036 14 10.857 14 9 14L5.5 14C3.643 14 2.464 14 1.732 13.268C1 12.536 1 11.357 1 9.5Z\" fill=\"currentColor\"/></g></g></g><g><path opacity=\"0.4\" d=\"M1 9.3C1 8.557 1 8.086 1.293 7.793C1.586 7.5 2.057 7.5 2.8 7.5L11.718 7.5C13.424 7.5 14.366 7.5 14.81 8.179C15.254 8.859 14.876 9.722 14.191 11.284L13.945 11.846C13.555 12.735 13.286 13.349 12.787 13.674C12.289 14 11.619 14 10.648 14L5.5 14C3.643 14 2.464 14 1.732 13.268C1 12.536 1 11.357 1 9.5Z\" fill=\"currentColor\"/></g></g>",
      memory: "<defs><clipPath id=\"d-c1\" clipPathUnits=\"userSpaceOnUse\"><path d=\"M10.75 0L12 0L12 16L10.75 16Z\"/></clipPath><mask id=\"d-o3\" maskUnits=\"userSpaceOnUse\" x=\"-2\" y=\"-2\" width=\"20\" height=\"20\"><rect x=\"-2\" y=\"-2\" width=\"20\" height=\"20\" fill=\"#fff\"/><path d=\"M1 12.334C1 11.724 1 11.253 1.293 10.96C1.586 10.667 2.057 10.667 2.667 10.667L12.334 10.667C12.943 10.667 13.414 10.667 13.707 10.96C14 11.253 14 11.724 14 12.334L14 12.334C14 12.943 14 13.414 13.707 13.707C13.414 14 12.943 14 12.334 14L2.667 14C2.057 14 1.586 14 1.293 13.707C1 13.414 1 12.943 1 12.334Z\" fill=\"#000\"/></mask><clipPath id=\"d-c4\" clipPathUnits=\"userSpaceOnUse\"><path d=\"M11.25 0L12.5 0L12.5 16L11.25 16Z\"/></clipPath></defs><g><g mask=\"url(#d-o3)\"><g><path opacity=\"0.4\" d=\"M1.5 3.667C1.5 3.057 1.5 2.586 1.793 2.293C2.086 2 2.557 2 3.167 2L11.834 2C12.443 2 12.914 2 13.207 2.293C13.5 2.586 13.5 3.057 13.5 3.667L13.5 3.667C13.5 4.276 13.5 4.747 13.207 5.04C12.914 5.333 12.443 5.333 11.834 5.333L3.167 5.333C2.557 5.333 2.086 5.333 1.793 5.04C1.5 4.747 1.5 4.276 1.5 3.667Z\" fill=\"currentColor\"/></g></g><g mask=\"url(#d-o3)\"><g><g clip-path=\"url(#d-c1)\"><path d=\"M1.5 3.667C1.5 3.057 1.5 2.586 1.793 2.293C2.086 2 2.557 2 3.167 2L11.834 2C12.443 2 12.914 2 13.207 2.293C13.5 2.586 13.5 3.057 13.5 3.667L13.5 3.667C13.5 4.276 13.5 4.747 13.207 5.04C12.914 5.333 12.443 5.333 11.834 5.333L3.167 5.333C2.557 5.333 2.086 5.333 1.793 5.04C1.5 4.747 1.5 4.276 1.5 3.667Z\" fill=\"currentColor\"/></g></g></g><g mask=\"url(#d-o3)\"><g><path d=\"M3 8C3 7.39 3 6.919 3.293 6.626C3.586 6.333 4.057 6.333 4.667 6.333L13.334 6.333C13.943 6.333 14.414 6.333 14.707 6.626C15 6.919 15 7.39 15 8L15 8C15 8.609 15 9.08 14.707 9.373C14.414 9.666 13.943 9.666 13.334 9.666L4.667 9.666C4.057 9.666 3.586 9.666 3.293 9.373C3 9.08 3 8.609 3 8Z\" fill=\"currentColor\"/></g></g><g><path opacity=\"0.4\" d=\"M1 12.334C1 11.724 1 11.253 1.293 10.96C1.586 10.667 2.057 10.667 2.667 10.667L12.334 10.667C12.943 10.667 13.414 10.667 13.707 10.96C14 11.253 14 11.724 14 12.334L14 12.334C14 12.943 14 13.414 13.707 13.707C13.414 14 12.943 14 12.334 14L2.667 14C2.057 14 1.586 14 1.293 13.707C1 13.414 1 12.943 1 12.334Z\" fill=\"currentColor\"/></g><g><g clip-path=\"url(#d-c4)\"><path d=\"M1 12.334C1 11.724 1 11.253 1.293 10.96C1.586 10.667 2.057 10.667 2.667 10.667L12.334 10.667C12.943 10.667 13.414 10.667 13.707 10.96C14 11.253 14 11.724 14 12.334L14 12.334C14 12.943 14 13.414 13.707 13.707C13.414 14 12.943 14 12.334 14L2.667 14C2.057 14 1.586 14 1.293 13.707C1 13.414 1 12.943 1 12.334Z\" fill=\"currentColor\"/></g></g></g>",
      recall: "<defs><mask id=\"d-x0\" maskUnits=\"userSpaceOnUse\" x=\"-2\" y=\"-2\" width=\"20\" height=\"20\"><rect x=\"-2\" y=\"-2\" width=\"20\" height=\"20\" fill=\"#fff\"/><path d=\"M8 4A4 4 0 1 1 16 4A4 4 0 1 1 8 4Z\" fill=\"#000\"/></mask><mask id=\"d-g1\" maskUnits=\"userSpaceOnUse\" x=\"-2\" y=\"-2\" width=\"20\" height=\"20\"><rect x=\"-2\" y=\"-2\" width=\"20\" height=\"20\" fill=\"#fff\"/><g><path d=\"M1 6.75A5.75 5.75 0 1 1 12.5 6.75A5.75 5.75 0 1 1 1 6.75Z\" fill=\"#000\" stroke=\"#000\" stroke-width=\"2\" stroke-linejoin=\"round\"/></g></mask><mask id=\"d-x1\" maskUnits=\"userSpaceOnUse\" x=\"-2\" y=\"-2\" width=\"20\" height=\"20\"><rect x=\"-2\" y=\"-2\" width=\"20\" height=\"20\" fill=\"#fff\"/><path d=\"M8 4A4 4 0 1 1 16 4A4 4 0 1 1 8 4Z\" fill=\"#000\"/></mask><mask id=\"d-o1\" maskUnits=\"userSpaceOnUse\" x=\"-2\" y=\"-2\" width=\"20\" height=\"20\"><rect x=\"-2\" y=\"-2\" width=\"20\" height=\"20\" fill=\"#fff\"/><g mask=\"url(#d-x1)\"><path d=\"M1 6.75A5.75 5.75 0 1 1 12.5 6.75A5.75 5.75 0 1 1 1 6.75Z\" fill=\"#000\"/></g></mask></defs><g><g mask=\"url(#d-o1)\"><g mask=\"url(#d-g1)\"><g><g mask=\"url(#d-x0)\"><path d=\"M10.379 10.379C10.867 9.891 11.658 9.891 12.146 10.379L14.621 12.854C15.109 13.342 15.109 14.133 14.621 14.621L14.621 14.621C14.133 15.109 13.342 15.109 12.854 14.621L10.379 12.146C9.891 11.658 9.891 10.867 10.379 10.379Z\" fill=\"currentColor\"/></g></g></g></g><g><g mask=\"url(#d-x1)\"><path opacity=\"0.4\" d=\"M1 6.75A5.75 5.75 0 1 1 12.5 6.75A5.75 5.75 0 1 1 1 6.75Z\" fill=\"currentColor\"/></g></g><g><path d=\"M11.503 1.559A0.5 0.5 0 0 1 12.497 1.559A1.75 1.75 0 0 0 14.441 3.503A0.5 0.5 0 0 1 14.441 4.497A1.75 1.75 0 0 0 12.497 6.441A0.5 0.5 0 0 1 11.503 6.441A1.75 1.75 0 0 0 9.559 4.497A0.5 0.5 0 0 1 9.559 3.503A1.75 1.75 0 0 0 11.503 1.559Z\" fill=\"currentColor\"/></g></g>",
      cards: "<g transform=\"translate(8 8) scale(1.083) translate(-8 -8)\"><g><g><path opacity=\"0.4\" d=\"M2 5.6C2 4.114 2 3.172 2.586 2.586C3.172 2 4.114 2 5.6 2L5.7 2C6.443 2 6.914 2 7.207 2.293C7.5 2.586 7.5 3.057 7.5 3.8L7.5 5.7C7.5 6.443 7.5 6.914 7.207 7.207C6.914 7.5 6.443 7.5 5.7 7.5L3.8 7.5C3.057 7.5 2.586 7.5 2.293 7.207C2 6.914 2 6.443 2 5.7ZM8.5 3.8C8.5 3.057 8.5 2.586 8.793 2.293C9.086 2 9.557 2 10.3 2L10.4 2C11.886 2 12.828 2 13.414 2.586C14 3.172 14 4.114 14 5.6L14 5.7C14 6.443 14 6.914 13.707 7.207C13.414 7.5 12.943 7.5 12.2 7.5L10.3 7.5C9.557 7.5 9.086 7.5 8.793 7.207C8.5 6.914 8.5 6.443 8.5 5.7ZM8.5 10.3C8.5 9.557 8.5 9.086 8.793 8.793C9.086 8.5 9.557 8.5 10.3 8.5L12.2 8.5C12.943 8.5 13.414 8.5 13.707 8.793C14 9.086 14 9.557 14 10.3L14 10.4C14 11.886 14 12.828 13.414 13.414C12.828 14 11.886 14 10.4 14L10.3 14C9.557 14 9.086 14 8.793 13.707C8.5 13.414 8.5 12.943 8.5 12.2ZM2 10.3C2 9.557 2 9.086 2.293 8.793C2.586 8.5 3.057 8.5 3.8 8.5L5.7 8.5C6.443 8.5 6.914 8.5 7.207 8.793C7.5 9.086 7.5 9.557 7.5 10.3L7.5 12.2C7.5 12.943 7.5 13.414 7.207 13.707C6.914 14 6.443 14 5.7 14L5.6 14C4.114 14 3.172 14 2.586 13.414C2 12.828 2 11.886 2 10.4Z\" fill=\"currentColor\"/></g><g><path d=\"M2 5.6C2 4.114 2 3.172 2.586 2.586C3.172 2 4.114 2 5.6 2L5.7 2C6.443 2 6.914 2 7.207 2.293C7.5 2.586 7.5 3.057 7.5 3.8L7.5 5.7C7.5 6.443 7.5 6.914 7.207 7.207C6.914 7.5 6.443 7.5 5.7 7.5L3.8 7.5C3.057 7.5 2.586 7.5 2.293 7.207C2 6.914 2 6.443 2 5.7Z\" fill=\"currentColor\"/></g></g></g>",
      settings: "<g><g><path opacity=\"0.4\" d=\"M2.75 8A5.25 5.25 0 1 1 13.25 8A5.25 5.25 0 1 1 2.75 8ZM12.2 8C12.2 7.493 12.2 7.139 12.42 6.92C12.639 6.7 12.993 6.7 13.5 6.7L13.7 6.7C14.207 6.7 14.561 6.7 14.78 6.92C15 7.139 15 7.493 15 8L15 8C15 8.507 15 8.861 14.78 9.08C14.561 9.3 14.207 9.3 13.7 9.3L13.5 9.3C12.993 9.3 12.639 9.3 12.42 9.08C12.2 8.861 12.2 8.507 12.2 8ZM10.97 10.97C11.329 10.611 11.578 10.361 11.889 10.361C12.2 10.361 12.45 10.611 12.808 10.97L12.95 11.111C13.308 11.47 13.558 11.72 13.558 12.031C13.558 12.341 13.308 12.591 12.95 12.95L12.95 12.95C12.591 13.308 12.341 13.558 12.031 13.558C11.72 13.558 11.47 13.308 11.111 12.95L10.97 12.808C10.611 12.45 10.361 12.2 10.361 11.889C10.361 11.578 10.611 11.329 10.97 10.97ZM8 12.2C8.507 12.2 8.861 12.2 9.08 12.42C9.3 12.639 9.3 12.993 9.3 13.5L9.3 13.7C9.3 14.207 9.3 14.561 9.08 14.78C8.861 15 8.507 15 8 15L8 15C7.493 15 7.139 15 6.92 14.78C6.7 14.561 6.7 14.207 6.7 13.7L6.7 13.5C6.7 12.993 6.7 12.639 6.92 12.42C7.139 12.2 7.493 12.2 8 12.2ZM5.03 10.97C5.389 11.329 5.639 11.578 5.639 11.889C5.639 12.2 5.389 12.45 5.03 12.808L4.889 12.95C4.53 13.308 4.28 13.558 3.969 13.558C3.659 13.558 3.409 13.308 3.05 12.95L3.05 12.95C2.692 12.591 2.442 12.341 2.442 12.031C2.442 11.72 2.692 11.47 3.05 11.111L3.192 10.97C3.55 10.611 3.8 10.361 4.111 10.361C4.422 10.361 4.671 10.611 5.03 10.97ZM3.8 8C3.8 8.507 3.8 8.861 3.58 9.08C3.361 9.3 3.007 9.3 2.5 9.3L2.3 9.3C1.793 9.3 1.439 9.3 1.22 9.08C1 8.861 1 8.507 1 8L1 8C1 7.493 1 7.139 1.22 6.92C1.439 6.7 1.793 6.7 2.3 6.7L2.5 6.7C3.007 6.7 3.361 6.7 3.58 6.92C3.8 7.139 3.8 7.493 3.8 8ZM5.03 5.03C4.671 5.389 4.422 5.639 4.111 5.639C3.8 5.639 3.55 5.389 3.192 5.03L3.05 4.889C2.692 4.53 2.442 4.28 2.442 3.969C2.442 3.659 2.692 3.409 3.05 3.05L3.05 3.05C3.409 2.692 3.659 2.442 3.969 2.442C4.28 2.442 4.53 2.692 4.889 3.05L5.03 3.192C5.389 3.55 5.639 3.8 5.639 4.111C5.639 4.422 5.389 4.671 5.03 5.03ZM8 3.8C7.493 3.8 7.139 3.8 6.92 3.58C6.7 3.361 6.7 3.007 6.7 2.5L6.7 2.3C6.7 1.793 6.7 1.439 6.92 1.22C7.139 1 7.493 1 8 1L8 1C8.507 1 8.861 1 9.08 1.22C9.3 1.439 9.3 1.793 9.3 2.3L9.3 2.5C9.3 3.007 9.3 3.361 9.08 3.58C8.861 3.8 8.507 3.8 8 3.8ZM10.97 5.03C10.611 4.671 10.361 4.422 10.361 4.111C10.361 3.8 10.611 3.55 10.97 3.192L11.111 3.05C11.47 2.692 11.72 2.442 12.031 2.442C12.341 2.442 12.591 2.692 12.95 3.05L12.95 3.05C13.308 3.409 13.558 3.659 13.558 3.969C13.558 4.28 13.308 4.53 12.95 4.889L12.808 5.03C12.45 5.389 12.2 5.639 11.889 5.639C11.578 5.639 11.329 5.389 10.97 5.03Z\" fill=\"currentColor\"/></g><g><path d=\"M5.75 8A2.25 2.25 0 1 1 10.25 8A2.25 2.25 0 1 1 5.75 8Z\" fill=\"currentColor\"/></g></g>"
    };
    function layeredIcon(name, size, instance) {
      var artwork = LAYERED_ICONS[name].replace(/(id="|url\(#)(d-)/g, "$1sm-" + instance + "-" + name + "-$2");
      return h("svg", { viewBox: "0 0 16 16", width: size, height: size, fill: "none", "aria-hidden": true, focusable: false,
        dangerouslySetInnerHTML: { __html: artwork } });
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
        // Keep the whole image: scale the long edge down to the cap and never crop,
        // so portrait and landscape uploads both survive to the card frame.
        for (var longEdge of [512, 384]) {
          var scale = Math.min(1, longEdge / Math.max(bitmap.width, bitmap.height));
          canvas.width = Math.max(1, Math.round(bitmap.width * scale));
          canvas.height = Math.max(1, Math.round(bitmap.height * scale));
          drawing.fillStyle = "#f7f4ed";
          drawing.fillRect(0, 0, canvas.width, canvas.height);
          drawing.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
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

    function reservedCardName(name) {
      var value = String(name || "").trim();
      var normalized = value.replace(/[\\/:*?"<>|]/g, "_").replace(/[. ]+$/g, "").slice(0, 64);
      return value.toLowerCase() === "global" || normalized.toLowerCase() === "global";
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
      var [sectionKey, setSectionKey] = react.useState("personas");
      var [showSettings, setShowSettings] = react.useState(false);
      var [themeJson, setThemeJson] = react.useState("");
      var [themeError, setThemeError] = react.useState("");
      var [copyStatus, setCopyStatus] = react.useState("");
      var promptFallback = react.useRef(null);
      var [query, setQuery] = react.useState("");
      var [readingCover, setReadingCover] = react.useState(false);
      var coverInput = react.useRef(null);
      var coverRead = react.useRef(null);
      var editorTitle = react.useRef(null);
      var iconInstance = react.useRef(null);
      if (iconInstance.current === null) iconInstance.current = ++libraryInstanceCount;
      var newButton = react.useRef(null);
      var editorTrigger = react.useRef(null);
      var focusIntent = react.useRef(null);
      var [memDraft, setMemDraft] = react.useState({});
      var [skipDraft, setSkipDraft] = react.useState(null);
      var [templatesDraft, setTemplatesDraft] = react.useState(null);
      var memoryDirty = Object.keys(memDraft).length > 0 || skipDraft !== null || templatesDraft !== null;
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
        if (copyStatus === "themeCopyFailed") promptFallback.current?.select();
      }, [copyStatus]);

      react.useEffect(function () {
        if (focusIntent.current === "editor") editorTitle.current?.focus();
        if (focusIntent.current === "shelf") {
          var trigger = editorTrigger.current;
          (trigger?.isConnected && trigger.offsetParent ? trigger : newButton.current)?.focus();
        }
        focusIntent.current = null;
      });

      if (snapshot.status === "unavailable") {
        return h("p", { className: "__sm_unavailable" }, t("unavailable"));
      }
      if (!ready) return h("p", { className: "__sm_status" }, t("loading"));

      var value = snapshot.value;
      var appearance = readAppearance(value.appearance);
      var cardLayout = value.cardLayout === "portrait" ? "portrait" : "landscape";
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
          if (!cardKey && (name === "none" || reservedCardName(name) || Object.hasOwn(latestCards, name))) throw cardError("libraryCardExists");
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
          else if (f.type === "text") out[f.key] = String(cur);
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
          out[f.key] = f.type === "checkbox" ? Boolean(cur) : f.type === "select" || f.type === "text" ? String(cur) : Number(cur);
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
        return h("section", { className: "sm-library-shelf sm-main-column", hidden: editing, "aria-label": t("libraryCards") },
          cardNames.length ? h("div", { className: "sm-library-tools" },
            h("label", { className: "sm-library-search" }, icon("search", 16),
              h("input", { type: "search", value: query, "aria-label": t("librarySearch"), placeholder: t("librarySearch"),
                onChange: function (event) { setQuery(event.target.value); } })),
            h("p", { className: "sm-subtle", "aria-live": "polite" }, search ? t("libraryCount", { count: visibleCards.length }) : "")) : null,
          visibleCards.length ? h("ul", { className: "sm-gallery" }, visibleCards.map(function (name) {
            var preview = cards[name].split(/\r?\n/).find(function (line) { return line.trim(); });
            return h("li", { key: name },
              h("button", { type: "button", className: "sm-card", disabled: busy || readingCover,
                "aria-label": name === active ? name + " · " + t("libraryDefault") : name,
                onClick: function (event) { onEditCard(name, event); } },
                h("span", { className: "sm-card-plate" }, coverArt(name, value.cardCovers?.[name])),
                h("span", { className: "sm-card-copy" },
                  h("span", { className: "sm-card-name", title: name }, name),
                  name === active ? defaultLabel() : null,
                  preview ? h("span", { className: "sm-card-preview" }, preview.trim()) : null)));
          })) : h("div", { className: "sm-library-empty" }, layeredIcon("cards", 29),
            h("p", null, t(cardNames.length ? "libraryNoMatches" : "libraryNoCards")))
        );
      }

      function defaultLabel() {
        return h("span", { className: "sm-card-default" }, icon("check", 13), t("libraryDefault"));
      }

      function renderLibraryRail() {
        return h("aside", { className: "sm-library-rail", hidden: editing, "aria-label": t("libraryDefault") },
          h("h2", null, t("libraryDefault")),
          Object.hasOwn(cards, active)
            ? h("button", { type: "button", className: "sm-rail-role", title: active, disabled: busy || readingCover,
                onClick: function (event) { onEditCard(active, event); } },
                coverArt(active, value.cardCovers?.[active]), h("span", null, active), icon("right", 18))
            : h("p", { className: "sm-subtle sm-rail-none" }, t("noneOption")),
          h("p", { className: "sm-subtle" }, t("libraryDefaultContext")));
      }

      function renderEditor() {
        if (!editing) return null;
        var exists = Object.hasOwn(cards, cardKey);
        return h("form", { key: cardKey || "\u0000new", className: "sm-library-editor", "aria-label": exists ? cardKey : t("libraryNew"), onKeyDown: function (event) {
          if (event.key === "Escape" && !event.defaultPrevented && !busy && !readingCover) { event.preventDefault(); closeEditor(); }
        }, onSubmit: function (event) {
          event.preventDefault();
          if (!locked && dirty) onSaveCard();
        } },
          h("div", { className: "sm-editor-main sm-main-column" },
            h("header", { className: "sm-editor-identity" },
              h("button", { type: "button", className: "sm-button sm-editor-close", onClick: closeEditor, disabled: busy || readingCover }, icon("back", 15), t("libraryClose")),
              h(props.panel ? "h1" : "h2", { className: "sm-page-title", ref: editorTitle, tabIndex: -1 }, exists ? cardKey : t("libraryNew")),
              exists && cardKey === active ? defaultLabel() : null),
            !cardKey ? h("label", { className: "sm-editor-field" }, t("cardName"),
              h("input", { type: "text", value: card.name, disabled: locked, placeholder: t("cardNamePlaceholder"),
                onChange: function (event) { changeCard("name", event.target.value); } })) : null,
            h("label", { className: "sm-editor-field" }, t("cardContent"),
              h("textarea", { value: card.content, disabled: locked, spellCheck: false,
                onChange: function (event) { changeCard("content", event.target.value); } }),
              h("span", { className: "sm-subtle" }, t("cardContentHint"))),
            h("div", { className: "sm-editor-section" },
              h("label", { className: "sm-editor-memory" }, t("cardMemoryLabel"), h("input", { className: "sm-check", type: "checkbox", checked: card.memory, disabled: locked,
                onChange: function (event) { changeCard("memory", event.target.checked); } })),
              h("p", { className: "sm-subtle" }, t("cardMemoryHint")))),
          h("div", { className: "sm-editor-rail" },
            h("h2", null, t("libraryCover")),
            coverArt(card.name, card.cover),
            h("fieldset", { className: "sm-editor-covers", "aria-label": t("libraryCover"), disabled: locked },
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
            exists ? h("div", { className: "sm-editor-secondary" },
              cardKey !== active ? h("button", { type: "button", className: "sm-button", disabled: locked || dirty, onClick: function () { onSetActive(cardKey); } }, t("setDefault")) : null,
              h("button", { type: "button", className: "sm-button is-danger is-text", disabled: locked || dirty, onClick: function () { onDeleteCard(cardKey); } }, t("deleteCard"))) : null),
          h("div", { className: "sm-editor-actions sm-main-column", role: "group", "aria-label": t("libraryEdit") },
            h("div", { className: "sm-actions-row" },
              h("button", { type: "submit", className: "sm-button is-primary", disabled: locked || !dirty }, t("saveCard")),
              h("button", { type: "button", className: "sm-button", disabled: !dirty || busy || readingCover,
                onClick: function () {
                  focusIntent.current = "editor";
                  setCardDraft({});
                  setNotice0();
                } }, t("libraryReset"))),
            saveState(),
            renderFeedback(false))
        );
      }

      // Keep the result next to the save action even while the document scrolls.
      function saveState() {
        var conflict = error && /^libraryCard(Changed|Exists)$/.test(error.detailKey || "");
        var state = busy ? "saving" : conflict ? "conflict" : error ? "failed" : notice?.key === "saved" ? "saved" : dirty ? "dirty" : "idle";
        var text = { saving: t("saving"), conflict: t("librarySaveConflict"), failed: t("librarySaveFailed"), saved: t("saved"), dirty: t("libraryDirty"), idle: "" }[state];
        var mark = state === "saved" ? icon("check", 14) : state === "failed" || state === "conflict" ? icon("alert", 14) : state === "saving" ? h("span", { className: "sm-save-spin", "aria-hidden": true }) : null;
        return h("span", { className: "sm-save-state", "data-state": state, role: "status" }, mark, h("span", null, readingCover ? t("libraryCoverProcessing") : text));
      }

      function renderFeedback(showStatus) {
        return h("div", { className: "sm-feedback" },
          showStatus ? h("span", { role: "status" }, busy ? t("saving") : messageText(t, notice) || (memoryDirty ? t("libraryDirty") : "")) : null,
          error ? h("span", { role: "alert" }, messageText(t, error)) : null);
      }

      function settingRow(key, label, hint, control, toggle) {
        return h("label", { key: key, className: "sm-setting-row" + (toggle ? " sm-setting-switch" : "") },
          h("span", { className: "sm-setting-copy" }, h("span", { className: "sm-setting-label" }, label),
            hint ? h("span", { className: "sm-subtle" }, hint) : null),
          control);
      }

      function settingGroup(title, hint, ...rows) {
        return h("section", { className: "sm-setting-group" }, h("h2", null, title),
          hint ? h("p", { className: "sm-subtle" }, hint) : null, ...rows.flat());
      }

      function renderMemoryFields(group) {
        return MEMORY_FIELDS.filter(function (field) { return field.group === group; }).map(function (field) {
          var onChange = function (event) { setMemField(field, field.type === "checkbox" ? event.target.checked : event.target.value); };
          var control = field.type === "select"
            ? h("select", { className: "sm-setting-control", value: memDraftValue(field), onChange: onChange },
                field.options.map(function (option) { return h("option", { key: option[0], value: option[0] }, t(option[1])); }))
            : field.type === "checkbox"
              ? h("input", { className: "sm-check", type: "checkbox", checked: Boolean(memDraftValue(field)), onChange: onChange })
              : field.type === "text"
                ? h("input", { className: "sm-setting-control", type: "text", value: memDraftValue(field), placeholder: "$DSH_HOME/soul-md/memory", onChange: onChange })
              : h("input", { className: "sm-setting-control", type: "number", min: 1, max: field.max, step: 1, value: memDraftValue(field), onChange: onChange });
          return settingRow(field.key, t(field.label), field.hint ? t(field.hint) : null, control, field.type === "checkbox");
        });
      }

      function selectTheme(selection) {
        runWrite(function () {
          var latest = readAppearance(scope.getSnapshot().value?.appearance);
          if (selection.startsWith("custom:") && !latest.themes.some(function (theme) { return "custom:" + theme.name === selection; })) {
            throw cardError("themeMissing");
          }
          return [{ op: "set", path: ["appearance"], value: { selection: selection, themes: latest.themes } }];
        });
      }

      function importTheme() {
        var theme;
        try { theme = JSON.parse(themeJson); } catch { /* malformed JSON is reported below */ }
        if (!validTheme(theme)) { setThemeError("themeInvalid"); return; }
        setThemeError("");
        runWrite(function () {
          var latest = readAppearance(scope.getSnapshot().value?.appearance);
          if (latest.themes.some(function (saved) { return saved.name === theme.name; })) throw cardError("themeDuplicate");
          if (latest.themes.length >= THEME_LIMIT) throw cardError("themeLimit");
          return [{ op: "set", path: ["appearance"], value: {
            selection: "custom:" + theme.name, themes: latest.themes.concat(theme)
          } }];
        }, function () { setThemeJson(""); });
      }

      function themeExample() {
        return JSON.stringify({ version: 1, name: t("themeExampleName"), base: "light", colors: { primary: "#315846" } });
      }

      function renderAppearance() {
        var example = themeExample();
        var prompt = t("themeAgentPrompt", { example: example });
        return [
          settingGroup(t("cardLayout"), t("cardLayoutHint"),
            settingRow("cardLayout", t("cardLayoutChoice"), null,
              h("select", { className: "sm-setting-control", value: cardLayout, disabled: busy,
                onChange: function (event) {
                  runWrite([{ op: "set", path: ["cardLayout"], value: event.target.value }]);
                } },
                h("option", { value: "landscape" }, t("cardLayoutLandscape")),
                h("option", { value: "portrait" }, t("cardLayoutPortrait"))))),
          settingGroup(t("themeTitle"), t("themeScope"),
            settingRow("theme", t("themeChoice"), null,
              h("select", { className: "sm-setting-control", value: appearance.selection,
                onChange: function (event) { selectTheme(event.target.value); } },
                h("option", { value: "host" }, t("themeHost")),
                h("option", { value: "light" }, t("themeLight")),
                h("option", { value: "dark" }, t("themeDark")),
                appearance.themes.map(function (theme) { return h("option", { key: theme.name, value: "custom:" + theme.name }, theme.name); }))),
            value.appearance?.selection?.startsWith?.("custom:") && !appearance.selected
              ? h("p", { className: "sm-subtle" }, t("themeMissing")) : null,
            h("ul", { className: "sm-theme-swatch-list", "aria-label": t("themePalette") },
              Object.entries(THEME_TOKENS).map(function ([token, [property, label]]) {
                return h("li", { key: token }, h("span", { className: "sm-theme-swatch", role: "img", "aria-label": t(label),
                  title: t(label), style: { backgroundColor: "var(" + property + ")" } }));
              }))),
          settingGroup(t("themeImportTitle"), null,
            h("div", { className: "sm-theme-form" },
              h("label", { className: "sm-editor-field" }, t("themeJson"),
                h("textarea", { className: "sm-theme-json", value: themeJson, maxLength: 8192, placeholder: example,
                  spellCheck: false, "aria-invalid": themeError ? true : undefined,
                  onChange: function (event) { setThemeJson(event.target.value); setThemeError(""); setNotice0(); } })),
              themeError ? h("p", { className: "sm-feedback", role: "alert" }, t(themeError)) : null,
              h("div", null, h("button", { className: "sm-button is-primary", type: "button", disabled: !themeJson.trim(), onClick: importTheme }, t("themeImport")))),
            h("div", { className: "sm-theme-prompt" },
              h("button", { className: "sm-button", type: "button", onClick: async function () {
                try {
                  await navigator.clipboard.writeText(prompt);
                  setCopyStatus("themeCopied");
                } catch {
                  setCopyStatus("themeCopyFailed");
                }
              } }, t("themeCopy")),
              copyStatus ? h("p", { className: "sm-subtle", role: "status" }, t(copyStatus)) : null,
              copyStatus === "themeCopyFailed" ? h("textarea", { ref: promptFallback, className: "sm-theme-json", "aria-label": t("themePromptLabel"), readOnly: true, value: prompt }) : null))
        ];
      }

      function renderSettings() {
        var cardOptions = cardNames.map(function (name) { return h("option", { key: name, value: name }, name); });
        var memorySection = ["memory", "recall", "limits"].includes(sectionKey);
        function showSection(key, ...groups) {
          return h("div", { className: "sm-settings-content", hidden: sectionKey !== key }, ...groups);
        }
        return h("div", { className: "sm-library-settings", hidden: !showSettings },
          h("label", { className: "sm-settings-picker sm-main-column" }, h("span", null, t("librarySettingsCategories")),
            h("select", { value: sectionKey, onChange: function (event) { setSectionKey(event.target.value); } },
              SETTINGS_SECTIONS.map(function (section) { return h("option", { key: section[0], value: section[0] }, t(section[1])); }))),
          h("fieldset", { className: "sm-settings-fields sm-main-column", disabled: locked, "aria-label": t("librarySettings") },
            showSection("personas",
              settingGroup(t("libraryDefault"), null,
                settingRow("active", t("librarySettingsNewSessions"), t("libraryDefaultContext"),
                  h("select", { className: "sm-setting-control", value: active || "", disabled: busy, onChange: function (event) {
                    var name = event.target.value;
                    if (!name) runWrite([{ op: "unset", path: ["active"] }]);
                    else onSetActive(name);
                  } }, h("option", { value: "" }, t("noneOption")), cardOptions))),
              settingGroup(t("librarySettingsSessions"), null,
                settingRow("switcher", t("showPersonaSwitcher"), t("showPersonaSwitcherHint"),
                  h("input", { className: "sm-check", type: "checkbox", checked: switcherDraft !== null ? switcherDraft : value.showPersonaSwitcher !== false, disabled: busy, onChange: function (event) {
                    if (writePending.current) return;
                    var checked = event.target.checked;
                    setSwitcherDraft(checked);
                    runWrite([{ op: "set", path: ["showPersonaSwitcher"], value: checked }], function () { setSwitcherDraft(null); });
                  } }), true))),
            showSection("workspaces",
              settingGroup(t("librarySettingsWorkspaces"), t("wsHint"),
                wsList.length ? wsList.map(function (ws) {
                  var current = wsMap[ws.path] || "";
                  if (current && current !== "none" && !(current in cards)) current = "";
                  return settingRow(ws.path, ws.title || ws.path, ws.title && ws.title !== ws.path ? ws.path : null,
                    h("select", { className: "sm-setting-control", value: current, disabled: busy, onChange: function (event) { onWsChange(ws.path, event.target.value); } },
                      h("option", { value: "" }, t("wsFollow")), h("option", { value: "none" }, t("noneOption")), cardOptions));
                }) : h("p", { className: "sm-subtle" }, t("wsEmpty")))),
            showSection("memory",
              settingGroup(t("librarySettingsMemory"), null, renderMemoryFields("memory")),
              settingGroup(t("librarySettingsPrompts"), null,
                settingRow("skip", t("fieldSkipSubagents"), t("skipSubagentsHint"),
                  h("input", { className: "sm-check", type: "checkbox", checked: skipValue(), onChange: function (event) { setSkipDraft(event.target.checked); setNotice0(); } }), true),
                settingRow("templates", t("fieldAllowTemplates"), t("allowTemplatesHint"),
                  h("input", { className: "sm-check", type: "checkbox", checked: templatesValue(), onChange: function (event) { setTemplatesDraft(event.target.checked); setNotice0(); } }), true))),
            showSection("recall", settingGroup(t("librarySettingsRecall"), null, renderMemoryFields("recall"))),
            showSection("limits", settingGroup(t("librarySettingsLimits"), null, renderMemoryFields("limits"))),
            sectionKey === "appearance" ? showSection("appearance", ...renderAppearance()) : null,
            h("div", { className: "sm-settings-footer" },
              memorySection || memoryDirty ? h("button", { type: "button", className: "sm-button is-primary", onClick: onSaveMemory, disabled: busy }, t("save")) : null,
              renderFeedback(true))),
          h("aside", { className: "sm-settings-rail", "aria-label": t("librarySettingsCategories") },
            h("nav", { className: "sm-settings-nav", "aria-label": t("librarySettingsCategories") },
              h("h2", null, t("librarySettingsCategories")),
              h("ul", null, SETTINGS_SECTIONS.map(function (section) {
                var [key, label, description, artwork] = section;
                return h("li", { key: key },
                  h("button", { type: "button", className: "sm-category", "data-category": key, "aria-current": sectionKey === key ? "true" : undefined,
                    onClick: function () { setSectionKey(key); } },
                    layeredIcon(artwork, 34, iconInstance.current), h("span", null, h("span", { className: "sm-category-name" }, t(label)), h("span", { className: "sm-subtle" }, t(description)))));
              })))));
      }

      return h("section", { className: "sm-library " + (props.panel ? "is-panel" : "is-embedded"), "aria-label": t("libraryTitle"),
        "data-card-layout": cardLayout, "data-theme": appearance.selected?.base || appearance.selection, style: themeProperties(appearance.selected) },
        h("div", { className: "sm-library-inner" },
          h("header", { className: "sm-library-head sm-main-column" },
            h("div", { className: "sm-page-tools" },
              h("nav", { className: "sm-library-nav", "aria-label": t("libraryTitle"), "data-view": showSettings ? "settings" : "cards" },
                h("span", { className: "sm-library-nav-pill", "aria-hidden": true }),
                h("button", { type: "button", "aria-pressed": !showSettings, onClick: function () { setShowSettings(false); setNotice0(); } }, t("libraryCards")),
                h("button", { type: "button", "aria-pressed": showSettings, onClick: function () { setShowSettings(true); setNotice0(); } }, t("librarySettings"))),
              !showSettings && !editing ? h("button", { ref: newButton, type: "button", className: "sm-button is-primary", disabled: locked,
                onClick: function (event) { onEditCard("", event); } }, icon("plus", 16), t("libraryNew")) : null),
            showSettings || !editing ? h(props.panel ? "h1" : "h2", { className: "sm-page-title" }, t(showSettings ? "librarySettings" : "libraryTitle")) : null,
            !showSettings && !editing && cardNames.length ? h("p", { className: "sm-subtle" }, t("libraryCount", { count: cardNames.length })) : null),
          h("div", { className: "sm-library-body", hidden: showSettings }, renderShelf(), renderLibraryRail(), renderEditor()),
          renderSettings()));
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
      ctx.effect(function () { return ctx.locale.register(NS, { zh: zh, en: en, ru: ru }); }, "dsh-soul-md: dictionaries");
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

