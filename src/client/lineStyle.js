export const lineBackdrop = 'linear-gradient(90deg,var(--mesh) 1px,transparent 1px) 0 0/24px 24px,linear-gradient(var(--mesh) 1px,transparent 1px) 0 0/24px 24px,radial-gradient(ellipse at 50% 50%,var(--plot-center),var(--plot-edge))'
export const lineMotion = `
.dwe .dwPoint:is(:focus,:hover) .dwPointRing{stroke:var(--ink);stroke-width:3}
@media(prefers-reduced-motion:no-preference){
.dwe .dwMoving{animation:dwLineFlow 5s infinite linear}
.dwe .dwOrbit{animation:dwLineFlow 18s infinite linear}
}
@keyframes dwLineFlow{to{stroke-dashoffset:-156}}
.dwe .dwLightTrail{opacity:.5;filter:blur(1px)}
@media(prefers-reduced-motion:no-preference){
.dwe .dwLightTrail{animation:dwParticle 4s linear infinite}
@keyframes dwParticle{to{stroke-dashoffset:-162}}
.dwe .dwBeat[data-hit=met],.dwe .dwPointRing{animation:dwWake .65s ease-out}
@keyframes dwWake{from{opacity:.25;filter:drop-shadow(0 0 8px var(--mark))}}
}
`

export const rulerStyle = `
.dwe .dwRuler{border-bottom:1px solid var(--edge);display:flex;align-items:flex-end;background:var(--plot);overflow:auto;scrollbar-width:thin;scrollbar-color:var(--rule) var(--plot)}
.dwe .dwMoment{flex:1 0 auto;padding:7px 12px 6px;border-left:1px solid var(--edge);position:relative;line-height:1}
.dwe .dwMoment:after{content:'';position:absolute;left:0;right:0;bottom:17px;height:1px;background:var(--rule)}
.dwe .dwMoment span{color:var(--mute);font-size:11px}
`

export const lineStyle = `
.dwe .dwLineSky{box-sizing:border-box;container-type:inline-size;background:var(--ground);border:1px solid var(--edge);color:var(--ink);width:min(1320px,95vw);max-height:91vh;overflow:auto;margin:auto;padding:0 17px 20px}
.dwe .dwLineSky::backdrop{background:#08142082}
.dwe .dwLineSky>.atlas>input{margin:0 0 10px;width:min(360px,100%)}
.dwe .dwLineDesk .dwLineSky .dwField .bar>.row{width:auto;max-width:100%;flex-wrap:wrap;gap:5px}
.dwe .dwLineDesk .dwLineSky .dwField .bar .row :is(button,select){width:auto;max-width:156px;flex:none}
.dwe .dwLineDesk .dwLineSky .dwField>.bar{gap:6px}
.dwe .dwLineDesk .dwLineSky .dwField>.bar:first-child>.row{flex-wrap:nowrap}
.dwe .dwLineDesk .dwLineSky .dwField>.bar:first-child>.row select{flex:1;min-width:0}
.dwe .dwPlotTabs,.dwe .dwPlotTools,.dwe .dwPlotStrip{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:7px 10px}
.dwe .dwPlotTabs{padding:0 0 9px;font:13px system-ui}
.dwe .dwPlotTabs small{margin-left:auto;color:var(--mute);overflow-wrap:anywhere}
.dwe.dwTerminal .dwPlotTabs button{border:0;border-bottom:2px solid transparent;color:var(--mute);border-radius:0;font-weight:650;background:transparent}
.dwe.dwTerminal .dwPlotTabs button[aria-pressed=true]{border-color:var(--mark);color:var(--mark);background:var(--focus-fill)}
.dwe.dwTerminal .dwPlotTabs button.dwSketchBtn{color:var(--accent);border:1px solid var(--edge);font-size:12px}
.dwe .dwPlotWindow{background:${lineBackdrop};overflow:auto;max-height:min(52vh,510px);cursor:grab;scrollbar-width:thin;user-select:none;overscroll-behavior:contain;touch-action:pan-x pan-y}
.dwe .dwPlotWindow:active{cursor:grabbing}
.dwe .dwPlotWindow svg{display:block;margin:auto;max-width:none}
.dwe.dwTerminal .dwPlot .dwPlotNode{display:flex;flex-direction:column;align-items:stretch;justify-content:center;width:122px;height:72px;min-width:0;border:1px solid var(--edge);border-left:3px solid var(--route);border-radius:5px;margin:3px;padding:4px 8px;text-align:left;gap:2px;background:var(--card);color:var(--ink);white-space:normal;cursor:pointer;line-height:1.4}
.dwe .dwPlot .dwPlotNode>span{display:flex;gap:5px;align-items:center;justify-content:space-between;color:var(--route);font:600 11px/1.5 var(--mono),system-ui}
.dwe .dwPlotNode b{white-space:nowrap}
.dwe .dwPlotNode strong,.dwe .dwPlotNode small,.dwe .dwPlotNode>span span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dwe .dwPlotNode small{color:var(--mute);font:11px/1.4 system-ui}
.dwe .dwPlotNode strong{font:650 14px/1.45 system-ui}
.dwe.dwTerminal .dwPlot .dwPlotNode[data-route=true]{border-color:var(--route)}
.dwe.dwTerminal .dwPlot .dwPlotNode:is(:hover,:focus-visible,[aria-pressed=true]){box-shadow:0 0 0 2px var(--route);background:var(--focus-fill);border-color:var(--card)}
.dwe.dwTerminal .dwPlot .dwJoinTag{display:block;height:26px;min-height:0;padding:0 8px;font:650 12px/1.3 system-ui;background:var(--plot);border:1px solid currentColor;border-radius:20px;margin:2px auto;cursor:pointer}
.dwe.dwTerminal .dwPlot :is(select,input){width:auto;max-width:min(100%,158px);min-width:0;height:30px;padding:3px 6px;font:12px/1.45 system-ui}
.dwe .dwPlot .dwPlotTools,.dwe .dwPlot .dwPlotStrip{font:13px/1.5 system-ui;border-top:1px solid var(--edge)}
.dwe .dwPlotTools small{margin-left:auto;color:var(--mute)}
.dwe .dwPlot .dwPlotStrip{flex-wrap:nowrap;overflow:auto;scrollbar-width:thin;max-height:150px}
.dwe .dwPlotStrip>*{flex:none;max-width:280px}
.dwe.dwTerminal .dwPlot :is(.dwPlotTools,.dwPlotStrip,.dwPlotExplain) button{font:600 12px system-ui;min-height:28px;padding:4px 8px}
.dwe .dwPlotExplain{padding:0 12px 10px;font:14px/1.55 system-ui;color:var(--ink);overflow-wrap:anywhere}
.dwe .dwPlotExplain>.dwPlotTools{padding-inline:0;color:var(--gold)}
.dwe .dwPlotCompare{display:grid;gap:6px;grid-template-columns:repeat(auto-fit,minmax(min(100%,226px),1fr))}
.dwe .dwPlotCompare>div{background:var(--card);padding:8px 10px;border-left:3px solid var(--edge)}
.dwe .dwPlotCompare>div[data-selected=true]{border-color:var(--gold)}
.dwe .dwPlotCompare p{margin:5px 0 0}
@container (max-width:580px){.dwe.dwTerminal .dwPlot .dwMapHud :is(select,input){flex:1 1 110px;max-width:100%}.dwe .dwPlotTools small{margin-left:0}.dwe .dwPlot .dwMapHud>div{margin-left:0!important}}
.dwe.dwTerminal .dwLineLink{font:inherit;font-weight:700;color:var(--accent);padding:1px 4px;background:var(--tint);border:0}
.dwe .dwPaths .dwSaveLine{display:block;text-align:center;margin:12px 0 0}
.dwe .dwLineDesk{margin:auto;width:min(1400px,96vw);max-height:94vh;box-sizing:border-box;padding:0 18px 18px;overflow:auto;container-type:inline-size;line-height:1.65;background:var(--ground);color:var(--ink);border:1px solid var(--edge);border-top:4px solid var(--flare);box-shadow:0 18px 80px #0e171d45}
.dwe .dwLineDesk::backdrop{background:#121d2495;backdrop-filter:blur(4px)}
.dwe .dwLineTop{display:flex;justify-content:space-between;align-items:center;padding:12px 0;position:sticky;top:0;z-index:1;background:var(--ground)}
.dwe .dwLineTop strong{font-size:18px}
.dwe .dwLineTop small{letter-spacing:.12em;font:12px var(--mono);color:var(--accent)}
.dwe .dwLineGrid{display:grid;grid-template-columns:minmax(0,1fr) minmax(318px,25%);gap:14px}
.dwe .dwLineWork{max-height:76vh;overflow:auto;padding:16px;min-width:0;background:var(--card);border:1px solid var(--edge)}
.dwe .dwLineDesk [role=status]{color:var(--accent)}
.dwe .dwLineDesk :is(.line,.dwPair,.dwLens){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:center;gap:10px;margin:0 0 12px}
.dwe .dwLineDesk :is(select,textarea,input:not([type=checkbox])){width:100%;min-width:0}
.dwe .dwLineDesk input[type=range]{accent-color:var(--flare);padding:0;display:block}
.dwe .dwLineDesk fieldset{display:grid;gap:10px;min-width:0;border:none;padding:12px 0;margin:0}
.dwe .dwLineDesk fieldset label{display:block}
.dwe .dwLineDesk article,.dwe .dwLineDesk .dwLens,.dwe .dwLinePreview{background:var(--wash);border-left:2px solid var(--edge);padding:12px;margin:12px 0;white-space:pre-wrap}
.dwe .dwLineDesk article{font:16px/1.85 Georgia,SimSun,serif}
.dwe .dwLineDesk .dwPair{align-items:start;border-bottom:1px solid var(--edge);padding:8px 0}
.dwe .dwLineDesk p{margin:8px 0}
.dwe .dwLineDesk [role=alert]{color:var(--accent)}
.dwe .dwLineDesk pre{max-height:280px;overflow:auto;font-size:12px}

.dwe .dwMapPanel,.dwe .dwNavMap{min-width:0}
.dwe .dwStation{display:grid;gap:6px;border-left:3px solid var(--flare);padding:4px 10px;margin:0 0 16px}
.dwe .dwStation strong{font-size:17px}
.dwe .dwSwitch,.dwe .dwPins,.dwe .dwTrackBar,.dwe .dwSignalKey,.dwe .dwMapHud{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.dwe .dwSwitch{border-top:1px solid var(--edge);margin-top:12px;padding-top:12px;font-size:13px}
.dwe .dwSwitch small{margin-left:auto}
.dwe .dwSwitch button[aria-pressed=true]{opacity:1;color:var(--accent);background:var(--tint)}
.dwe .dwBraid{color:var(--ink);background:var(--plot);position:relative;border:1px solid var(--edge);overflow:hidden;clip-path:polygon(0 0,calc(100% - 13px) 0,100% 13px,100% 100%,0 100%);font:13px/1.5 var(--mono),system-ui}
.dwe .dwMapHud,.dwe .dwSignalKey{padding:9px 15px;justify-content:space-between}
.dwe .dwBraid em{color:var(--mute);font:12px var(--mono),system-ui;letter-spacing:.05em}
.dwe .dwBraid .dwMapHud button{background:transparent;color:var(--ink);border-color:var(--edge);border-radius:0;padding:3px 9px;font-size:12px;min-height:28px}
.dwe .dwBraid .dwMapHud button:hover{background:var(--focus-fill)}
.dwe .dwSignalKey{justify-content:flex-start;gap:14px;color:var(--org);font-size:12px}
.dwe .dwSignalKey span:first-child,.dwe .dwMapHud b{color:var(--accent)}
.dwe .dwSignalKey span:nth-child(2){color:var(--mark)}
.dwe .dwSignalKey em{margin-left:auto}
.dwe .dwSignalKey .dwTimeKey{color:var(--mute)}
.dwe .dwMapPort{max-height:58vh;overflow:auto;cursor:grab;scrollbar-color:var(--rule) var(--plot);user-select:none;border-block:1px solid var(--edge);overscroll-behavior:contain;background:${lineBackdrop}}
.dwe .dwMapPort{touch-action:pan-x pan-y;overflow-anchor:none}
.dwe .dwMapPort:active{cursor:grabbing}
.dwe .dwMapPort svg{display:block;max-width:none;margin:auto}
.dwe .dwPoint[aria-disabled=false]{cursor:pointer}
${lineMotion}
.dwe .dwTrackBox{margin-top:10px;background:var(--card);border:1px solid var(--edge);padding:12px 16px;font-size:13px}
.dwe .dwTrackBar{justify-content:space-between}
.dwe .dwTrackBar select{width:min(58%,280px)}
.dwe .dwTickFlow{display:flex;overflow:auto;scrollbar-width:thin;padding-bottom:6px;margin:10px 0}
.dwe .dwLineDesk .dwTickFlow button{display:grid;flex:1 0 122px;min-width:0;grid-template-columns:minmax(0,1fr);border:0;background:transparent;text-align:left;padding:6px 0;gap:8px;align-content:start}
.dwe .dwTickFlow i{height:1px;background:var(--edge);position:relative}
.dwe .dwTickFlow i:before{content:'';position:absolute;top:-4px;left:4px;width:9px;height:9px;background:var(--card);border:2px solid var(--accent);border-radius:50%;box-sizing:border-box}
.dwe .dwTickFlow strong{white-space:nowrap;text-overflow:ellipsis;overflow:hidden;padding-right:12px;font-size:13px}
.dwe .dwTickFlow button:is([aria-pressed=true],:hover) strong{color:var(--accent)}
.dwe .dwTickFlow button:is([aria-pressed=true],:hover) i:before{background:var(--flare);box-shadow:0 0 0 4px var(--tint)}
.dwe .dwPins{border-top:1px dashed var(--edge);padding-top:10px;gap:6px}
.dwe .dwPins button,.dwe .dwEvidence button{padding:4px 8px;font-size:12px}
.dwe .dwPins button[data-state=met]{color:var(--accent)}
.dwe .dwEvidence{margin-top:12px;padding:12px;background:var(--wash);border-left:2px solid var(--flare)}
.dwe .dwLineDesk .dwTrackBar select{width:min(58%,280px)}
${rulerStyle}.dwe .dwBraid .dwMoment button{position:relative;z-index:1;min-height:23px;width:23px;margin:0 1px;padding:0;line-height:23px;border:none;background:var(--plot);color:var(--mark);font-size:14px}
.dwe .dwBraid .dwMoment button[data-kind=锚点]{color:var(--accent)}
.dwe .dwBraid .dwMoment button[data-kind=收信]{color:var(--org)}
.dwe .dwBraid .dwMoment button:is(:hover,[aria-pressed=true]){box-shadow:inset 0 0 0 1px currentColor}
.dwe .dwPoint:focus:not(:focus-visible){outline:none}
@container (max-width:960px){
.dwe .dwLineGrid{grid-template-columns:minmax(0,1fr)}
.dwe .dwLineWork{max-height:none;overflow:visible}
}
@container (max-width:440px){
.dwe .dwLineDesk .line{grid-template-columns:1fr}
.dwe .dwMapHud em,.dwe .dwLineTop small{display:none}
.dwe .dwMapHud{padding:6px}
}

.dwe .dwLineGrid>div{min-width:0}
.dwe .dwLineDesk .dwMapHud button.dwSketchBtn{background:var(--accent);color:var(--active-ink);font-weight:700;margin-right:10px}
.dwe .dwLineDesk .dwPaths{background:var(--card);margin-top:10px}
.dwe .dwLineDesk .dwPaths button[aria-pressed=true]{border-color:var(--flare);background:var(--tint)}
.dwe .dwPoint[role=button]{cursor:pointer}
@media(prefers-reduced-motion:no-preference){
.dwe .dwReveal{animation:dwFlash .8s ease-out}
@keyframes dwFlash{from{stroke-width:7;opacity:.2}}
}

.dwe .dwMoment .dwZoomLabel{display:none}
.dwe [data-detail=expanded] .dwMoment button{width:auto;padding:0 6px}
.dwe [data-detail=expanded] .dwZoomLabel{display:inline;color:inherit;padding-left:5px}
.dwe [data-detail=mini] .dwRuler{display:none}
.dwe .dwMapPort[data-scale=near] .dwPoint[data-current=false]{opacity:.68}
@media(prefers-reduced-motion:no-preference){
.dwe .dwMapPort[data-scale]{scroll-behavior:smooth}
}

.dwe .dwNodePreview{position:fixed;inset:auto;margin:0;width:min(278px,92vw);max-height:min(270px,72vh);overflow:auto;padding:13px 16px;box-sizing:border-box;border:1px solid var(--rule);border-left:3px solid var(--accent);background:var(--card);color:var(--ink);box-shadow:0 10px 30px #030f1599;font:13px/1.55 system-ui;overflow-wrap:anywhere}
.dwe .dwNodePreview small{color:var(--accent);font:12px var(--mono);letter-spacing:.06em}
.dwe .dwNodePreview strong{display:block;font-size:16px;margin:4px 0 7px}
.dwe .dwNodePreview div{color:var(--mute);margin-top:3px}
.dwe .dwNodePreview strong+div{border-top:1px solid var(--edge);padding-top:7px}

.dwe .dwLineDesk[data-compact=true] .dwLineGrid{grid-template-columns:minmax(0,1fr)}
.dwe .dwLineDesk[data-compact=true] .dwLineWork{display:none}
.dwe .dwLineDesk .dwMapHud{gap:5px}
.dwe .dwMapHud>div{display:flex;gap:4px;flex-wrap:wrap}
.dwe .dwLineDesk .dwMapPort{background-size:28px 28px,28px 28px,auto}
.dwe .dwPast>g:not([data-current=true]){opacity:.16}
.dwe .dwPast .dwPoint[data-current=true]{opacity:1}
.dwe .dwForward foreignObject{overflow:visible}
.dwe.dwTerminal .dwForward button{height:100%;width:100%;border-radius:0;display:grid;justify-items:center;align-items:center;font-size:13px;color:inherit;border:0;padding:0;background:transparent}
.dwe .dwForward .dwBeat strong,.dwe .dwOutcome b{font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:146px;line-height:1.7;background:var(--card);padding:0 6px}
.dwe .dwForward .dwBeat span,.dwe .dwOutcome span{font-size:12px;color:var(--mute)}
.dwe .dwForward .dwBeat{touch-action:none}
.dwe .dwForward .dwBeat i{width:15px;height:15px;transform:rotate(45deg);background:var(--card);border:2px solid currentColor;position:absolute;left:71px;top:38px;box-shadow:0 0 18px currentColor}
.dwe .dwForward .dwBeat[data-hit=violated]{color:var(--danger)}
.dwe .dwForward .dwBeat:is([aria-pressed=true],:hover,[data-hit=met]) i{background:currentColor}
.dwe .dwForward .dwBeat strong{align-self:start}
.dwe .dwForward .dwBeat span{align-self:end;background:var(--card);padding:1px 6px}
.dwe.dwTerminal .dwForward .dwConnect{font-size:12px;color:var(--accent)}
.dwe.dwTerminal .dwForward .dwConnect:hover,.dwe.dwTerminal .dwForward .dwConnect[aria-pressed=true]{background:var(--tint)}
.dwe.dwTerminal .dwForward .dwOutcome{background:var(--card);border:1px solid currentColor;clip-path:polygon(0 0,calc(100% - 9px) 0,100% 9px,100% 100%,0 100%);padding:6px 10px;justify-items:start}
.dwe.dwTerminal .dwForward .dwOutcome[aria-pressed=true]{border-left-width:5px;background:var(--focus-fill)}
.dwe .dwLineDesk .dwEditor{display:flex;flex-direction:column;gap:9px;font-size:13px;align-self:start}
.dwe .dwEditor .dwStation,.dwe .dwEditor .line,.dwe .dwEditor textarea{margin:0}
.dwe .dwEditor textarea{font:14px/1.5 system-ui}
.dwe .dwEditor .dwPaths button{display:flex;justify-content:space-between}
.dwe .dwEditor fieldset{padding:0}
.dwe .dwEditor label{color:var(--mute);font-size:12px}
.dwe .dwEditor label :is(input,select){font-size:14px;color:var(--ink);margin-top:4px}
.dwe .dwEditor .dwPathLine{display:none}
.dwe .dwEditor .dwPaths{font-size:13px;margin-bottom:10px}

.dwe .dwLineViewport{position:relative;isolation:isolate}
.dwe .dwSpace{position:absolute;inset:0;pointer-events:none;z-index:1;mix-blend-mode:screen}
.dwe .dwBraid .dwMapHud span{display:inline-flex;gap:8px;align-items:center}
.dwe .dwMapPort:active{scroll-behavior:auto}
.dwe .dwEditor .dwPaths button{grid-template-columns:minmax(0,1fr) auto}
.dwe .dwLineDesk .dwEditor .dwPaths .dwSaveLine{display:block;text-align:center;background:var(--ink);color:var(--card)}
@container (max-width:620px){
.dwe .dwLineDesk .dwMapHud{justify-content:flex-start}
.dwe .dwMapPort{max-height:48vh}
}

.dwe .dwBrush{pointer-events:none;position:absolute;z-index:2;background:var(--tint);border:1px solid var(--mark)}
.dwe .dwForward .dwBeat[data-included=true]{outline:1px dashed var(--mark);outline-offset:-2px;background:var(--tint)}

.dwe .dwLive{border-top:3px solid var(--flare);padding-top:12px}
.dwe .dwLive small{color:var(--accent);font-family:var(--mono)}
.dwe .dwLive progress{width:100%;height:7px;accent-color:var(--flare)}
.dwe .dwLive section{margin:14px 0;border-top:1px dashed var(--edge)}
.dwe .dwForward .dwBeat[data-hit=waiting]{opacity:.58}
@media(prefers-reduced-motion:no-preference){
.dwe .dwDraw{stroke-dasharray:1;animation:dwLineDraw .29s ease-out}
@keyframes dwLineDraw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.dwe .dwBeat[data-hit=met] i{animation:dwWake .35s ease-out}
}

.dwe .dwForward .dwStop i{left:68px;border-radius:50%;transform:none;background:var(--card)}
.dwe .dwForward .dwStop strong{max-width:140px}
.dwe .dwForward .dwStop{touch-action:auto}

.dwReplay>div{display:grid;grid-template-columns:32px minmax(0,1fr) 32px;align-items:center;gap:10px;margin:6px 0}
.dwReplay input[type=range]{padding:0;width:100%;accent-color:var(--accent);min-width:0}
.dwReplay>div button{padding:0;font-size:20px}

.dwe.dwTerminal .dwLineDesk .dwEvidence{margin:10px 0 14px;border-left:3px solid var(--flare);background:var(--card);padding:12px 16px;overflow-wrap:anywhere}
.dwTerminal .dwEvidence>small{font:600 12px/1.65 var(--mono);color:var(--mark)}
.dwTerminal .dwEventTitleRow{display:flex;flex-wrap:wrap;align-items:baseline;gap:3px 14px;border-bottom:1px solid var(--edge);margin:2px 0 6px;padding-bottom:4px}
.dwTerminal .dwEventTitleRow>strong{flex:1 1 auto;font:680 18px/1.6 system-ui;margin:2px 0}
.dwTerminal .dwEvidence .dwEventNarrative{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(258px,100%),1fr));gap:12px 22px;font:14px/1.72 system-ui}
.dwTerminal .dwEvidence .dwEventNarrative>div{min-width:0}
.dwTerminal .dwEventNarrative p{margin:4px 0 8px}
.dwTerminal .dwEventNarrative b{font-size:13px;color:var(--accent)}
.dwTerminal .dwEventTitleRow .dwEventLinks{gap:4px 16px}
`
