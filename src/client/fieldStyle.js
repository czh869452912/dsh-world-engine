export const dialStyle = `
.dwTerminal .dwDial{height:82%;aspect-ratio:1;pointer-events:none;border-radius:50%;border:1px solid var(--mesh);
 box-shadow:0 0 0 11px var(--mesh),0 0 0 12px var(--mesh),0 0 0 35px var(--mesh),0 0 0 36px var(--mesh),inset 0 0 52px var(--mesh)}
.dwTerminal .dwDial:before,.dwTerminal .dwDial:after{content:'';inset:4%;position:absolute;border-radius:50%}
.dwTerminal .dwDial:before{background:repeating-conic-gradient(var(--rule) 0 .5deg,transparent .5deg 4deg);mask:radial-gradient(closest-side,transparent 93%,black 94%)}
.dwTerminal .dwDial:after{inset:12%;border:1px solid var(--mesh);border-top:2px solid var(--light);border-bottom:2px solid var(--light);transform:rotate(-32deg)}
`
export const fieldStyle = `
.dwTerminal .atlas>.stack>.bar{gap:8px 14px;margin:0;align-items:center}
.dwTerminal .atlas>.stack>.bar>.row{gap:6px}
.dwTerminal .atlas>.stack>.bar h2{font:680 14px/1.5 system-ui,sans-serif;letter-spacing:.06em;margin:0}
.dwTerminal .atlas>.stack>.bar>.row:has(input:not([type=range])){flex:1 1 300px;max-width:540px}
.dwTerminal .atlas>.stack>.bar input:not([type=range]){flex:1;min-width:0}
.dwTerminal .atlas>.stack>.bar select:not(.dwPlayback select){max-width:45%}
.dwTerminal .atlas .scroll:has(>table){container-type:inline-size}
.dwTerminal .atlas .scroll table td:first-child{max-width:min(8em,34cqi);white-space:normal;overflow-wrap:anywhere}
.dwTerminal .atlas .scroll table button{width:max-content;max-width:min(14em,55cqi);white-space:normal;overflow-wrap:anywhere}
.dwTerminal .atlas .dwMapGrid{align-items:start;gap:12px}
.dwTerminal .dwMapGrid .dwInspector{min-width:0;max-height:clamp(360px,44vh,600px);overflow:auto;overscroll-behavior:contain}
.dwTerminal .dwInspector .dwOrbitDock:not([hidden])+.panel{display:none}
.dwTerminal .dwInspector .dwOrbitDock{background:var(--card);padding:16px;border-left:3px solid var(--flare)}
.dwTerminal .dwInspector .dwOrbitDock button{text-align:left}
.dwTerminal .dwInspector .panel h2,.dwTerminal .dwOrbitDock h2{font-size:18px}
.dwTerminal .dwField{
  min-width:0;background:var(--plot);color:var(--ink);--light:var(--accent);
  --fog:var(--mute);
  border:1px solid var(--edge);padding:0;
}

.dwTerminal .atlas .dwField>.bar{margin:0;padding:7px 12px;gap:5px}
.dwTerminal .dwField>.bar strong{letter-spacing:.08em;border-left:3px solid var(--light);padding-left:9px}
.dwTerminal .dwField>.bar .row{gap:4px}
.dwTerminal .dwField>.bar :is(button,select){font-size:13px;padding:3px 8px;line-height:20px;color:var(--ink);min-width:30px}
.dwTerminal .dwField>.bar select{max-width:156px;height:28px}
.dwTerminal .dwField .bar .muted{font-size:12px;opacity:1;color:var(--mute)}
.dwTerminal .dwViewport{
 position:relative;overflow:hidden;height:clamp(280px,34vh,500px);touch-action:none;cursor:grab;isolation:isolate;
 border-block:1px solid var(--edge);background-image:radial-gradient(circle at center,var(--wash),transparent 65%),
 linear-gradient(var(--mesh) 1px,transparent 1px),linear-gradient(90deg,var(--mesh) 1px,transparent 1px),radial-gradient(var(--mesh) 1px,transparent 1px);
 background-size:auto,24px 24px,24px 24px,24px 24px;background-position:center;
}
.dwTerminal .dwViewport:focus-visible{outline:2px solid var(--light);outline-offset:-2px}
.dwTerminal .dwViewport:active{cursor:grabbing}
.dwTerminal .dwPlane,.dwTerminal .dwPlane svg{position:absolute;inset:0;width:100%;height:100%}
.dwTerminal .dwPlane svg{overflow:visible;pointer-events:none}
.dwTerminal .dwPlane path{stroke:var(--light);fill:none;stroke-width:1.4}
.dwTerminal .dwPlane path.person{stroke:var(--mark);stroke-dasharray:6 4}
.dwTerminal .dwPlane path.place{stroke:var(--gold);stroke-dasharray:2 4}
.dwTerminal .dwDial,.dwTerminal .dwHub,.dwTerminal .dwPlane .dwSatellite{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);margin:0}
${dialStyle}
.dwTerminal .dwPlane .dwSatellite,.dwTerminal .dwHub{
 box-sizing:border-box;display:grid;gap:2px;line-height:1.35;width:27%;max-width:225px;text-align:left;--line:var(--light);
 background:var(--card);color:var(--ink);padding:7px 11px;border:1px solid var(--edge);border-left:3px solid var(--line);
}
.dwTerminal .dwPlane .person{--line:var(--mark)}
.dwTerminal .dwPlane .place{--line:var(--gold)}
.dwTerminal .dwPlane .dwSatellite:hover:not(:disabled),.dwTerminal .dwPlane .dwSatellite:focus-visible{
 background:var(--focus-fill);border-color:var(--line);color:var(--ink);box-shadow:0 0 14px var(--wash)
}
.dwTerminal .dwPlane :is(b,small){display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.dwTerminal .dwPlane small{color:var(--line);font:12px/1.4 var(--mono)}
.dwTerminal .dwPlane .dwHub{width:26%;text-align:center;max-width:220px;box-shadow:0 0 22px #0004;background:var(--card);border:1px solid var(--light);padding:13px 6px;outline:none}
.dwTerminal .dwHub b{font-size:16px}
@container(min-width:880px){
 .dwTerminal .atlas>.stack>.bar>.row:first-child{flex:1}
 .dwTerminal .atlas input[type=range]{flex:1;margin-right:20px}
}
@container(max-width:525px){
 .dwTerminal .atlas .dwField>.bar{padding:6px}
 .dwTerminal .dwField>.bar:first-child>.row{order:1;flex-basis:100%;flex-wrap:nowrap}
 .dwTerminal .dwField>.bar:first-child :is(button,select){padding-inline:5px}
 .dwTerminal .dwField>.bar:first-child strong{font-size:13px;letter-spacing:0;padding-left:5px}
 .dwTerminal .dwField>.bar select{flex:1;min-width:0;max-width:none}
 .dwTerminal .dwField>.bar .row button{flex:none}
 .dwTerminal .dwPlane :is(.dwSatellite,.dwHub){width:31%;padding:6px 4px}
 .dwTerminal .dwPlane small{font-size:11px}
 .dwTerminal .dwPlane b{font-size:12px}
 .dwTerminal .dwViewport{height:294px}
 .dwTerminal .dwDial{height:auto;width:45%}
}
@media(prefers-reduced-motion:no-preference){
 .dwTerminal .dwPlane .dwSatellite{animation:dwAcquire .18s ease-out}
 @keyframes dwAcquire{from{opacity:.35;translate:0 4px}}
}

.dwTerminal .dwField [hidden]{display:none}
.dwTerminal .dwSky,.dwTerminal .dwSky canvas,.dwTerminal .dwSkyPoints{position:absolute;inset:0;width:100%;height:100%}
.dwTerminal .dwSky{background:radial-gradient(ellipse at center,var(--plot-center),var(--plot) 65%,var(--plot-edge));user-select:none}
.dwTerminal .dwSky .dwStar,.dwTerminal .dwSky .dwStar:hover:not(:disabled){
 position:absolute;width:24px;height:24px;transform:translate(-50%,-50%);padding:0;border:0;background:none;overflow:visible
}
.dwTerminal .dwSky .dwStar span{position:absolute;box-sizing:border-box;line-height:20px;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 4px;background:var(--card);border-left:2px solid currentColor;pointer-events:auto}
.dwTerminal .dwStar:focus-visible{outline:1px solid white}
.dwTerminal .dwBearing,.dwTerminal .dwLegend{position:absolute;top:10px;right:12px;font:11px/1.5 var(--mono);color:var(--mute);pointer-events:none}
.dwTerminal .dwLegend{left:12px;right:auto;display:flex;gap:14px;color:var(--mute)}
.dwTerminal .dwLegend span:nth-child(2){color:var(--mark)}
 .dwTerminal .dwLegend span:nth-child(3){color:var(--gold)}
.dwTerminal .dwLegend span:last-child{color:var(--org)}
.dwTerminal .dwField>.bar button[aria-pressed]{color:var(--light);background:var(--card);border-color:var(--edge)}
.dwTerminal .dwField:has(.dwSky:not([hidden])) .dwViewport{height:clamp(370px,49vh,650px)}
.dwTerminal .dwField>.bar.dwSkyNav{background:var(--card);border-top:1px solid var(--edge);gap:5px 12px}
.dwTerminal .dwSkyNav.dwLocalResults>.row{display:none}
.dwTerminal .dwSkyIndex{min-width:0;font:12px/1.5 system-ui;color:var(--mute)}
.dwTerminal .dwSkyIndex[open]{flex:1 1 100%}
.dwTerminal .dwSkyNav>.row .muted{margin:0}
.dwTerminal .dwSkyNav>.row .muted:empty{display:none}
.dwTerminal .dwField>.bar .dwSkyTools :is(button,select){padding-inline:6px}
.dwTerminal .dwSkyTools button[aria-label="展开星图画布"]{font:17px/18px system-ui}
.dwTerminal .dwSkyIndex summary{cursor:pointer;font-weight:600;color:var(--mark)}
.dwTerminal .dwSkyResults{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(174px,100%),1fr));gap:4px;margin:6px 0;max-height:142px;overflow:auto}
.dwTerminal .dwSkyResults button{text-align:left;font-size:12px;padding:5px 8px;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
.dwTerminal .dwWorldSky button.dwStar,.dwTerminal .dwWorldSky button.dwStar:hover:not(:disabled){display:flex;align-items:center;justify-content:center;gap:4px;box-sizing:border-box;min-width:0;min-height:0;margin:0;font:12px/1.2 system-ui;padding:0 4px;border-radius:5px;border:1px solid color-mix(in srgb,var(--star) 30%,transparent);color:var(--ink);background:color-mix(in srgb,var(--card) 90%,transparent);cursor:pointer;box-shadow:0 2px 8px #0b21320a}
.dwTerminal .dwWorldSky .dwStar i{color:var(--star);font-style:normal;font-size:12px;flex:none}
.dwTerminal .dwWorldSky .dwStar b{font-weight:570;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dwTerminal .dwWorldSky .dwStar[aria-pressed=false]:not(:hover,:focus-visible){opacity:var(--depth,1)}
.dwTerminal .dwSkyHint{position:absolute;top:45%;text-align:center;width:100%;font:14px/1.8 system-ui;color:var(--mute);pointer-events:none}
.dwTerminal .dwField>.bar .dwSkyTools{gap:5px;max-width:100%}
.dwTerminal .dwField>.bar .dwSkyTools [aria-pressed=false]{color:var(--ink)}
.dwTerminal .dwField>.bar .dwSkyTools [aria-pressed=true]{color:var(--accent);background:var(--tint)}
.dwTerminal .dwWorldSky .dwStar small{font:650 11px/1.5 var(--mono);color:var(--star);flex:none}
.dwTerminal .dwWorldSky .dwStar[data-dot=true] :is(b,small){display:none}
.dwTerminal .dwWorldSky button.dwStar[data-fresh=true]{box-shadow:0 0 0 3px var(--tint),0 0 18px var(--star)}
.dwTerminal .dwWorldSky button.dwStar[data-promise=true]{border:2px solid var(--gold)}
.dwTerminal .dwWorldSky button.dwStar[aria-pressed=true],.dwTerminal .dwWorldSky button.dwStar:is(:hover:not(:disabled),:focus-visible){outline:2px solid var(--star);outline-offset:0;background:var(--card);z-index:1}
.dwTerminal .dwWorldSky button.dwStar[data-hit=true]{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent)}
.dwTerminal .dwScope{font-weight:650;color:var(--mark);font-size:13px}
.dwTerminal .dwOrbitDock details button{display:block;max-width:100%;margin:6px 0;font:13px/1.6 system-ui;overflow-wrap:anywhere;white-space:normal}
.dwTerminal .dwOrbitDock details summary{cursor:pointer;color:var(--mark)}
@container(min-width:900px){.dwTerminal .atlas .dwMapGrid.cols{grid-template-columns:minmax(0,1fr) minmax(268px,27%)}.dwTerminal .dwMapGrid .dwInspector{max-height:clamp(490px,67vh,810px)}}
@container(max-width:560px){.dwTerminal .dwField:has(.dwSky:not([hidden])) .dwViewport{height:clamp(360px,48vh,510px)}.dwTerminal .dwWorldSky .dwLegend{gap:9px}}
@container(max-width:420px){.dwTerminal .dwBearing{display:none}}
.dwTerminal .dwField[data-expanded=true]:has(.dwSky:not([hidden])){display:flex;flex-direction:column;min-height:min(1250px,calc(100dvh - 154px))}
.dwTerminal .dwField[data-expanded=true]:has(.dwSky:not([hidden])) .dwViewport{flex:1 0 auto}
@container(max-width:660px){.dwTerminal .dwField>.bar .dwSkyTools{flex-basis:100%;gap:3px}.dwTerminal .dwField>.bar .dwSkyTools :is(button,select){font-size:12px;padding-inline:4px}.dwTerminal .dwField[data-expanded=true] .dwMapReading p{-webkit-line-clamp:1}}

.dwTerminal .dwPlayback{display:flex;gap:3px;align-items:center}
.dwTerminal .atlas .dwPlayback :is(button,select){padding:4px 7px;line-height:19px;min-width:28px;white-space:nowrap;font:13px var(--mono)}
.dwTerminal .dwPlayback button[aria-pressed]{background:var(--ink);color:var(--card);min-width:66px}
.dwTerminal .dwPlayback button[aria-pressed=true]{background:var(--accent)}
.dwTerminal .dwPlayback button:disabled{opacity:.45}
.dwTerminal .atlas .dwPlayback select{min-height:29px}
.dwTerminal .atlas .row:has(>.dwPlayback){min-width:min(390px,100%);flex:1}
.dwTerminal .atlas .row:has(>.dwPlayback)>input[type=range]{min-width:64px;margin-inline:0;flex:1}
@container(max-width:520px){
 .dwTerminal .atlas .dwPlayback{flex-basis:100%}
 .dwTerminal .atlas .dwPlayback button[aria-pressed]{flex:1}
 .dwTerminal .atlas .row:has(>.dwPlayback){min-width:100%}
}

.dwTerminal .dwField .bar .dwAssign{background:var(--light);color:var(--active-ink);font-weight:650;border:1px solid var(--light)}
.dwTerminal .dwAgentRef{display:flex;align-items:center;justify-content:space-between;gap:8px;border-left:3px solid var(--flare);background:var(--card);margin-bottom:8px;padding:7px 12px}
.dwTerminal .dwAgentRef small{display:block}
.dwTerminal .dwAgentRef button{white-space:nowrap}

.dwTerminal .dwField .dwChanges{display:flex;gap:6px;align-items:center;overflow:auto;padding:7px 10px;border-top:1px solid var(--edge);white-space:nowrap}
.dwTerminal .dwChanges button{flex:none;max-width:92%;overflow:hidden;text-overflow:ellipsis;border-left:3px solid var(--mark);color:var(--mark);padding:4px 7px}
.dwTerminal .dwChanges :is(.promise,.departure,.arrival){color:var(--gold);border-color:var(--gold)}
.dwTerminal .dwField .dwAssign:hover:not(:disabled){color:var(--ink);background:var(--card)}

.dwe .dwPaths{border:1px solid var(--edge);padding:12px;background:var(--wash);line-height:1.8;font-size:13px}
.dwe .dwPaths .dwFlex{flex-wrap:wrap;gap:3px;margin-bottom:8px}
.dwe .dwPaths button{width:100%;display:grid;grid-template-columns:minmax(50px,24%) 1fr auto;align-items:center;gap:16px;padding:6px 10px;text-align:left;border-radius:1px;margin-bottom:6px}
.dwe .dwPathLine{height:1px;background:currentColor;position:relative}
.dwe .dwPathLine i{display:block;width:7px;height:7px;background:var(--accent);position:absolute;transform:translate(-50%,-50%) rotate(45deg)}
.dwTerminal .dwAnchors section{padding:7px 0}
.dwTerminal .dwAnchors label{cursor:pointer}

.dwTerminal .dwMapGrid .dwInspector>.panel{background:var(--card);border-top:2px solid var(--flare);padding:16px;gap:9px;overflow-wrap:anywhere}
.dwTerminal .dwInspector .prose{font:15px/1.85 system-ui;white-space:pre-wrap;margin:0}
.dwTerminal .dwInspector .dwEventChanges{padding:10px 12px;background:var(--wash);border-left:2px solid var(--accent);font-size:13px}
.dwTerminal .dwEventChanges p{margin:3px 0;line-height:1.65}
.dwTerminal .dwEventEnding{margin:4px 0;padding-left:10px;border-left:2px solid var(--edge);font-size:13px;line-height:1.65;color:var(--mute)}
.dwTerminal .dwCredits,.dwTerminal .dwEventLinks{display:flex;gap:5px 8px;flex-wrap:wrap;align-items:baseline}
.dwe.dwTerminal .dwCredits :is(button,span){background:var(--wash);border:1px solid var(--edge);font:12px/1.55 system-ui;padding:3px 6px;max-width:100%;color:var(--ink);overflow-wrap:anywhere;white-space:normal}
.dwe.dwTerminal .dwCredits button:hover{border-color:var(--accent);color:var(--accent)}
.dwTerminal .dwEventLinks button,.dwTerminal .atlas .dwAtlasLinks button{background:transparent;color:var(--accent);border:0;font-size:13px;font-weight:600;padding:4px 0;text-align:left;white-space:normal}
.dwTerminal .dwEventLinks button:hover,.dwTerminal .atlas .dwAtlasLinks button:hover{text-decoration:underline;text-underline-offset:4px}
.dwTerminal .atlas .dwOtherScene summary{cursor:pointer;font-size:13px}
.dwTerminal .dwField .dwPlane path.entity{stroke:var(--org)}

.dwTerminal .dwMapReading{padding:10px 15px;border-top:1px solid var(--edge);border-left:3px solid var(--flare);background:var(--card);overflow-wrap:anywhere}
.dwe.dwTerminal .atlas .dwMapReading>button{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:0;text-align:left;background:none;border:0}
.dwTerminal .dwMapReading>button span{flex:none;color:var(--mute);font:12px/1.5 system-ui}
.dwTerminal .dwMapReading>button:hover span{color:var(--accent)}
.dwTerminal .dwMapReading b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--accent);font:650 14px/1.5 system-ui}
.dwTerminal .dwMapReading p{margin:4px 0 0;font:14px/1.65 system-ui;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.dwTerminal .dwMapReading small{font:600 12px/1.8 system-ui;color:var(--mark)}
@container(min-width:900px){.dwTerminal .dwMapReading{display:none}}
@container(max-width:899px){.dwTerminal .dwMapGrid .dwInspector{max-height:none;overflow:visible}}
@container(max-width:360px){.dwTerminal .dwLegend{gap:8px}.dwTerminal .dwMapReading{padding:8px 10px}}
`
