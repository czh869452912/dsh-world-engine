export const movementStyle = `
.dwRunStrip{margin:8px 0}
.dwRun .dwRunRoute{display:flex;gap:18px;align-items:center;max-width:100%;overflow-x:auto;padding:5px 2px 8px;scrollbar-width:thin}
.dwRun .dwRunRoute button{
  border:1px solid currentColor;background:none;position:relative;flex:none;padding:5px 7px;
  display:flex;align-items:center;gap:5px;color:var(--faint);border-radius:2px;font:600 12px/1.25 Consolas,monospace;cursor:pointer
}
.dwRunRoute button+button:before{content:'';position:absolute;right:100%;width:19px;height:1px;pointer-events:none;background:var(--hair,var(--edge))}
.dwRun .dwRunRoute button[data-state=done]{color:var(--mark,#188362)}
.dwRun .dwRunRoute button[data-state=error]{color:var(--danger,#be4d32);border-style:dashed}
.dwRun .dwRunRoute button[aria-pressed=true]{color:var(--live);box-shadow:inset 0 -3px currentColor;background:color-mix(in srgb,currentColor 6%,transparent)}
.dwRunFocus{font-size:12px;color:var(--faint)}
.dwRunFocus button{border:none;background:none;color:var(--live);cursor:pointer;margin-left:8px}
.dwMovement{
  --surface:var(--card);--map:var(--plot);--line:var(--edge);--gridline:var(--mesh);
  --text:var(--ink);--dim:var(--mute);--rise:var(--mark);--fall:var(--danger);--shift:var(--accent);
  --type:var(--mono);container-type:inline-size;border:1px solid var(--line);color:var(--text);background:var(--surface);
  margin:12px 0 14px;font:14px/1.6 system-ui,sans-serif;min-width:0;overflow-wrap:anywhere;isolation:isolate
}
:is(.dwSubmission,.dwChatRun) .dwMovement{
  --surface:var(--paper);--map:color-mix(in srgb,currentColor 3%,var(--surface));--line:var(--hair);
  --gridline:color-mix(in srgb,currentColor 10%,transparent);--dim:var(--quiet);--text:currentColor;
  --rise:color-mix(in srgb,#148975 79%,currentColor);--fall:color-mix(in srgb,#cf5035 78%,currentColor);
  --shift:var(--tone);--type:Consolas,monospace
}
.dwMovement *{box-sizing:border-box}
.dwMovement :is(.dwDeltaHead,.dwDeltaMode,.dwDeltaLegend,.dwDeltaPair,.dwDeltaPage,.dwDeltaNav,.dwDeltaLinks){
  display:flex;align-items:center;flex-wrap:wrap;gap:8px
}
.dwMovement .dwDeltaHead{justify-content:space-between;padding:9px 14px 6px}
.dwMovement .dwDeltaHead b{font:670 14px/1.5 system-ui;border-left:3px solid var(--shift);padding-left:8px}
.dwMovement .dwDeltaHead>span{color:var(--dim);font:12px var(--type)}
.dwMovement .dwDeltaHead .dwDeltaCompare{padding:2px 8px;background:none;border-color:var(--line);font-size:12px;margin-left:auto;color:var(--dim)}
.dwMovement .dwDeltaHead .dwDeltaCompare:is(:hover,[aria-pressed=true]){color:var(--shift);border-color:currentColor}
.dwMovement .dwDeltaMode{padding:0 10px;border-bottom:1px solid var(--line)}
.dwMovement button,.dwTerminal .dwMovement button{cursor:pointer;border:1px solid var(--line);border-radius:1px;
  padding:4px 9px;color:var(--text);background:none;font:13px/1.5 system-ui,sans-serif;white-space:normal;overflow-wrap:anywhere}
.dwMovement button:disabled{opacity:.4;cursor:not-allowed}
.dwMovement .dwDeltaMode>button{border:0;border-bottom:2px solid transparent;color:var(--dim);padding:6px;word-spacing:.65em}
.dwMovement .dwDeltaMode>button[aria-pressed=true]{border-bottom-color:var(--shift);color:var(--shift);font-weight:650}
.dwDeltaMode .dwDeltaPage{gap:5px;font:12px var(--type);margin-left:auto;padding-bottom:4px}
.dwMovement :is(.dwDeltaPage,.dwDeltaNav,.dwChangeFind) button{padding:0;width:26px;height:26px;font-size:17px;line-height:22px}
.dwDeltaPage button svg{display:block;margin:auto}
.dwDeltaPage button[aria-expanded=true]{color:var(--shift);border-color:currentColor}
.dwMovement .dwChangeFind{display:flex;align-items:center;gap:5px;flex-wrap:wrap;padding:6px 9px;border-bottom:1px solid var(--line)}
.dwMovement .dwChangeFind input{flex:1;min-width:94px;border:1px solid var(--line);color:var(--text);background:var(--map);font:13px/1.5 system-ui;padding:4px 6px}
.dwMovement .dwChangeFind input:focus{outline:1px solid var(--shift)}
.dwMovement .dwChangeFind small{font:12px var(--type)}
.dwDeltaLayout{display:grid;grid-template-columns:minmax(0,1fr);align-items:stretch}
.dwDeltaPlot{display:flex;flex-direction:column;justify-content:center;background:var(--map);min-width:0}
.dwDeltaPort{
  position:relative;display:grid;place-items:center;min-width:0;isolation:isolate;flex:1;
  background-image:radial-gradient(circle,var(--gridline) 1px,transparent 1px);background-size:13px 13px
}
.dwDeltaPort:before,.dwDeltaPort:after{content:'';position:absolute;height:10px;width:10px;pointer-events:none;color:var(--dim);opacity:.5}
.dwDeltaPort:before{left:7px;top:7px;border-left:1px solid;border-top:1px solid}
.dwDeltaPort:after{right:7px;bottom:7px;border-right:1px solid;border-bottom:1px solid}
.dwChangeSvg{width:100%;height:auto;max-height:390px;min-height:142px;display:block;overflow:visible;color:inherit}
.dwChangeSvg g[role=button]{cursor:pointer;outline:none}
.dwChangeSvg text{user-select:none;pointer-events:none;font-family:system-ui,sans-serif}
.dwChangeSvg .dwChangeNode text,.dwChangeSvg .dwChangeWire text{pointer-events:auto}
.dwChangeSvg .dwMapFocus{stroke-width:1px}
.dwChangeSvg g[role=button]:focus-visible .dwMapFocus{stroke:var(--shift);stroke-width:2.5px}
.dwChangeWire:focus-visible .dwChangeTrace{stroke-width:5px}
.dwMovement .dwDeltaLegend{padding:7px 12px;border-block:1px solid var(--line);gap:7px 15px;font-size:12px;color:var(--dim)}
.dwMovement [data-change=新增]{--op:var(--rise)}
.dwMovement [data-change=改写]{--op:var(--shift)}
.dwMovement [data-change=移除]{--op:var(--fall)}
.dwDeltaLegend span[data-change]{color:var(--op)}
.dwDeltaLegend b{font:700 14px/1 var(--type)}
.dwMovement .dwDeltaPeek{
  display:grid;gap:3px;position:absolute;box-shadow:0 6px 18px #04101326;pointer-events:none;
  border:1px solid var(--line);border-top:2px solid var(--shift);padding:9px 12px;
  background:var(--surface);color:var(--text);font-size:12px;max-width:min(75%,270px);z-index:1
}
.dwDeltaPeek[data-left=true]{left:8px}.dwDeltaPeek[data-left=false]{right:8px}
.dwDeltaPeek[data-above=true]{bottom:8px}.dwDeltaPeek[data-above=false]{top:8px}
.dwDeltaPeek :is(b,span,small){display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;max-width:100%}
.dwDeltaInfo{display:flex;flex-direction:column;min-width:0}
.dwMovement .dwDeltaNav{padding:8px 12px;border-bottom:1px solid var(--line)}
.dwMovement .dwDeltaNav small{margin-right:auto;font:12px var(--type)}
.dwMovement .dwDeltaInspect,.dwMovement .dwWireDetail{display:grid;gap:5px;align-content:start;justify-items:start;min-width:0}
.dwMovement .dwDeltaInspect{padding:12px 14px;max-height:270px;overflow-y:auto;font-size:13px;scrollbar-width:thin}
.dwMovement .dwDeltaInspect strong{font:680 16px/1.4 system-ui}
.dwMovement :is(small,del){font-size:12px;opacity:1;color:var(--dim)}
.dwMovement .dwDeltaType{color:var(--op,var(--dim));font-weight:660;font-size:12px}
.dwMovement .dwDeltaField{width:100%;display:grid;grid-template-columns:minmax(55px,28%) 1fr;gap:7px;padding:4px 0;border-top:1px solid var(--line)}
.dwMovement .dwDeltaPair button{padding:0;color:var(--shift);border:none;font-size:14px;font-weight:640}
.dwMovement .dwDeltaPair{gap:4px 8px}
.dwMovement .dwDeltaRelated{display:grid;gap:3px;border-top:1px solid var(--line);margin-top:6px;padding-top:6px;width:100%}
.dwMovement .dwDeltaRelated button{text-align:left;padding:2px 0;color:var(--shift);border:none;font-size:12px}
.dwMovement .dwDeltaRelated button:is(:hover,:focus-visible){text-decoration:underline}
.dwWireDetail+.dwWireDetail{border-top:1px solid var(--line);padding-top:8px;margin-top:4px;width:100%}
.dwMovement .dwDeltaLinks{border-top:1px solid var(--line);padding:9px 12px}
.dwMovement .dwDeltaLinks button{border:0;padding:4px;color:var(--shift);font-size:12px}
.dwDeltaPreview{padding:12px;background:var(--wash);border-left:3px solid var(--accent);margin:12px 0;scroll-margin:16px 0 26vh}
.dwDeltaPreview>.dwFlex{flex-wrap:wrap}
.dwDeltaPreview:focus-visible{outline:1px solid var(--accent)}
.dwDeltaPreview blockquote{white-space:pre-wrap}
.dwDeltaLayout .dwDeltaInfo{margin:10px;border:1px solid var(--line);border-top:2px solid var(--shift);background:var(--surface)}
.dwDeltaInfo .dwDeltaNav{background:color-mix(in srgb,var(--shift) 5%,transparent)}
.dwMovement .dwDeltaInspect,.dwMovement .dwWireDetail{grid-template-columns:minmax(0,1fr);overflow-wrap:anywhere}
@container(min-width:820px){
  .dwBody[data-surface=full] .dwDeltaLayout{grid-template-columns:minmax(0,2fr) minmax(300px,1fr)}
  .dwBody[data-surface=full] .dwDeltaPlot{border-right:1px solid var(--line)}
  .dwBody[data-surface=full] .dwMovement .dwDeltaLegend{border-bottom:0}
  .dwBody[data-surface=full] .dwMovement .dwDeltaInspect{max-height:340px}
  .dwBody[data-surface=full] .dwDeltaInfo{border:0;margin:0}
}
@container(max-width:400px){
  .dwMovement .dwDeltaMode{gap:4px;padding-inline:6px}
  .dwMovement .dwDeltaMode>button{font-size:12px;padding:5px 3px;word-spacing:normal}
  .dwMovement .dwDeltaLegend{gap:10px;padding:6px 9px;font-size:11px}
  .dwMovement .dwDeltaInspect{padding:10px}
}
@container(max-width:310px){
  .dwMovement .dwDeltaMode{gap:3px;padding-inline:5px}
  .dwMovement .dwDeltaMode>button{padding-inline:1px}
  .dwMovement .dwDeltaPage{gap:3px}
}
@media(prefers-reduced-motion:no-preference){
  .dwChangeSvg>g:not([data-change=移除])>.dwChangeTrace{animation:dwWireIn .65s ease-out both}
  .dwChangeNode{transition:transform .32s ease-out}
  .dwChangePoint,.dwChangeNode[data-change]{animation:dwSignalIn .45s ease-out both}
  .dwRunRoute button[data-state=running] svg{animation:dwBreathe 1.6s ease-in-out infinite}
}
@keyframes dwWireIn{from{stroke-dasharray:1;stroke-dashoffset:1}to{stroke-dasharray:1;stroke-dashoffset:0}}
@keyframes dwSignalIn{from{opacity:.25}to{opacity:1}}
`
