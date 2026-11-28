// Styles for the "week at a glance" dashboard block.
// Structure, instruments and interaction behaviour follow the designer block;
// colours and type roles are mapped onto Bloom's tokens.
export const DH4_CSS = `
.dh4{
  --dh4-card:#F8F6EE;
  --dh4-ink:#2D3748;
  --dh4-muted:#5A6474;
  --dh4-off:#CFD9D8;
  --dh4-line:rgba(167,188,189,.5);
  --dh4-tile:linear-gradient(180deg,#E9A9A8,#EDEADB);
  --dh4-ease:cubic-bezier(.23,1,.32,1);
  --dh4-gap:20px;
  --dh4-sans:var(--font-display);
  --dh4-mono:var(--font-body);
  container:dh4-root/inline-size;
  display:block;width:100%;color:var(--dh4-ink);font-family:var(--dh4-mono);-webkit-font-smoothing:antialiased;
}
.dh4 *,.dh4 *::before,.dh4 *::after{box-sizing:border-box}
.dh4-stage{display:grid;gap:22px}

/* header */
.dh4-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}
.dh4-head>div{min-width:0}
.dh4-date{margin:0 0 6px;font-family:var(--dh4-mono);font-size:11px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--dh4-muted)}
.dh4-title{margin:0;font-family:var(--dh4-sans);font-weight:600;font-size:clamp(1.3rem,.95rem+1.4cqi,1.65rem);line-height:1.12;letter-spacing:-.02em;color:var(--dh4-ink);text-wrap:balance}

/* card grid */
.dh4-cards{display:grid;gap:var(--dh4-gap)}
.dh4-kpis{display:grid;gap:var(--dh4-gap);grid-template-columns:1fr}
@container dh4-root (width < 600px){.dh4-kpis{grid-auto-rows:1fr}}
@container dh4-root (width >= 600px){.dh4-kpis{grid-template-columns:1fr 1fr}.dh4-kpi--sleep{grid-column:1/-1}}
@container dh4-root (width >= 900px){
  .dh4-cards{grid-template-columns:repeat(3,1fr)}
  .dh4-cards>.dh4-kpis,.dh4-cards>.dh4-main{display:contents}
  .dh4-kpi--sleep{grid-column:auto}
  .dh4-chart{grid-column:1/3}
  .dh4-recent{grid-column:3}
}

/* KPI cards */
.dh4-kpi{container:dh4-kpi/inline-size;min-width:0;display:flex;align-items:stretch;border:1px solid var(--dh4-line);border-radius:20px;background:var(--dh4-card)}
.dh4-kbody{width:100%;padding:18px}
@container dh4-root (width >= 600px){.dh4-kpi{min-height:172px}.dh4-kbody{padding:20px}}
.dh4-copy{display:flex;flex-direction:column;gap:8px;min-width:0}
.dh4-kpi--sleep .dh4-copy{align-self:stretch}
.dh4-kpi .dh4-strip,.dh4-kpi .dh4-groups{margin-top:auto}
.dh4-kpi--sleep .dh4-note{margin-top:auto}
.dh4-kpi--cycle .dh4-groups+.dh4-note{margin-top:2px}
.dh4-label{margin:0;font-family:var(--dh4-mono);font-size:11px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--dh4-muted)}
.dh4-num{margin:0;font-family:var(--dh4-sans);font-weight:600;font-size:clamp(1.65rem,1.15rem+2.4cqi,2.2rem);line-height:1;letter-spacing:-.03em;white-space:nowrap;font-variant-numeric:tabular-nums}
.dh4-num small{font-family:var(--dh4-mono);font-size:12px;font-weight:500;letter-spacing:0;margin-left:5px;color:var(--dh4-muted)}
.dh4-note{margin:0;font-family:var(--dh4-mono);font-size:12px;line-height:1.35;color:var(--dh4-muted)}

/* sleep radial gauge */
.dh4-kpi--sleep .dh4-kbody{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:100%}
.dh4-gauge{flex:none;position:relative;width:clamp(84px,min(37.3cqi,100cqi - 190px),132px);aspect-ratio:1;margin-block:-4px}
.dh4-gauge svg{display:block;width:100%;height:100%}
.dh4-gauge-pct{position:absolute;inset:0;display:grid;place-items:center;font-family:var(--dh4-sans);font-weight:600;font-size:clamp(14px,5.7cqi,19px);line-height:1}
@container dh4-root (width < 900px){.dh4-kpi--sleep .dh4-gauge{width:96px}}

/* tick strip + grouped ticks */
.dh4-strip{margin:0;display:block}
.dh4-ticks{display:flex;justify-content:space-between;align-items:flex-end;height:calc(2.24px + 6.5px + 8.95px)}
.dh4-tcell{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;width:1.5px;height:100%;flex:none}
.dh4-mark{width:2.24px;height:2.24px;border-radius:50%;flex:none;margin-bottom:6.5px}
.dh4-t{width:1.5px;height:100%;flex:none;border-radius:1px}
.dh4-tcell .dh4-t{height:8.95px}
.dh4-groups{display:flex;align-items:flex-end;gap:6px;height:12px}
.dh4-group{display:flex;align-items:flex-end;gap:2px;height:100%}
.dh4-group .dh4-t{height:8.85px}
.dh4-group .dh4-t.is-major{height:12px}

/* main row */
.dh4-main{display:grid;gap:var(--dh4-gap);grid-template-columns:1fr}
.dh4-card{min-width:0;background:var(--dh4-card);border:1px solid var(--dh4-line);border-radius:24px;padding:22px clamp(16px,2.2cqi,24px)}
.dh4-h3{margin:0;font-family:var(--dh4-sans);font-weight:600;font-size:1.0625rem;line-height:1.2;letter-spacing:-.01em}

/* chart */
.dh4-chart{display:flex;flex-direction:column;min-height:calc(60px + 24px + 190px)}
.dh4-cardhead{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;column-gap:20px;row-gap:4px;min-height:26px}
.dh4-avg{display:inline-block;text-align:right;font-family:var(--dh4-mono);font-size:12px;line-height:1.2;color:var(--dh4-muted);white-space:nowrap}
.dh4-avg b{font-family:var(--dh4-sans);font-weight:600;font-size:15px;line-height:1.2;color:var(--dh4-ink);font-variant-numeric:tabular-nums}
.dh4-plotwrap{flex:1;display:flex;flex-direction:column;padding-top:14px}
.dh4-plot{position:relative;flex:1;min-height:150px;display:grid;grid-template-columns:repeat(7,1fr);column-gap:2.1%;align-items:stretch}
.dh4-goal{position:absolute;left:0;right:0;bottom:var(--dh4-goal);height:1.5px;pointer-events:none;z-index:1}
.dh4-goal::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,var(--dh4-muted) 0 3px,transparent 3px 6px);opacity:.65}
.dh4-goal span{position:absolute;right:0;bottom:5px;font-family:var(--dh4-mono);font-size:11px;line-height:1.2;color:var(--dh4-muted)}
.dh4-col{position:relative;min-width:0;padding:0;border:0;background:none;display:flex;align-items:flex-end;cursor:pointer;font:inherit;color:inherit;border-radius:16px;container-type:inline-size}
.dh4-col:focus-visible{outline:2px solid var(--dh4-ink);outline-offset:3px}
.dh4-col.is-future{cursor:default}
.dh4-col.is-future .dh4-reveal{visibility:hidden}
.dh4-col.is-future .dh4-day-name{opacity:.45}
.dh4-reveal{display:block;width:100%;height:var(--dh4-h);min-height:14px;transform-origin:50% 100%}
.dh4-fill{position:relative;display:block;width:100%;height:100%;overflow:hidden;border-radius:clamp(8px,21.74cqw,18px)}
.dh4-fill::before{content:"";position:absolute;left:0;right:0;bottom:0;height:600px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600'%3E%3Cdefs%3E%3Cpattern id='h' width='9' height='9' patternUnits='userSpaceOnUse' patternTransform='rotate(-40)'%3E%3Crect y='4' width='9' height='1' fill='%232D3748'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='600' height='600' fill='url(%23h)'/%3E%3C/svg%3E") left top/600px 600px no-repeat;pointer-events:none;transition:opacity 180ms var(--dh4-ease)}
.dh4-grad{position:absolute;inset:0;background:linear-gradient(180deg,#6EB1AD 0%,#A7BCBD 116%);opacity:0;transition:opacity 180ms var(--dh4-ease);pointer-events:none}
.dh4-col.is-active .dh4-grad{opacity:1}
.dh4-col.is-active .dh4-fill::before{opacity:0}
.dh4-day{position:absolute;left:0;right:0;top:100%;padding-top:10px;display:grid;justify-items:center;font-family:var(--dh4-mono);font-size:11px;line-height:1.2;color:var(--dh4-muted);white-space:nowrap}
.dh4-day-name{grid-area:1/1;transition:color 180ms var(--dh4-ease)}
.dh4-col.is-active .dh4-day-name{color:var(--dh4-ink);font-weight:600}
.dh4-col.is-today .dh4-day::after{content:"";grid-area:2/1;width:4px;height:4px;margin-top:6px;border-radius:50%;background:var(--dh4-ink)}
.dh4-days{margin-top:10px;height:calc(11px * 1.2 + 6px + 4px)}

/* recent */
.dh4-recent{display:flex;flex-direction:column;justify-content:space-between;gap:18px}
.dh4-list{list-style:none;margin:0;padding:0;display:grid;gap:22px}
.dh4-item{min-width:0}
.dh4-row{display:grid;grid-template-columns:44px 1fr;align-items:center;column-gap:12px;width:100%;margin:0;padding:0;border:0;border-radius:12px;background:none;font:inherit;color:inherit;text-align:left;cursor:pointer;min-width:0}
.dh4-row:focus-visible{outline:2px solid var(--dh4-ink);outline-offset:2px}
.dh4-tile{width:44px;height:44px;border-radius:12px;background:var(--dh4-tile);display:grid;place-items:center;color:var(--dh4-ink);flex:none}
.dh4-tile svg{width:19px;height:19px;display:block}
.dh4-item-body{min-width:0;display:grid;gap:4px}
.dh4-item-title{display:block;font-family:var(--dh4-sans);font-size:15px;font-weight:600;line-height:1.25}
.dh4-item-text{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;overflow:hidden;font-family:var(--dh4-mono);font-size:12px;line-height:1.35;color:var(--dh4-muted)}
.dh4-empty{margin:0;font-family:var(--dh4-mono);font-size:12px;line-height:1.5;color:var(--dh4-muted)}

/* entrance — one pass, never blocks interaction */
@keyframes dh4-fade{from{opacity:0}}
@keyframes dh4-rise8{from{opacity:0;translate:0 8px}}
@keyframes dh4-rise10{from{opacity:0;translate:0 10px}}
@keyframes dh4-rise4{from{opacity:0;translate:0 4px}}
@keyframes dh4-grow{from{opacity:0;scale:1 0}}
.dh4-enter .dh4-date,.dh4-enter .dh4-title{animation:dh4-rise8 350ms var(--dh4-ease) 100ms both}
.dh4-enter .dh4-kpi{animation:dh4-rise10 400ms var(--dh4-ease) both;animation-delay:calc(160ms + var(--dh4-j) * 60ms)}
.dh4-enter .dh4-chart{animation:dh4-rise10 400ms var(--dh4-ease) 330ms both}
.dh4-enter .dh4-recent{animation:dh4-rise10 400ms var(--dh4-ease) 390ms both}
.dh4-enter .dh4-reveal{animation:dh4-grow 400ms var(--dh4-ease) both;animation-delay:calc(440ms + var(--dh4-i) * 40ms)}
.dh4-enter .dh4-item{animation:dh4-rise4 300ms var(--dh4-ease) both;animation-delay:calc(440ms + var(--dh4-j) * 70ms)}
@media (prefers-reduced-motion:reduce){
  .dh4-enter .dh4-date,.dh4-enter .dh4-title,.dh4-enter .dh4-kpi,.dh4-enter .dh4-chart,
  .dh4-enter .dh4-recent,.dh4-enter .dh4-reveal,.dh4-enter .dh4-item{animation-name:dh4-fade;animation-duration:250ms;animation-delay:0ms}
}
`;