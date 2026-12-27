export const wirePalette = `
.dwNetwork{--item-ink:#97520a;--site-ink:#425ba0;--state-ink:#00704e}
[data-mode=night] .dwNetwork{--item-ink:#f5b986;--site-ink:#afbaff;--state-ink:#78d7ad}
`
export const overviewStyle = `
.dwNetViews,.dwOverviewTools,.dwOverviewTools>span,.dwNetRef,.dwBranchTop,.dwBranchLink{display:flex;align-items:center}
.dwNetViews,.dwOverviewTools{gap:5px;flex-wrap:wrap}
.dwNetOverview{min-width:0;container-type:inline-size}
.dwOverviewTools{padding:8px 12px 4px}
.dwOverviewTools>span{margin-left:auto;gap:6px;color:var(--mute);font:12px var(--mono)}
.dwTerminal .dwNetwork .dwOverviewTools input{flex:1 1 130px;width:0;min-width:min(130px,100%);font-size:13px;padding:4px 8px}
.dwOverviewKey{font:12px/1.55 system-ui;color:var(--mute);padding:3px 12px 9px}
.dwOverviewPort{max-height:clamp(270px,52vh,620px);overflow:auto;scrollbar-width:thin;overscroll-behavior:contain;
  background:radial-gradient(var(--mesh) .8px,transparent 1px) 0 0/14px 14px,var(--plot);border-top:1px solid var(--edge)}
.dwNetDesk .dwOverviewPort{max-height:clamp(250px,calc(90vh - 350px),66vh)}
.dwNetBranches{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,264px),1fr));align-items:start;gap:10px;padding:10px}
.dwNetBranch{background:var(--card);border:1px solid var(--edge);border-top:2px solid var(--mark);padding:0 9px 7px;min-width:0}
.dwNetBranch[data-kind=faction]{border-top-color:var(--org)}
.dwBranchTop{padding:6px 0;gap:4px;justify-content:space-between;border-bottom:1px solid var(--edge)}
.dwBranchTop small,.dwBranchLink small,.dwNetBranch>small,.dwNetMatrix small{font:12px/1.5 system-ui;color:var(--mute);flex:none}
.dwBranchTop small{margin-left:auto}
.dwNetRef{gap:1px;min-width:0;overflow:hidden;max-width:100%}
.dwe.dwTerminal .dwNetwork .dwNetRef button{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border:0;
  text-align:left;padding:2px;background:none;font-size:13px;color:var(--ink)}
.dwe.dwTerminal .dwNetwork .dwNetRef button:hover{color:var(--accent);text-decoration:underline}
.dwe.dwTerminal .dwNetwork .dwNetRef button:focus-visible{outline-offset:-2px}
.dwe.dwTerminal .dwNetwork .dwNetRef button+button{color:var(--mark);width:23px;flex:none;text-align:center}
.dwe.dwTerminal .dwNetwork .dwBranchTop button:first-child{font-weight:700;font-size:15px}
.dwe.dwTerminal .dwNetwork .dwNetRef[data-kind=faction] button{color:var(--org)}
.dwBranchLink{position:relative;gap:4px;padding:2px 0 2px 13px}
.dwBranchLink:before,.dwBranchLink:after{content:'';position:absolute;left:3px;border-left:1px solid var(--edge);height:50%;top:0}
.dwBranchLink:before{border-bottom:1px solid var(--edge);width:7px}
.dwBranchLink:after{top:50%}
.dwBranchLink:last-child:after{display:none}
.dwBranchLink[data-hint=true]:before{border-bottom-style:dashed}
.dwe.dwTerminal .dwNetwork .dwBranchLabel{margin-left:auto;max-width:45%;flex:none;overflow:hidden;white-space:nowrap;
  text-overflow:ellipsis;border-color:transparent;background:var(--wash);font-size:12px;padding:2px 5px;color:var(--mute)}
.dwe.dwTerminal .dwNetwork .dwBranchLink[data-hint=true] .dwBranchLabel{border:1px dashed var(--rule)}
.dwe.dwTerminal .dwNetwork .dwBranchLabel[data-member=true]{color:var(--mark);background:color-mix(in srgb,var(--mark) 9%,transparent)}
.dwe.dwTerminal .dwNetwork .dwBranchLabel[data-hot=true]{box-shadow:inset 2px 0 var(--flare)}
.dwe.dwTerminal .dwNetwork .dwBranchLabel:is(:hover,[aria-pressed=true]){border-color:var(--accent);color:var(--accent)}
.dwe.dwTerminal .dwNetwork .dwMoreTies{display:block;margin:3px auto 0;padding:2px 8px;font-size:12px;color:var(--accent);border:0}
.dwNetMatrix{border-spacing:0;border-collapse:separate;width:max-content;min-width:100%;font-size:13px;isolation:isolate}
.dwNetMatrix :is(th,td){background:var(--card);text-align:center;padding:0;border:solid var(--edge);border-width:0 1px 1px 0}
.dwNetMatrix thead th{position:sticky;top:0;z-index:2;vertical-align:bottom;color:var(--org)}
.dwNetMatrix tr th:first-child{position:sticky;left:0;z-index:1;text-align:left;padding:1px 6px;background:var(--plot)}
.dwNetMatrix thead tr th:first-child{z-index:3;vertical-align:middle}
.dwNetMatrix th .dwNetRef{display:inline-flex;vertical-align:middle;max-width:110px}
.dwNetMatrix .dwNetRef+small{float:right;line-height:28px}
.dwNetMatrix tbody tr:hover td{background:var(--focus-fill)}
.dwNetMatrix td button span{display:inline-block;vertical-align:middle;white-space:nowrap;max-width:6em;margin-left:3px;text-overflow:ellipsis;overflow:hidden}
.dwe.dwTerminal .dwNetwork .dwNetMatrix :is(th,td)>button{border:0;min-width:34px;width:100%;height:100%;padding:2px 4px;color:var(--mute)}
.dwe.dwTerminal .dwNetwork .dwNetMatrix th>button{writing-mode:vertical-rl;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
  max-height:106px;min-height:50px;height:auto;text-align:left;padding:8px;color:var(--org);font-weight:600}
.dwe.dwTerminal .dwNetwork .dwNetMatrix td>button[data-member=true]{color:var(--mark);background:color-mix(in srgb,var(--mark) 12%,var(--card))}
.dwe.dwTerminal .dwNetwork .dwNetMatrix td>button:is(:hover,[aria-pressed=true]){background:var(--accent);color:var(--card)}
`
export const networkStyle = `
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
.dwTerminal .dwNetwork .dwIndependent{font-size:13px;container-type:inline-size;border-block:1px solid var(--edge);background:var(--ground)}
.dwe.dwTerminal .dwNetwork button.dwFreeTitle{display:flex;align-items:center;justify-content:space-between;gap:3px 12px;flex-wrap:wrap;
  width:100%;border:0;border-radius:0;text-align:left;padding:7px 12px;background:var(--wash);color:var(--ink)}
.dwFreeTitle b{color:var(--mark)}
.dwFreeTitle[aria-expanded=true] b,.dwFreeTitle:hover b{color:var(--accent)}
.dwFreeTitle span,.dwFreeGuide,.dwFreePage,.dwFreeEntry small{color:var(--mute);font-size:12px}
.dwFreeTools,.dwFreePage,.dwFreeEntry>div:first-child,.dwFreeEvidence>div{display:flex;align-items:center;gap:6px;padding:5px 12px}
.dwFreeTools,.dwFreePage{flex-wrap:wrap}
.dwFreeTools{padding-top:9px}
.dwFreeTools>div{display:flex;gap:3px}
.dwTerminal .dwNetwork .dwFreeTools input{flex:1 1 128px;width:0;min-width:min(110px,100%);max-width:100%;padding:4px 8px;font-size:13px;min-height:29px}
.dwFreeGuide{padding:0 12px 8px}
.dwFreePage>span:first-child{margin-right:auto}
.dwFreeEntry,.dwFreePage{border-top:1px solid var(--edge)}
.dwFreeEntry>div:first-child>span{font-size:12px;width:68px;flex:none}
.dwe.dwTerminal .dwNetwork button.dwFreeCard{flex:1;min-width:0;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;text-align:left;
  font-weight:600;border-color:transparent;background:transparent;padding:3px 0}
.dwe.dwTerminal .dwNetwork button.dwFreeCard:hover{text-decoration:underline}
.dwFreeEvidence{padding:3px 2px;background:var(--tint);border-left:3px solid var(--accent)}
.dwFreeEvidence>div{justify-content:space-between;overflow-wrap:anywhere;font-size:12px;color:var(--mute)}
.dwFreeEvidence span{display:block;color:var(--ink);font-size:13px}
.dwFreeEvidence b{color:var(--mark)}
.dwFreeEvidence button{flex:none}
.dwFreeEvidence>button{margin:4px 12px}
@container(max-width:425px){
  .dwe.dwTerminal .dwIndependent :is(button,select){padding:3px 6px;font-size:12px}
  .dwFreeTitle span{margin-left:auto}
  .dwFreeTools>div{width:100%}
  .dwFreeTools>div button{flex:auto}
  .dwFreeEntry>div:first-child>span{width:61px}
  .dwFreeEvidence>div{align-items:flex-start;flex-direction:column}
}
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
.dwNetLegend button:first-of-type{margin-left:auto}
.dwNetDesk[aria-label="实体档案"]{width:min(94vw,820px)}
${overviewStyle}
.dwNetInspect .dwNetDetail{scroll-margin-block:110px 20px}
.dwNetField[data-zoom=true]{cursor:grab}
.dwCompound,.dwNetField{touch-action:pan-x pan-y;overflow-anchor:none}
.dwFreeStage{position:relative;min-width:0}
.dwFreeStage .dwFrameTip span{overflow-wrap:anywhere}
.dwFreeStage .dwNetField svg{height:auto}
.dwFreeStage .dwFreeWire{cursor:pointer}
.dwFreeStage .dwFreeWire:is(:focus-visible,:hover){opacity:1}
.dwNetGrid .dwNetField[data-star=true]{display:block}
.dwNetField[data-zoom=true]:active{cursor:grabbing}
.dwNetField{--field-limit:62vh;overflow:auto;max-height:var(--field-limit);overscroll-behavior:contain;user-select:none;background:radial-gradient(var(--mesh) .8px,transparent 1px) 0 0/18px 18px,radial-gradient(ellipse at center,var(--plot-center),var(--plot-edge))}
.dwNetField svg{display:block;max-width:none;margin:auto}
.dwNetField g{cursor:pointer}
.dwNetField g:is(:focus-visible,:hover) rect{fill:var(--focus-fill);stroke:var(--ink)}
.dwNetField g:is(:focus-visible,:hover) path:last-of-type{stroke:var(--ink)}
.dwe.dwTerminal .dwNetwork button.dwFrameAside{display:none}
@container(min-width:980px){
  .dwe.dwTerminal .dwNetwork button.dwFrameAside{display:inline-block}
}
@container(max-width:979px){
  .dwNetGrid[data-compound=true]{display:block}
  .dwNetGrid[data-compound=true] .dwNetInspect{contain:none;min-height:0;display:block}
  .dwNetGrid[data-compound=true] .dwNetRows{max-height:230px;overflow:auto}
}
.dwNetGrid[data-compound=true][data-side=false]{display:block}
.dwNetGrid[data-compound=true][data-side=false] .dwNetInspect{contain:none;min-height:0;display:block;border-left:0}
.dwNetGrid[data-compound=true][data-side=false] .dwNetRows{max-height:230px;overflow:auto}
.dwFrameZoom{display:flex;gap:4px;flex-wrap:wrap;align-items:center;margin-left:auto}
${wirePalette}
.dwFrameKey{display:flex;align-items:center;flex-wrap:wrap;gap:2px 5px;padding:5px 12px;font-size:12px;border-top:1px solid var(--edge)}
.dwFrameKey b{color:var(--mute);font-weight:500}
.dwe.dwTerminal .dwNetwork .dwFrameKey button{display:flex;align-items:center;gap:5px;font-weight:600;font-size:12px;
  border:1px solid transparent;padding:2px 5px;min-height:24px;border-radius:2px}
.dwe.dwTerminal .dwNetwork .dwFrameKey button:is(:hover,[aria-pressed=true]){border-color:currentColor;background:color-mix(in srgb,currentColor 9%,var(--card))}
.dwe.dwTerminal .dwNetwork .dwFrameKey button.dwSettingWires{border-color:var(--accent);color:var(--card);background:var(--accent);
  padding:4px 10px;min-height:30px;font-size:13px;gap:6px;white-space:nowrap;border-radius:5px;margin-right:3px}
.dwe.dwTerminal .dwNetwork .dwFrameKey button.dwSettingWires[aria-expanded=true]{color:var(--accent);background:var(--tint)}
.dwSettingWires[aria-expanded=true] svg{transform:scaleX(-1)}
.dwe.dwTerminal .dwNetwork .dwFrameKey button.dwSettingWires:is(:hover,:focus-visible){outline:2px solid var(--accent);outline-offset:1px}
.dwFrameKey button[data-kind]:before{content:'';width:16px;border-bottom:2px solid currentColor}
.dwFrameKey button[data-kind=hint]:before{border-bottom-style:dashed}
.dwFrameKey small{margin-left:auto;color:var(--mute);font:12px/1.55 system-ui}
.dwFrameStage{position:relative;min-width:0}
.dwFrameBridge{color:#275972}
[data-mode=night] .dwFrameBridge{color:#9dd8eb}
.dwFrameBridge:is(:hover,:focus-visible,[data-active=true]),[data-mode=night] .dwFrameBridge[data-active=true]{color:var(--accent);opacity:1}
.dwFrameBridge text{font-variant-numeric:tabular-nums}
.dwBridgeList{position:absolute;top:8px;max-height:calc(100% - 16px);display:flex;flex-direction:column;gap:6px;
  width:min(360px,calc(100% - 16px));box-sizing:border-box;border-radius:6px;background:var(--card);color:var(--ink);padding:10px;
  border:1px solid var(--edge);box-shadow:0 6px 24px #12233630;font-size:13px;overflow:auto;overscroll-behavior:contain}
.dwBridgeList[data-side=right]{right:8px}
.dwBridgeList[data-side=left]{left:8px}
.dwBridgeList>div:first-child{display:flex;align-items:center;justify-content:space-between;gap:8px;overflow-wrap:anywhere}
.dwBridgeList small{color:var(--mute);font-size:12px}
.dwe.dwTerminal .dwNetwork .dwBridgeList input{box-sizing:border-box;width:100%;min-height:30px;font-size:13px;padding:4px 8px}
.dwBridgeRows{max-height:clamp(145px,28vh,300px);overflow:auto;overscroll-behavior:contain;min-height:46px}
.dwe.dwTerminal .dwNetwork .dwBridgeRows button{display:block;width:100%;text-align:left;border:0;border-top:1px solid var(--edge);
  padding:7px 5px;font-size:13px;line-height:1.45;overflow-wrap:anywhere;white-space:normal;background:var(--card)}
.dwe.dwTerminal .dwNetwork .dwBridgeRows button:is(:hover,:focus-visible){background:var(--focus-fill);color:var(--accent)}
.dwFrameTip{position:absolute;bottom:6px;inset-inline:10px;pointer-events:none;text-align:center}
.dwFrameTip span{display:inline-block;max-width:min(100%,780px);padding:5px 12px;background:var(--card);color:var(--ink);
  border:1px solid var(--edge);border-radius:2px;box-shadow:0 2px 12px #12233623;font-size:13px;overflow-wrap:anywhere}
.dwCompound{--frame-height:clamp(320px,62vh,760px);min-width:0;max-height:var(--frame-height);overflow:auto;overscroll-behavior:contain;cursor:grab;
  background:radial-gradient(var(--mesh) .7px,transparent 1px) 0 0/16px 16px,var(--plot);border-top:1px solid var(--edge);user-select:none}
.dwNetDesk .dwCompound{--frame-height:clamp(290px,calc(94vh - 256px),74vh)}
.dwCompound:active{cursor:grabbing}
.dwCompound svg{display:block;margin:auto;max-width:none;height:auto}
.dwCompound :is([role=button],.dwFrameLabel){cursor:pointer}
.dwCompound .dwFrameWire:is(:hover,:focus-visible){opacity:1}
.dwCompound .dwFrameWire:is(:hover,:focus-visible) .dwWireStroke{stroke-width:3;stroke:var(--ink)}
.dwFrameBadge [role=button]:is(:hover,:focus-visible) rect,.dwFrameLabel:hover rect{stroke:var(--ink);stroke-width:1.4}
.dwFrameBadge [role=button]:is(:hover,:focus-visible) text,.dwFrameLabel:hover text{fill:var(--ink)}
.dwNetViews{background:var(--ground);border-radius:2px;padding:3px;gap:2px}
.dwTerminal .dwNetDisplay{margin:0;padding:0;border:0;min-width:0}
.dwTerminal .dwNetDisplay[open]{flex:1 0 100%;background:var(--wash)}
.dwTerminal .dwNetDisplay>summary{padding:5px 8px;cursor:pointer;font-size:13px;color:var(--mute)}
.dwNetDisplay .dwNetViews{margin-right:auto}
@container(max-width:440px){
  .dwe.dwTerminal .dwNetwork .dwNetViews button{font-size:12px;padding:3px 4px}
  .dwTerminal .dwNetwork .dwNetHead{gap:6px}
}
@container(max-width:979px){
  .dwNetDisplay .dwNetViews{flex:1 0 100%;box-sizing:border-box;justify-content:flex-start}
}
.dwe.dwTerminal .dwNetwork .dwNetViews button:not(:hover,[aria-pressed=true]){background:transparent;border-color:transparent;color:var(--mute)}
.dwe.dwTerminal .dwNetwork .dwNetViews button[aria-pressed=true]{font-weight:650}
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
