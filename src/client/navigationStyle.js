export const navigationStyle = `
.dwe.dwTerminal .dwHeadTools{align-items:center}
.dwTerminal .dwHeadTools .dwIndexButton{height:31px;font-size:13px;padding:0 9px;letter-spacing:.08em;color:var(--ink);background:var(--card);border-color:var(--edge)}
.dwIndexButton:before{content:"";display:inline-block;width:12px;height:12px;vertical-align:-1px;margin-right:6px;background:conic-gradient(var(--accent) 0 0) top left/5px 5px space}
.dwTerminal .dwStations{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:10px 0}
.dwTerminal .dwStations button{display:grid;position:relative;text-align:left;gap:4px;min-width:0;padding:12px 14px;background:linear-gradient(110deg,var(--card) 50%,var(--wash)),var(--card);border:1px solid var(--edge);border-top:2px solid var(--ink);clip-path:polygon(0 0,calc(100% - 9px) 0,100% 9px,100% 100%,0 100%)}
.dwTerminal .dwStations svg{position:absolute;right:6%;top:50%;width:min(31%,92px);transform:translateY(-50%);color:var(--accent)}
.dwTerminal .dwStations b{font-size:15px;font-weight:680;letter-spacing:.03em}
.dwTerminal .dwStations button:hover{border-color:var(--flare);background:var(--tint)}
.dwTerminal .dwStations button:focus-visible{outline-offset:-4px}
.dwTerminal .dwStations small{font-size:12px}
.dwTerminal .dwIndex{padding:0;background:var(--card);color:var(--ink);margin:auto;width:min(820px,94vw);max-height:85vh;overflow:auto;border:1px solid var(--edge);border-top:4px solid var(--flare);box-shadow:0 22px 64px #030a1350;overscroll-behavior:contain}
.dwTerminal .dwIndex::backdrop{background:#111f2890;backdrop-filter:blur(5px)}
.dwIndex>div{padding:16px clamp(14px,2vw,28px) 24px}
.dwIndex>div>.dwIndexControls{position:sticky;z-index:1;top:0;padding:12px 0 8px;margin-top:-12px;background:var(--card)}
.dwIndex .dwIndexGrid section{border:none;padding:0}
.dwTerminal .dwIndexGrid button:focus-visible{outline-offset:-2px}
.dwTerminal .dwIndexGrid button:focus{scroll-margin-top:145px}
.dwIndexHint{display:flex;align-items:center;justify-content:space-between;margin-top:6px;gap:8px}
.dwIndexHint [role=status]{font:12px var(--mono);white-space:nowrap}
.dwIndex header{display:flex;gap:16px;align-items:center;margin:0 0 14px}
.dwIndex header strong{font-size:19px;white-space:nowrap}
.dwIndex header button{margin-left:auto;white-space:nowrap}
.dwIndex header small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dwIndex header small,.dwIndex h3 small{color:var(--accent);font:600 12px var(--mono);letter-spacing:.08em}
.dwe.dwTerminal .dwIndex input{box-sizing:border-box;width:100%;padding:10px 14px;background:var(--wash);border-left:3px solid var(--flare)}
.dwIndexGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,305px),1fr));gap:0 26px;align-items:start}
.dwTerminal .dwIndexGrid h3{display:flex;gap:12px;align-items:center;color:var(--ink);font-size:15px;border-bottom:2px solid var(--ink);padding:4px 0 7px;margin:14px 0 3px}
.dwTerminal .dwIndexGrid button{display:grid;grid-template-columns:6em 1fr;align-items:center;width:100%;gap:8px;text-align:left;padding:9px 6px;border:0;border-bottom:1px solid var(--edge)}
.dwIndexGrid [aria-current=page]{color:var(--accent);background:var(--tint)}
.dwTerminal .dwTrail,.dwTerminal .dwEventJump{display:flex;align-items:center;gap:10px;margin:10px 0;color:var(--mute);font-size:13px}
.dwTerminal .dwTrail button,.dwTerminal .dwEventJump button{color:var(--accent);background:var(--tint);border:0}
.dwTerminal .dwNetHead>strong:before,.dwTerminal .dwMapHud>span:before{content:'';display:inline-block;background:repeating-linear-gradient(115deg,var(--flare) 0 3px,transparent 3px 5px);width:15px;height:11px;margin-right:8px}
.dwTerminal .dwNetControls{padding-bottom:6px}
.dwTerminal .dwNetLegend{font-family:var(--mono)}
.dwTerminal .dwNetTime{background:var(--wash)}
.dwe.dwTerminal .dwNetRows button,.dwTerminal .dwNetDetail{overflow-wrap:anywhere}
.dwTerminal .dwTrackBar button[aria-pressed=true]{border-color:var(--accent);color:var(--accent);background:var(--tint)}
.dwTerminal .dwMoment[aria-current=time]{border-color:var(--flare);background:var(--tint)}
.dwTerminal .dwMoment[aria-current=time]>span{color:var(--accent);font-weight:700}
.dwTerminal .dwLineTop{gap:8px;z-index:4}
.dwTerminal .dwLineTop .dwHeadTools{align-self:center;flex-shrink:0}
.dwTerminal .dwLineDesk .dwMapPanel,.dwTerminal .dwNetwork{container-type:inline-size}
@container(max-width:760px){
  .dwTerminal .dwStations button{padding:10px 12px;gap:2px}
  .dwTerminal .dwStations svg{width:min(30%,68px)}
  .dwTerminal .dwStations b{font-size:14px}
  .dwTerminal .dwStations{gap:5px;grid-template-columns:repeat(2,minmax(0,1fr))}
}
@container(max-width:640px){
  .dwTerminal .dwHeadTools .dwIndexButton{padding:0 6px}
  .dwTerminal .dwIndexButton:before{display:none}
  .dwTerminal .dwLineTop strong{font-size:16px}
}
@container(max-width:400px){
  .dwe.dwTerminal .dwNetTime{gap:4px;padding:6px}
  .dwe.dwTerminal .dwNetTime button{padding:3px 6px}
  .dwTerminal .dwNetHead strong{font-size:14px}
  .dwTerminal .dwNetHead .dwHeadTools{margin-left:auto}
  .dwTerminal .dwStations button{padding:9px}
  .dwTerminal .dwStations b{font-size:13px}
  .dwTerminal .dwStations small{font-size:11px}
  .dwTerminal .dwStations svg{width:26%;right:5%}
}
@container(max-width:256px){.dwTerminal .dwStations svg{display:none}}
@media(prefers-reduced-motion:reduce){.dwTerminal *{scroll-behavior:auto!important;transition:none!important;animation:none!important}}

.dwTerminal .dwIndex.dwAuthorSettings{width:min(490px,94vw);font:14px/1.65 system-ui}
.dwTerminal .dwAuthorSettings>div{padding:22px clamp(16px,4vw,28px)}
.dwTerminal .dwAuthorSettings header{justify-content:space-between;margin-bottom:6px}
.dwTerminal .dwAuthorSettings header small{max-width:56%}
.dwTerminal .dwAuthorSettings .dwOption{margin-top:16px;padding:14px;background:var(--wash);border-left:2px solid var(--edge)}
.dwTerminal .dwAuthorSettings .dwOption:has(input:checked){border-color:var(--flare)}
.dwTerminal .dwAuthorSettings label,.dwTerminal .dwMandatory{display:flex;align-items:center;gap:12px;font-weight:600}
.dwTerminal .dwAuthorSettings .dwOption label+label,.dwTerminal .dwAuthorSettings .dwOption p+label{margin-top:12px}
.dwTerminal .dwAuthorSettings p{font-size:13px;color:var(--mute);margin:5px 0 0;line-height:1.65}
.dwTerminal .dwAuthorSettings .dwOption small{display:block;margin-top:10px;color:var(--mark)}
.dwTerminal .dwAuthorSettings select{flex:1;min-width:0;max-width:72%;width:auto;margin-left:auto}
.dwe.dwTerminal .dwAuthorSettings input[role=switch]{appearance:none;flex:none;cursor:pointer;width:34px;height:18px;border-radius:3px;padding:3px;border:0;margin:0;background:var(--mute)}
.dwe.dwTerminal .dwAuthorSettings input[role=switch]:before{display:block;content:"";width:12px;height:12px;background:var(--card);border-radius:1px}
.dwe.dwTerminal .dwAuthorSettings input[role=switch]:checked{background:var(--accent)}
.dwe.dwTerminal .dwAuthorSettings input[role=switch]:checked:before{transform:translateX(16px)}
.dwTerminal .dwMandatory{margin-top:18px}
.dwTerminal .dwMandatory small{color:var(--accent);font-size:12px}
.dwTerminal .dwAuthorSettings footer{display:flex;justify-content:flex-end;gap:8px;border-top:1px solid var(--edge);margin-top:20px;padding-top:16px}
`
