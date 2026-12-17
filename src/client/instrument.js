// Scoped to the two DSH world surfaces. Chat and host controls inherit the host theme.
export const instrument = `
.dwe.dwTerminal{
  color-scheme:light;
  --ground:#eaeae5;--card:#fbfbf8;--ink:#1e282b;--mute:#556166;--edge:#c9ceca;--accent:#a83a0a;--flare:#fb5814;
  --wash:#1d303909;--tint:#fa5e121a;--grid:#5564640b;--mono:Consolas,"SFMono-Regular",monospace;
  --plot:#f7f7f1;--plot-center:#fffefa;--plot-edge:#e4e7df;--rule:#758483;--mesh:#3a4e5316;
  --mark:#06685f;--org:#654787;--gold:#855506;--danger:#aa301f;--blue:#285c8c;--rose:#913766;
  --focus-fill:#ffe2ce;--particle:#2c5657;--active-ink:#ffffff;
  --pad:clamp(12px,1.2vw,20px);
  background-color:var(--ground);color:var(--ink);padding:10px var(--pad) 18px;
  background-image:linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);
  background-size:24px 24px;accent-color:var(--flare);scrollbar-color:var(--mute) var(--ground);
}
.dwe.dwTerminal[data-mode=night]{
  color-scheme:dark;--ground:#10171b;--card:#182126;--ink:#e4ebec;--mute:#a4b7bf;--edge:#36474e;
  --accent:#6cecdc;--flare:#51e4d4;--wash:#dafbff0a;--tint:#53ece51a;--grid:#abdfed09;
  --plot:#0e191e;--plot-center:#1a3038;--plot-edge:#091217;--rule:#77909b;--mesh:#a3d8e317;
  --mark:#91bffc;--org:#ceafff;--gold:#ffd083;--danger:#ff9785;--blue:#86dbe8;--rose:#ffa4ce;
  --focus-fill:#1d4546;--particle:#8fccde;--active-ink:#0a1b1e;
}
.dwTerminal .dwHeading{
  position:relative;isolation:isolate;display:flex;justify-content:space-between;align-items:center;
  margin:0 0 14px;padding:14px;border-bottom:1px solid var(--edge);
  background:linear-gradient(100deg,var(--card),transparent 74%);
}
.dwTerminal .dwHeading:after{
  content:'';position:absolute;bottom:-1px;left:var(--pad);height:3px;width:56px;background:var(--flare);
}
.dwTerminal .dwOrbit{position:absolute;height:100%;width:310px;right:10%;top:0;z-index:-1;pointer-events:none}
.dwTerminal .dwIdentity{max-width:55%;min-width:0}
.dwTerminal .dwBrand{display:flex;align-items:center;gap:9px;font:700 11px var(--mono);letter-spacing:.16em}
.dwTerminal .dwBrand svg{color:var(--flare)}
.dwTerminal .dwHeading h2{font:750 25px/1.25 system-ui,sans-serif;letter-spacing:.03em;margin:7px 0 2px}
.dwTerminal .dwHeading small{font:12px/1.45 var(--mono)}
.dwTerminal .dwHeadTools{display:flex;align-items:center;align-self:start;gap:4px}
.dwTerminal .dwHeadTools button[title],.dwTerminal .dwMore summary{
  display:grid;place-items:center;background:var(--card);border:1px solid var(--edge);width:31px;height:31px;padding:0;box-sizing:border-box
}
.dwTerminal .dwMore{padding:0}
.dwTerminal .dwMore div{border-radius:2px;top:36px;background:var(--card);color:var(--ink)}
.dwTerminal .dwMore button{text-align:start}
.dwTerminal .dwLaunch{background:var(--card);padding:18px;border-top:2px solid var(--ink)}
.dwTerminal .dwLaunch input{width:100%;margin-bottom:5px}
.dwTerminal .dwLaunch button{flex:auto;min-height:44px}
.dwTerminal .dwLaunch button:first-child{background:var(--ink);color:var(--ground)}
.dwTerminal .dwBody :is(button,input,select,textarea),.dwTerminal :is(button,input,select,textarea,blockquote),.dwTerminal .dwBody :is(.dwScene,.dwChart,.dwBlock,.dwSummary,.dwModes,.dwPursuit,.dwRevision,.panel,.scroll,aside,.dwSelected,.dwFeel){border-radius:2px}
.dwTerminal .dwBody :is(select,input,textarea),.dwTerminal option{background-color:var(--card);color:var(--ink)}
.dwTerminal .dwBody :is(button,summary):hover:not(:disabled),.dwTerminal .dwLaunch button:not(:first-child):enabled:hover{background-color:var(--tint);color:var(--accent)}
.dwTerminal :is(summary,button,input,textarea,select):focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.dwTerminal .dwBody :is(.primary,.atlas button.active,.dwLinks button:first-child,.dwModes button[aria-pressed=true]){
  background:var(--ink);color:var(--card);border-color:var(--ink)
}
.dwTerminal .dwBody :is(.primary,.dwLinks button:first-child):hover{background:var(--accent);color:var(--card)}
.dwTerminal .dwModes{background:none;padding:0;gap:0;border:1px solid var(--edge)}
.dwTerminal .dwModes button{padding:6px 14px}
.dwTerminal .dwModes button+button{border-left:1px solid var(--edge)}
.dwTerminal nav{gap:0;background:var(--card);border:1px solid var(--edge);margin:0 0 12px}
.dwTerminal nav button{flex:1;padding:9px;font-weight:600}
.dwTerminal nav button[aria-pressed=true]{background:var(--tint);box-shadow:inset 0 -3px var(--flare)}
.dwTerminal .dwBody :is(.dwBlock,.dwScene,.dwRevision,.dwBook aside,.dwPaper,.dwPursuit,.dwSummary,.panel){
  background:var(--card);border:1px solid var(--edge)
}
.dwTerminal .dwBody :is(.dwBlock,.dwScene,.dwRevision,.dwPursuit){padding:12px 15px;margin-block:10px}
.dwTerminal .dwBody .dwScene{position:relative;border-left:3px solid var(--flare)}
.dwTerminal .dwScene .dwFlex small,.dwTerminal .dwBlock>.dwFlex strong,.dwTerminal .atlas .panel h2{letter-spacing:.06em;font-weight:680;color:var(--ink)}
.dwTerminal .dwScene h3{font:700 19px/1.5 Georgia,SimSun,serif}
.dwTerminal .dwScene .dwFlex button{padding:0 2px;font-size:12px}
.dwTerminal .dwScene p{line-height:1.75;margin-block:4px}
.dwTerminal .dwScene .line{margin-top:8px}
.dwTerminal .dwPerson{padding:3px 8px;background:var(--wash);border:0}
.dwTerminal .dwPerson i{border-radius:0;transform:rotate(45deg);margin-right:8px}
.dwTerminal .dwPulse>.dwFlex,.dwTerminal .dwChart>.dwFlex{border-bottom:1px solid var(--edge);padding-bottom:8px}
.dwTerminal .dwPulse>.dwFlex strong:before,.dwTerminal .atlas .panel h2:before{content:'';display:inline-block;width:4px;height:12px;background:var(--flare);margin-right:8px}
.dwTerminal .dwItem em{border-radius:1px;font-weight:600;line-height:1.75}
.dwTerminal .dwBody .dwItem em{color:var(--ink)}
.dwTerminal .dwPulse .dwSources{margin-left:0}
.dwTerminal .dwCall{background:var(--ink);color:var(--card);padding:11px 13px;border-left:4px solid var(--flare)}
.dwTerminal .dwCall b{white-space:nowrap}
.dwTerminal .dwSummary{padding:11px 0}
.dwTerminal .dwHistoryNotice{padding:9px 12px;border-left:3px solid var(--flare);background:var(--tint);margin:10px 0;font-size:13px}
.dwTerminal .dwClueProof{background:var(--card);border:1px solid var(--edge);padding:12px 14px;margin:12px 0;overflow-wrap:anywhere}
.dwTerminal .dwClueProof .dwFlex{flex-wrap:wrap;gap:6px}
.dwTerminal .dwClueProof h3{margin:0}
.dwTerminal .dwProofItem{border-top:1px solid var(--edge);padding-top:9px;margin-top:9px}
.dwTerminal .dwProofItem>strong{display:block;margin:3px 0 9px}
.dwTerminal .dwProofItem>small,.dwTerminal .dwCitation b{color:var(--accent);font-weight:600}
.dwTerminal .dwProofItem .dwCitation{background:var(--wash);padding:6px 9px;margin:5px 0;font-size:13px}
.dwTerminal .dwCitation mark{background:var(--tint);color:var(--accent);border-bottom:1px solid var(--flare)}
.dwTerminal .dwCitation p{white-space:pre-wrap;font:15px/1.85 Georgia,SimSun,serif;margin:4px 0}
.dwTerminal .dwProofItem .dwFlex{margin-top:10px}
.dwTerminal .dwReadThrough{max-width:40em;margin:10px auto;overflow-wrap:anywhere}
.dwTerminal .dwReadThrough h4{font-size:18px;margin:1em 0 .5em}
.dwTerminal .dwReadThrough p{margin:.5em 0;text-indent:2em}
.dwTerminal .dwSummary div+div{border-left:1px solid var(--edge)}
.dwTerminal .dwSummary strong{font:700 22px/1.3 var(--mono)}
.dwTerminal .dwBody .dwResponse{border-left:3px solid var(--flare)}
.dwTerminal blockquote{border-color:var(--flare)}
.dwTerminal .dwBook .dwPaper{box-sizing:border-box;padding:clamp(8px,2cqw,24px)}
.dwTerminal .atlas{--edge:inherit;--tint:inherit}
.dwTerminal .atlas .panel h2{font-size:14px}
.dwTerminal .atlas .scroll table :is(th,td):first-child{background:var(--card);color:var(--ink)}
.dwTerminal .atlas .scroll table button{border-radius:1px;border-left:2px solid var(--flare)}
.dwTerminal .atlas table th{font:600 12px/1.45 var(--mono)}
.dwTerminal .atlas input[type=range]{accent-color:var(--accent)}
.dwTerminal .atlas .laneDot{border-radius:0}
.dwTerminal .atlas .pill{border-radius:1px;color:var(--accent)}
.dwTerminal .atlas .bar{margin-bottom:8px}
@container(max-width:580px){
  .dwTerminal .dwOrbit{right:0;width:54%}
  .dwTerminal .dwHeading h2{font-size:22px}
}
@container(max-width:400px){
  .dwTerminal .dwHeading{padding-block:11px}
  .dwTerminal .dwHeading .dwOrbit{right:0;top:24%;height:76%;width:51%}
  .dwTerminal .dwBody :is(.dwScene,.dwBlock,.dwPursuit,.dwRevision){padding:10px}
  .dwTerminal .dwBrand{letter-spacing:.08em}
  .dwTerminal .dwModes button{padding-inline:8px}
  .dwTerminal .dwHeading small{font-size:11px}
}
@media(prefers-reduced-motion:no-preference){
  .dwTerminal .dwOrbit{animation:dwProject .22s ease-out}
  @keyframes dwProject{from{opacity:0;transform:translateX(-6px)}}
}
@media(prefers-reduced-motion:reduce){.dwTerminal button{transition:none}}

.dwTerminal .dwBody .dwChart{
  --cursor:var(--accent);--slot:clamp(76px,18cqw,148px);--end:32px;
  color:var(--ink);background:var(--plot);border:1px solid var(--edge);border-radius:0;position:relative;
  padding:12px 16px;clip-path:polygon(0 0,calc(100% - 11px) 0,100% 11px,100% 100%,0 100%);
  box-shadow:inset 3px 0 var(--flare);
}

.dwTerminal .dwChart>.dwFlex{margin-bottom:5px}
.dwTerminal .dwChart strong:before{content:'';display:inline-block;background:repeating-linear-gradient(115deg,var(--cursor) 0 3px,transparent 3px 5px);width:15px;height:11px;margin-right:8px}
.dwTerminal .dwChart button:focus-visible{outline-color:var(--cursor)}
.dwTerminal .dwScope{position:relative}
.dwTerminal .dwMeasure{position:absolute;inset:0 var(--end) 0 var(--slot);pointer-events:none;
  background-image:linear-gradient(90deg,var(--mesh) 1px,transparent 1px),linear-gradient(var(--mesh) 1px,transparent 1px);
  background-size:10% 100%,100% 14px}
.dwTerminal .dwNeedle{position:absolute;height:100%;border-left:1px dashed var(--cursor)}
.dwTerminal .dwNeedle:before{content:'';position:absolute;top:-4px;left:-4px;border:4px solid transparent;border-top-color:var(--cursor)}
.dwTerminal .dwLane{display:grid;grid-template-columns:var(--slot) 1fr var(--end);align-items:center;height:30px}
.dwTerminal .dwLane small{font:12px var(--mono);text-align:right}
.dwTerminal .dwLane .dwLaneTitle{width:calc(100% - 14px);padding:4px 0;white-space:nowrap;text-align:left;text-overflow:ellipsis;overflow:hidden;border:none;font-size:12px;color:var(--lane)}
.dwTerminal .dwLaneTitle[aria-pressed=true]{text-decoration:underline}
.dwTerminal .dwRail{position:relative;background:color-mix(in srgb,var(--lane) 32%,transparent);height:1px}
.dwTerminal .dwRail button.dwPoint{display:grid;place-items:center;position:absolute;padding:0;top:50%;transform:translate(-50%,-50%);width:26px;height:26px;background:none;border:none}
.dwTerminal .dwPoint i{display:grid;place-items:center;background:var(--lane);color:var(--active-ink);font:700 11px var(--mono);width:18px;height:17px}
.dwTerminal .dwPoint i:empty{width:8px;height:8px;transform:rotate(45deg)}
.dwTerminal .dwPoint i.dwSource{outline:1px solid var(--cursor);outline-offset:2px}
.dwTerminal .dwPoint[aria-pressed=true] i,.dwTerminal .dwPoint:hover i{background:var(--cursor);outline:1px solid var(--cursor);outline-offset:3px;box-shadow:0 0 12px var(--cursor)}
.dwTerminal .dwScale{display:flex;justify-content:space-between;position:relative;margin:0 var(--end) 7px var(--slot);font:11px/1.7 var(--mono);color:var(--mute)}
.dwTerminal .dwScale span:first-child{transform:translateX(-50%)}
.dwTerminal .dwScale span:last-child{transform:translateX(50%)}
.dwTerminal .dwScale span:nth-child(2):not(:last-child){position:absolute;transform:translateX(-50%)}
.dwTerminal .dwTransport{display:grid;grid-template-columns:32px minmax(0,1fr) 32px;gap:4px}
.dwTerminal .dwTransport button{padding:0;font-size:21px;line-height:32px;background:var(--wash)}
.dwTerminal .dwTransport .dwReadout{display:flex;align-items:center;justify-content:space-between;gap:9px;padding:0 9px;font-size:13px}
.dwTerminal .dwReadout span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1;text-align:left}
.dwTerminal .dwReadout b{color:var(--cursor);font:700 13px var(--mono)}
.dwTerminal .dwChart :is(.dwTransport,.dwLane) button:hover:not(:disabled){color:var(--accent);background-color:var(--tint)}
@media(prefers-reduced-motion:no-preference){.dwTerminal .dwNeedle{transition:left .18s ease-out}}
@container(max-width:400px){.dwTerminal .dwBody .dwChart{--slot:69px;--end:26px;padding:10px}}

.dwTerminal .atlas .scroll svg{background-color:var(--card);
  background-image:radial-gradient(var(--edge) .9px,transparent 1px);background-size:14px 14px}
.dwTerminal .atlas .scroll svg path[stroke]{stroke:var(--mute)}
.dwTerminal .atlas .scroll svg path[transform]{fill:var(--accent)}
.dwTerminal .atlas .scroll svg rect{fill:var(--ground);rx:2px}
.dwTerminal .atlas .scroll svg text{fill:var(--ink)}
.dwTerminal .atlas .scroll svg rect[cursor]{fill:var(--ink)}
.dwTerminal .atlas .scroll svg text[role=button]{fill:var(--card);font-weight:600}
.dwTerminal .atlas .scroll svg rect:has(+ text[aria-pressed=true]){fill:var(--accent);stroke:var(--flare);stroke-width:2px}
.dwTerminal .atlas .scroll svg rect:has(+ text[role=button]:focus-visible){stroke:var(--flare);stroke-width:3px}
.dwTerminal .atlas .scroll svg rect[cursor]:hover{fill:var(--accent)}
.dwTerminal .dwBody .atlas .panel .scroll table .active{color:var(--card);background:var(--ink)}
.dwTerminal .dwBody .dwCall:hover{color:var(--card);background:var(--accent)}
.dwTerminal .dwBody .dwSummary{background:var(--card)}
.dwTerminal .dwPaper article{background:var(--card)}
.dwTerminal .dwHeading:has(.dwMore[open]){z-index:4}
`
