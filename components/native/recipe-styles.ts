// The site's own visual recipe, written by the design stage and owned by the
// site's engineer from then on. PageRenderer links it in every page's <head>;
// the platform ships no stylesheet of its own, so the site's look is this
// recipe and the styles its engineer writes. Rules that fetch, execute or
// cover the page are not allowed in it.
//
// Engineering note: the comp draft drew control edges (#3a3428) at ~1.3:1
// against the surfaces they sit on. WCAG 1.4.11 (QA's field-edge-contrast
// check, blocking) needs 3:1, so --edge is raised to #7e715a (3.3:1 on the
// raised surface, 3.6:1 on the card surface, 3.9:1 on the page ground) and
// the old tone stays as --line for real tables' row hairlines. Every other
// token and value below is the comp's.
export const recipeStyles: string = `:root{--background:#14120f;--surface:#1e1b16;--surface-raised:#26221b;--text:#e8e0d0;--text-quiet:#b3aa98;--accent:#c3372e;--accent-ink:#f5eee0;--secondary:#b98a44;--edge:#7e715a;--line:#3a3428;--bad:#e27f6d;--ok:#8fae7c;--band:#1a1712;--ink-deep:#100e0b;--closing-bg:#221310;--radius:6px;--space-1:4px;--space-2:8px;--space-3:12px;--space-4:16px;--space-5:24px;--space-6:32px;--space-7:48px;--space-8:72px;--container:1200px;--measure:72ch;font-family:'Public Sans',system-ui,sans-serif}
*,*::before,*::after{box-sizing:border-box}
html{background:var(--background);color:var(--text);font-size:17px;line-height:1.6}body{margin:0}img{max-width:100%}h1,h2,h3{font-family:'Cinzel',serif;font-weight:700;letter-spacing:.01em;line-height:1.15;text-wrap:balance}p,li,figcaption{text-wrap:pretty}a{color:var(--secondary);text-decoration-thickness:1px;text-underline-offset:3px}a:hover{color:var(--text)}:focus-visible{outline:2px solid var(--secondary);outline-offset:2px}input,select,textarea{background:var(--surface);color:var(--text);border:1px solid var(--edge);border-radius:var(--radius);padding:var(--space-3) var(--space-4);font:inherit;min-height:44px}input:focus,select:focus,textarea:focus{border-color:var(--secondary)}::placeholder{color:var(--text-quiet)}.btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:var(--space-3) var(--space-5);border-radius:var(--radius);font-weight:600;border:1px solid transparent;cursor:pointer}.btn-primary{background:var(--accent);color:var(--accent-ink)}.btn-primary:hover{background:#a92d25}.btn-primary:active{background:#96271f}.btn-primary[aria-disabled='true']{background:var(--surface-raised);color:var(--text-quiet);cursor:not-allowed}.btn-secondary{background:transparent;color:var(--text);border-color:var(--edge)}.btn-secondary:hover{border-color:var(--secondary)}.btn:disabled{opacity:.5;cursor:not-allowed}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}th{text-align:left;font-weight:600;color:var(--text-quiet)}td,th{padding:var(--space-3) var(--space-4);border-bottom:1px solid var(--line)}.stamp{display:inline-block;font-family:'Cinzel',serif;color:var(--secondary);border:1.5px solid var(--secondary);border-radius:2px;padding:2px 10px;font-size:.8rem}.status-ok{color:#8fae7c}.status-pending{color:var(--secondary)}

/* One shared container; nothing touches the screen edge. */
.container{max-width:var(--container);margin-inline:auto;padding-inline:clamp(16px,4vw,32px)}
.container-narrow{max-width:860px;margin-inline:auto}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.skip-link{position:absolute;left:16px;top:-56px;z-index:60;background:var(--surface-raised);color:var(--text);padding:10px 18px;border:1px solid var(--edge);border-radius:var(--radius);transition:top .15s ease}
.skip-link:focus{top:16px}

/* Chrome: a quiet bar and a darker footer, both fill steps of the one umber. */
header.site{background:var(--surface)}
.site-inner{display:flex;align-items:center;gap:var(--space-5);min-height:64px}
.brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none;color:var(--text);padding:8px 0}
.brand .brand-logo{display:block;border-radius:4px}
.wordmark{font-family:'Cinzel',serif;font-weight:700;letter-spacing:.08em;font-size:.95rem}
nav.main{margin-left:auto;display:flex;align-items:center;gap:var(--space-2)}
nav.main a{color:var(--text-quiet);text-decoration:none;font-weight:600;padding:.6rem .85rem;border-radius:var(--radius);display:inline-flex;align-items:center;min-height:44px;border-bottom:2px solid transparent}
nav.main a:hover{color:var(--text);background:var(--surface-raised)}
nav.main a[aria-current='page']{color:var(--secondary);border-bottom-color:var(--secondary)}
.site-footer{background:var(--ink-deep);padding-block:var(--space-7) var(--space-6)}
.foot-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:var(--space-6)}
.foot-col h3{margin:0 0 var(--space-3);font-size:1rem}
.foot-links{list-style:none;margin:0;padding:0;display:grid;gap:var(--space-2)}
.foot-links a{color:var(--text-quiet);text-decoration:none;display:inline-block;padding:6px 0}
.foot-links a:hover{color:var(--text);text-decoration:underline}
.foot-note{margin-top:var(--space-6);color:var(--text-quiet);font-size:.85rem;max-width:80ch}
.foot-note p{margin:0 0 var(--space-2)}
.foot-note p.foot-copy{margin:0}

/* Home hero: official backdrop under the one allowed neutral scrim. */
.hero{position:relative;overflow:hidden}
.bgimg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.45}
.scrim{position:absolute;inset:0;background:linear-gradient(180deg,rgba(12,10,8,.78),rgba(20,18,15,.94))}
.hero-inner{position:relative;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:var(--space-7);align-items:center;padding-block:var(--space-6)}
.hero-copy h1{font-size:clamp(2.1rem,1.3rem + 2.2vw,3rem);margin:0 0 var(--space-4)}
.lede{font-size:1.15rem;color:var(--text-quiet);max-width:60ch;margin:0 0 var(--space-5)}
.cta-row{display:flex;flex-wrap:wrap;gap:var(--space-3)}
.plate{margin:0;border:1.5px solid var(--secondary);border-radius:6px;overflow:hidden;background:var(--surface)}
.plate img{display:block;width:100%;height:auto}
.plate figcaption{padding:8px 12px;font-size:.8rem;color:var(--text-quiet)}

/* Sections: separated by space and tone steps, never by drawn divider lines. */
.section{padding-block:var(--space-7) var(--space-6)}
.section h2{font-size:clamp(1.45rem,1.15rem + .9vw,1.8rem);margin:0 0 var(--space-3)}
.section-lede{color:var(--text-quiet);max-width:72ch;margin:0 0 var(--space-5)}
.facts{padding-block:var(--space-6) var(--space-7)}
.gallery-band{background:var(--band)}

/* The ledger tool: one bounded card, exactly as the comp draws it. */
.toolcard{background:var(--surface);border:1px solid var(--edge);border-radius:6px;padding:20px;animation:settle .2s ease both}
@keyframes settle{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.toolhead{display:flex;justify-content:space-between;align-items:baseline;gap:16px;flex-wrap:wrap;margin:0 0 14px}
.toolhead p{margin:0}
.count{color:var(--text-quiet);font-size:.95rem}
.count strong{color:var(--text)}
.search-row{display:flex;gap:var(--space-3);align-items:center;flex-wrap:wrap}
.search-label{font-weight:600}
.search-input{flex:1 1 260px;min-width:0;background:var(--surface-raised);margin:0}
.search-input[aria-invalid='true']{border-color:var(--bad)}
.clear-btn{background:transparent;color:var(--text-quiet);border:1px solid var(--edge);border-radius:var(--radius);min-height:44px;padding:var(--space-3) var(--space-4);font:inherit;font-weight:600;cursor:pointer}
.clear-btn:hover{color:var(--text);background:var(--surface-raised);border-color:var(--secondary)}
.clear-btn:active{background:#2e2a22}
.hint{color:var(--text-quiet);font-size:.85rem;margin:6px 0 14px}
.field-error{color:var(--bad);font-size:.85rem;margin:6px 0 0}
.empty-note{margin:8px 0 0;padding:10px 14px;font-size:.9rem;color:var(--text);background:var(--surface-raised);border:1px solid var(--edge);border-radius:var(--radius)}
.toolfoot{color:var(--text-quiet);font-size:.85rem;margin:14px 0 0}
table.ledger{font-variant-numeric:tabular-nums}
.ledger th{text-align:left;font-weight:600;color:var(--text-quiet);font-size:.85rem;padding:10px 14px;border-bottom:1px solid var(--line)}
.ledger td{padding:12px 14px;border-bottom:1px solid var(--line);vertical-align:top}
.ledger tbody tr:last-child td{border-bottom:0}
.ledger td.value{color:var(--text)}
.ledger td.fact{font-weight:600}
.row-thumb{display:inline-block;width:72px;height:72px;object-fit:cover;border-radius:4px;margin-right:12px;vertical-align:middle}
.row-mark{margin-right:8px;vertical-align:-2px}
.chip{display:inline-block;border:1px solid var(--secondary);border-radius:2px;color:var(--secondary);font-size:.8rem;padding:1px 8px;white-space:nowrap}
.chip.ok{border-color:var(--ok);color:var(--ok)}
.evid{display:block;font-size:.8rem;color:var(--text-quiet);margin-top:4px}
.evid a{color:var(--secondary)}
.ledger a{text-decoration-thickness:1px;text-underline-offset:3px}
.no-match{display:none;padding:18px 14px;color:var(--text-quiet)}
.no-match.show{display:block}

/* Quick answers, coverage tiles: filled surfaces, no outlines. */
.quick-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--space-4)}
.quick-card{background:var(--surface);border-radius:6px;padding:var(--space-4) var(--space-5)}
.quick-card h3{margin:0 0 var(--space-2);font-size:1.08rem}
.quick-card p{margin:0;color:var(--text-quiet)}
.quick-thumb{display:block;width:160px;height:90px;object-fit:cover;border-radius:4px;margin-top:var(--space-3)}
.cover-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--space-4)}
.cover-tile{background:var(--surface);border-radius:6px;padding:var(--space-4) var(--space-5)}
.cover-tile h3{margin:0 0 var(--space-2);font-size:1.08rem}
.cover-tile p{margin:0;color:var(--text-quiet)}

/* Official captures strip. */
.gallery-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--space-4)}
.tile{margin:0}
.tile img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:6px}
.tile figcaption{font-size:.8rem;color:var(--text-quiet);margin-top:8px;line-height:1.5}

/* Beginner steps beside the sticky verify column. */
.tips-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,360px);gap:var(--space-7);align-items:start}
.steps{display:grid;gap:var(--space-5);margin-top:var(--space-5)}
.step{display:grid;grid-template-columns:auto minmax(0,1fr);gap:var(--space-4)}
.step .n{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border:1.5px solid var(--secondary);border-radius:3px;color:var(--secondary);font-family:'Cinzel',serif;font-weight:700;font-size:.95rem}
.step-body h3{margin:0 0 4px;font-size:1.05rem}
.step-body p{margin:0;color:var(--text-quiet)}
.step-fig{margin:var(--space-3) 0 0}
.step-fig img{display:block;width:320px;max-width:100%;height:auto;border-radius:6px}
.step-fig figcaption{font-size:.8rem;color:var(--text-quiet);margin-top:6px}
.verify-col{background:var(--surface);border-radius:6px;padding:var(--space-5)}
.verify-col h2{font-size:1.3rem;margin:0 0 var(--space-4)}
.verify-list{list-style:none;margin:0;padding:0;display:grid;gap:var(--space-4)}
.verify-list h3{margin:0 0 4px;font-size:1rem}
.verify-list p{margin:0;color:var(--text-quiet);font-size:.95rem}

/* FAQ and the closing band that returns to the ledger. */
.faq-col{max-width:72ch}
.faq-item{margin-top:var(--space-5)}
.faq-item h3{margin:0 0 var(--space-2);font-size:1.08rem}
.faq-item p{margin:0;color:var(--text-quiet)}
.closing{background:var(--closing-bg);padding-block:var(--space-7)}
.closing-inner{display:flex;flex-wrap:wrap;align-items:center;gap:var(--space-6)}
.closing-copy{flex:1 1 380px}
.closing-copy h2{margin:0 0 var(--space-2);font-size:clamp(1.45rem,1.15rem + .9vw,1.8rem)}
.closing-copy p{margin:0;color:var(--text-quiet);max-width:60ch}
.btn-invert{background:var(--text);color:#14120f}
.btn-invert:hover{background:#d9d0bd}
.btn-invert:active{background:#c8bfa9}

/* Inner pages: page head, contact grid, reading-column documents. */
.page-head{max-width:72ch;padding-block:var(--space-6) var(--space-5)}
.page-head h1{font-size:clamp(2rem,1.4rem + 1.6vw,2.6rem);margin:0 0 var(--space-3)}
.page-head .lede{margin:0}
.contact-grid{display:grid;grid-template-columns:minmax(0,560px) minmax(0,1fr);gap:var(--space-7);align-items:start;padding-bottom:var(--space-6)}
.form-card{background:var(--surface);border:1px solid var(--edge);border-radius:6px;padding:clamp(18px,3vw,28px);display:grid;gap:var(--space-4)}
.field{display:grid;gap:6px}
.field label{font-weight:600}
.field textarea{min-height:160px;resize:vertical}
.field select{appearance:none;background-image:url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%228%22 viewBox=%220 0 12 8%22%3E%3Cpath d=%22M1 1l5 5 5-5%22 fill=%22none%22 stroke=%22%23b98a44%22 stroke-width=%222%22/%3E%3C/svg%3E');background-repeat:no-repeat;background-position:right 14px center;padding-right:40px}
.hint-sm{margin:0;color:var(--text-quiet);font-size:.85rem}
.form-status{margin:0;color:var(--text-quiet);min-height:1.2em}
.btn-wide{width:100%}
.aside-col h2{font-size:1.3rem;margin:0 0 var(--space-4)}
.aside-list{list-style:none;margin:0;padding:0;display:grid;gap:var(--space-4)}
.aside-list h3{margin:0 0 4px;font-size:1rem}
.aside-list p{margin:0;color:var(--text-quiet);font-size:.95rem}
.aside-fig{margin:var(--space-5) 0 0}
.aside-fig img{display:block;width:160px;height:160px;object-fit:cover;border-radius:6px}
.quiet-list{list-style:none;margin:0;padding:0;display:grid;gap:var(--space-4)}
.quiet-list h3{margin:0 0 4px;font-size:1rem}
.quiet-list p{margin:0;color:var(--text-quiet)}
.doc{max-width:72ch;margin-inline:auto;padding-block:var(--space-6) var(--space-7)}
.doc h1{font-size:clamp(2rem,1.4rem + 1.4vw,2.5rem);margin:0 0 var(--space-3)}
.doc-meta{color:var(--text-quiet);font-size:.9rem;margin:0 0 var(--space-3)}
.doc-lede{color:var(--text-quiet);font-size:1.1rem;margin:0}
.doc-section{margin-top:var(--space-6)}
.doc-section h2{font-size:1.4rem;margin:0 0 var(--space-3)}
.doc-section p{margin:0}
.doc-item{margin-top:var(--space-4)}
.doc-item h3{margin:0 0 4px;font-size:1.02rem}
.doc-end{margin-top:var(--space-6)}
.doc-end a{display:inline-block;padding:12px 0;font-weight:600}

/* The comp's mobile rules: the ledger re-renders as labelled row cards under
   900px; on phones the hero art steps aside so the ledger starts in the
   upper half of the first screen (recorded design decision, 2026-12-02). */
.field input,.field select,.field textarea{max-width:100%;min-width:0}
.contact-grid{min-width:0}

@media (max-width:900px){
  .hero-inner{grid-template-columns:1fr;gap:var(--space-5);padding-block:var(--space-5) 0}
  .plate{max-width:420px}
  .tips-row{grid-template-columns:1fr;gap:var(--space-6)}
  .contact-grid{grid-template-columns:minmax(0,1fr)}
  .contact-grid>*,.form-card,.field{min-width:0}
  .quick-grid,.cover-grid,.gallery-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ledger th{display:none}
  .ledger tr{display:block;border-bottom:1px solid var(--line);padding-block:10px}
  .ledger tr:last-child{border-bottom:0}
  .ledger td{display:block;border-bottom:0;padding:2px 0}
  .ledger td.fact{font-weight:600;color:var(--text-quiet);font-size:.85rem}
}
@media (max-width:760px){
  .bgimg,.plate{display:none}
  .quick-grid,.cover-grid,.gallery-grid{grid-template-columns:1fr}
  /* Phones: the hero art steps aside (recorded design decision) and the
     search field + both buttons share one row, so the ledger's first
     control lands inside the first screen. */
  .search-row{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:var(--space-2)}
  .search-label{grid-column:1/-1}
  .search-input{grid-column:1}
  .search-row .btn-primary{grid-column:2;white-space:nowrap;padding-inline:var(--space-3)}
  .clear-btn{grid-column:3;white-space:nowrap}
  .closing-inner{flex-direction:column;align-items:flex-start}
  .btn-wide{width:100%}
  .hero-copy h1{font-size:1.45rem;margin-bottom:var(--space-2)}
  .site-inner{min-height:52px}
  .hero-inner{padding-block:var(--space-3) 0;gap:var(--space-2)}
  .lede{font-size:.95rem;line-height:1.5;margin-bottom:var(--space-2)}
  .cta-row{gap:var(--space-2)}
  .cta-row .btn{min-height:40px;padding:var(--space-2) var(--space-3);font-size:.95rem}
  .section{padding-block:var(--space-4) var(--space-5)}
  .section h2{margin-bottom:var(--space-2)}
  .section-lede{margin-bottom:var(--space-3)}
  .toolcard{padding:14px}
  .toolhead{margin-bottom:10px}
}
@media (max-width:380px){
  .search-row{grid-template-columns:minmax(0,1fr) auto}
  .search-input{grid-row:2;grid-column:1}
  .clear-btn{grid-row:2;grid-column:2}
  .search-row .btn-primary{grid-row:3;grid-column:1/-1;width:100%}
}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}`;
