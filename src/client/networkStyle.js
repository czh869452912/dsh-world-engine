export const networkStyle = `
.dwTerminal .dwSubnav{flex-wrap:wrap}
.dwTerminal .dwNetwork{margin:12px 0;background:var(--card);color:var(--ink);border:1px solid var(--edge);font:14px/1.6 system-ui;min-width:0;overflow:hidden;box-shadow:inset 0 3px var(--flare);clip-path:polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,0 100%)}
.dwTerminal .dwNetwork :is(.dwNetHead,.dwNetControls,.dwNetLegend,.dwNetTime){display:flex;gap:6px;align-items:center;padding:9px 12px;flex-wrap:wrap}
.dwTerminal .dwNetwork .dwNetHead{border-bottom:1px solid var(--edge);gap:12px;font-size:13px;color:var(--mute)}
.dwTerminal .dwNetDesk{width:min(96vw,1680px);max-height:94vh;box-sizing:border-box;margin:auto;border:1px solid var(--edge);border-top:4px solid var(--flare);padding:0 clamp(10px,1.5vw,22px);background:var(--ground);color:var(--ink);overscroll-behavior:contain;container-type:inline-size}
.dwTerminal .dwNetDesk::backdrop{background:#111f2890;backdrop-filter:blur(5px)}
.dwTerminal .dwNetDesk .dwNetwork{margin-top:0}
.dwTerminal .dwNetDesk .dwLineTop strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dwTerminal .dwNetCaption{display:flex;gap:10px;align-items:center;justify-content:space-between;font-size:12px;color:var(--mute);padding:8px 12px;border-block:1px solid var(--edge)}
.dwNetCaption b{color:var(--ink);font-size:14px}
.dwNetCaption b:before{content:'';display:inline-block;width:4px;height:12px;background:var(--flare);margin-right:6px}
.dwNetPlot,.dwNetInspect{min-width:0}
@container(min-width:800px){
  .dwNetGrid{display:grid;grid-template-columns:minmax(0,1fr) clamp(245px,29%,360px);align-items:stretch}
  .dwNetInspect{border-left:1px solid var(--edge);display:flex;flex-direction:column;contain:size;min-height:230px;overflow:auto;overscroll-behavior:contain}
  .dwNetInspect :is(.dwNetRows,.dwNetDetail){max-height:none;overflow:visible}
  .dwTerminal .dwNetwork .dwNetLegend{border-top:1px solid var(--edge);min-height:39px;box-sizing:border-box;padding:7px 12px}
  .dwTerminal .dwNetInspect .dwNetCaption{background:var(--wash);min-height:39px;box-sizing:border-box}
  .dwNavMap[data-network=true] .dwNetPlot .dwNetField{--field-limit:clamp(220px,calc(90vh - 485px),50vh)}
  .dwNetDesk .dwNetField{--field-limit:clamp(300px,calc(90vh - 247px),76vh)}
  .dwNetGrid .dwNetPlot{display:flex;flex-direction:column}
  .dwNetGrid .dwNetField{flex:auto;display:grid;grid-template-columns:minmax(0,1fr);align-items:center}
  .dwNetGrid .dwNetField svg{grid-area:1/1}
}
.dwTerminal .dwNetHead strong{color:var(--ink);font-size:16px;margin-right:auto}
.dwe.dwTerminal .dwNetwork :is(button,select){color:var(--ink);background:var(--card);border:1px solid var(--edge);padding:4px 8px;border-radius:2px;min-height:28px;max-width:100%;font:13px/1.5 system-ui;width:auto}
.dwNavMap[data-network=true] .dwSignalKey{display:none}
.dwNavMap[data-network=true] .dwMapPort{max-height:110px}
.dwNavMap[data-network=true] .dwMapHud{padding:5px 12px}
.dwNavMap[data-network=true] .dwMapPort svg{max-height:none}
.dwNavMap[data-network=true] .dwNetwork{margin-top:6px}
.dwNavMap[data-network=true] .dwNetField{--field-limit:44vh}
.dwNavMap .dwEvidence details{margin:10px 0}
.dwNavMap .dwEvidence details :is(select,input,textarea){margin:5px 0}
.dwNavMap .dwEvidence details label{display:block}
.dwTerminal .dwNetwork select:first-child{flex:1 1 145px;min-width:0}
.dwe.dwTerminal .dwNetwork button:is([aria-pressed=true],:hover){background:var(--tint);border-color:var(--accent);color:var(--accent)}
.dwTerminal .dwNetwork .dwNetLegend{border-bottom:1px solid var(--edge);font-size:12px;gap:12px;color:var(--mute);padding-top:0}
.dwNetLegend span:first-child{color:var(--mark)}
.dwNetLegend span:nth-child(2){color:var(--org)}
.dwNetLegend button{margin-left:auto}
.dwNetField[data-zoom=true]{cursor:grab}
.dwNetField[data-zoom=true]:active{cursor:grabbing}
.dwNetField{--field-limit:62vh;overflow:auto;max-height:var(--field-limit);overscroll-behavior:contain;user-select:none;background:radial-gradient(var(--mesh) .8px,transparent 1px) 0 0/18px 18px,radial-gradient(ellipse at center,var(--plot-center),var(--plot-edge))}
.dwNetField svg{display:block;max-width:none;margin:auto}
.dwNetField g{cursor:pointer}
.dwNetField g:is(:focus-visible,:hover) rect{fill:var(--focus-fill);stroke:var(--ink)}
.dwNetField g:is(:focus-visible,:hover) path:last-of-type{stroke:var(--ink)}
.dwNetTime{border-block:1px solid var(--edge)}
.dwNetTime input[type=range]{flex:1;min-width:60px;padding:0;accent-color:var(--accent)}
.dwTerminal .dwNetwork .dwNetDelta{font-size:13px;color:var(--accent);background:var(--tint);padding:7px 12px}
.dwTerminal .dwNetwork :is(.dwNetDetail,p){padding:9px 14px;margin:0;color:var(--ink);overflow-wrap:anywhere}
.dwNetDetail{max-height:260px;overflow:auto}
.dwNetDetail>div{margin:8px 0;font-size:13px}
.dwNetDetail b{color:var(--accent)}
.dwNetDetail details :is(button,input,select){margin:6px 5px 0 0}
.dwNetDetail summary{color:var(--accent);cursor:pointer}
.dwTerminal .dwNetwork .dwRelationForm{font-size:13px;color:var(--ink);padding:8px 12px;border-block:1px solid var(--edge);background:var(--ground);margin:0}
.dwTerminal .dwNetwork .dwRelationForm summary{color:var(--mark);cursor:pointer;font-weight:bold}
.dwTerminal .dwNetwork .dwRelationForm :is(select,input:not([type=checkbox])){display:block;width:100%;box-sizing:border-box;min-width:0;max-width:100%}
.dwTerminal .dwNetwork .dwRelationForm :is(select,button,small,label,input){margin:6px 0 0}
.dwTerminal .dwNetwork .dwRelationForm :is(small,label){display:block;overflow-wrap:anywhere}
.dwTerminal .dwNetwork .dwRelationForm input[type=checkbox]{width:auto;vertical-align:middle;margin-right:6px}
.dwTerminal .dwNetwork .dwRelationEnds{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:4px}
.dwTerminal .dwNetwork .dwRelationEnds button{padding:4px}
.dwTerminal .dwNetwork .dwNetDetail .dwRelationForm{margin-top:8px}
.dwTerminal .dwNetDelta{overflow-wrap:anywhere}
.dwTerminal .dwNetwork .dwRelationQueue{padding:8px 12px;background:var(--tint);border-left:3px solid var(--flare);font-size:13px}
.dwTerminal .dwNetwork .dwRelationQueue summary{cursor:pointer;color:var(--mark);font-weight:bold}
.dwTerminal .dwNetwork .dwRelationQueue>div{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px;overflow-wrap:anywhere;border-block-start:1px solid var(--edge);padding:6px 0}
.dwTerminal .dwNetwork .dwRelationQueue small{display:block;color:var(--mute)}
.dwNetRows{overflow:auto;max-height:195px}
.dwe.dwTerminal .dwNetwork .dwNetRows button,.dwNetRows>div{display:block;text-align:left;width:100%;background:transparent;border:0;border-top:1px solid var(--edge);padding:7px 12px;border-radius:0}
.dwTerminal .dwNetRows small{color:var(--accent);font-size:12px;display:inline-block;min-width:44px}
@media(prefers-reduced-motion:no-preference){
.dwPulseNode{animation:dwWake 1s ease-out}
.dwNewLink{animation:dwLineDraw .48s ease-out}
}
`
