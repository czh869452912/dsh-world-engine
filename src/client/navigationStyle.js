export const navigationStyle = `
.dwTerminal .dwIndex.dwVersions{width:min(580px,94vw);overflow-wrap:anywhere}
.dwTerminal .dwVersions header{display:flex;gap:12px;align-items:center;padding-bottom:12px}
.dwTerminal .dwVersions header strong{flex:1;font-size:17px}
.dwTerminal .dwVersions h4{margin:0 0 8px;font-size:15px}
.dwTerminal .dwVersions section{border:0;border-top:1px solid var(--edge);padding:16px 0 0;margin:16px 0}
.dwTerminal .dwVersions label,.dwTerminal .dwVersions details{margin-top:12px}
.dwTerminal .dwVersions summary{cursor:pointer;color:var(--accent)}
.dwTerminal .dwVersions input:not([type=radio]),.dwTerminal .dwVersions select{min-width:0;width:100%;box-sizing:border-box;font-size:14px;padding:8px;color:var(--ink);background:var(--card);border:1px solid var(--edge)}
.dwBranchLine{display:flex;align-items:center;gap:10px;margin:8px 0}
.dwTerminal .dwBranchLine button{flex:none}
.dwBranchOrigin{background:var(--wash);border-left:3px solid var(--accent);padding:12px 14px;margin:10px 0;overflow-wrap:anywhere}
.dwBranchOrigin small,.dwVersions small{display:block;color:var(--mute)}
.dwTerminal .dwVersions fieldset{min-width:0;margin-top:12px;padding:10px 12px 14px;border:1px solid var(--edge)}
.dwTerminal .dwVersions .dwBranchChoice{display:grid;gap:5px;font-weight:400;cursor:pointer;background:var(--wash);padding:9px 12px;border-left:3px solid transparent}
.dwTerminal .dwVersions .dwConflict{border:1px solid var(--edge);padding:4px 0 10px}
.dwTerminal .dwVersions .dwConflict fieldset{margin:6px 10px 0}
.dwTerminal .dwVersions .dwConflict legend{font-size:12px;color:var(--mute);padding:0 5px}
.dwTerminal .dwVersions .dwConflict .dwDifference{white-space:pre-wrap;overflow-wrap:anywhere}
.dwTerminal .dwConflict mark{background:color-mix(in srgb,var(--accent) 16%,transparent);color:var(--ink);font-weight:700;text-decoration:underline 2px var(--accent);text-underline-offset:3px}
.dwTerminal .dwConflict .dwBranchLine{flex-wrap:wrap}
.dwTerminal .dwVersions .dwConflictText{max-height:36vh;overflow:auto;white-space:pre-wrap}
.dwTerminal .dwVersions .dwChoiceHeading{display:flex;align-items:center;gap:6px;font-weight:600}
.dwTerminal .dwVersions .dwBranchChoice:has(input:checked){border-color:var(--accent);background:var(--tint)}
.dwVersions .dwBranchChoice:has(input:checked){background:var(--tint)}
.dwTerminal .dwVersions pre,.dwVersions code,.dwBranchOrigin code{font:12px/1.6 var(--mono);overflow-wrap:anywhere;white-space:pre-wrap;user-select:text}
.dwTerminal .dwVersions pre{background:var(--wash);padding:8px}
.dwTerminal .dwVersions .dwBranchChoice input[type=radio]{display:inline-block;padding:0;flex:none;width:15px;min-width:15px;height:15px;min-height:15px;margin:0;accent-color:var(--accent)}
.dwTerminal .dwVersions footer{padding-top:12px}
.dwTerminal .dwVersions [role=alert]{white-space:pre-wrap}
.dwe.dwTerminal .dwHeadTools{align-items:center}
.dwTerminal .dwHeadTools .dwIndexButton{height:31px;font-size:13px;padding:0 9px;letter-spacing:.08em;color:var(--ink);background:var(--card);border-color:var(--edge)}
.dwIndexButton:before{content:"";display:inline-block;width:12px;height:12px;vertical-align:-1px;margin-right:6px;background:conic-gradient(var(--accent) 0 0) top left/5px 5px space}
.dwTerminal .dwStations{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin:10px 0}
.dwTerminal .dwStations button{display:grid;position:relative;text-align:left;gap:4px;min-width:0;padding:12px 14px;background:linear-gradient(110deg,var(--card) 50%,var(--wash)),var(--card);border:1px solid var(--edge);border-top:2px solid var(--ink);clip-path:polygon(0 0,calc(100% - 9px) 0,100% 9px,100% 100%,0 100%)}
.dwTerminal .dwStations svg{position:absolute;right:6%;top:50%;width:min(31%,92px);transform:translateY(-50%);color:var(--accent)}
.dwTerminal .dwStations b{font-size:15px;font-weight:680;letter-spacing:.03em}
.dwTerminal .dwStations button:hover{border-color:var(--flare);background:var(--tint)}
.dwTerminal .dwStations button:focus-visible{outline-offset:-4px}
.dwTerminal .dwStations small{font-size:12px}
.dwTerminal .dwIndex{padding:0;background:var(--card);color:var(--ink);margin:auto;width:min(820px,94vw);max-height:85vh;overflow:auto;border:1px solid var(--edge);border-top:4px solid var(--flare);box-shadow:0 22px 64px #030a1350;overscroll-behavior:contain}
.dwTerminal .dwIndex::backdrop{background:#111f2890;backdrop-filter:blur(5px)}
.dwTerminal .dwLibrary .dwImportButton,.dwProjectFile footer button{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:8px 14px}
.dwTerminal .dwLibrary .dwImportButton{font-weight:600;color:var(--accent);background:var(--card);height:31px;padding:0 9px;gap:6px}
.dwTerminal .dwLibrary .dwImportButton:hover{background:var(--tint)}
@container(max-width:315px){.dwTerminal .dwLibrary .dwImportButton svg{display:none}}
.dwTerminal .dwIndex.dwProjectFile{width:min(480px,94vw);font-size:14px;line-height:1.65}
.dwProjectFile .dwPackageInfo{background:var(--wash);padding:14px 16px;margin-bottom:14px}
.dwProjectFile .dwPackageInfo>strong{display:block;font-size:18px}
.dwProjectFile .dwPackageInfo dl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0 0;border-top:1px solid var(--edge);padding-top:10px}
.dwProjectFile .dwPackageInfo dt{font-size:12px;color:var(--mute)}
.dwProjectFile .dwPackageInfo dd{margin:0;font:600 17px/1.4 var(--mono)}
.dwTerminal .dwProjectFile .dwPickFile{display:grid;width:100%;justify-items:center;align-content:center;padding:24px 10px;gap:5px;border:1px dashed var(--accent);color:var(--accent)}
.dwProjectFile .dwPickFile svg{width:26px;height:26px}
.dwTerminal .dwProjectFile label{font-size:13px;font-weight:600;display:grid;gap:6px}
.dwProjectFile p{margin:12px 0}
.dwProjectFile footer{display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;padding-top:16px}
.dwProjectFile [role=status],.dwProjectFile [role=alert]{margin:12px 0 0;padding:10px;background:var(--tint);font-size:13px}
.dwProjectFile [role=alert]{border-left:3px solid var(--flare)}
.dwProjectFile progress{display:block;width:100%;height:8px;accent-color:var(--accent)}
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
  .dwTerminal .dwStations button:last-child{grid-column:1/-1}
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

.dwTerminal .dwIndex.dwAuthorSettings{width:min(536px,94vw);font:14px/1.65 system-ui}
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
.dwTerminal .dwAuthorSettings footer{position:sticky;bottom:0;z-index:2;background:var(--card);display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;border-top:1px solid var(--edge);margin:16px -4px -10px;padding:12px 4px}
.dwTerminal .dwJourneyReview{margin:12px 0;overflow-wrap:anywhere}
.dwTerminal .dwJourneyReview>div{padding:10px 12px;border-left:2px solid var(--edge);background:var(--wash);margin-top:6px}
.dwTerminal .dwJourneyReview>div p{margin:4px 0}
.dwTerminal .dwVolumeChoice,.dwTerminal .dwVolumeReader article header{display:flex;gap:10px;align-items:center;justify-content:space-between;margin:10px 0}
.dwTerminal .dwVolumeChoice select{flex:1;min-width:0}
.dwTerminal .dwVolumeReader{margin:12px auto 64px;max-width:700px;overflow-wrap:anywhere}
.dwTerminal .dwVolumeReader article{border-top:1px solid var(--edge);padding:10px 0;content-visibility:auto;contain-intrinsic-height:auto 400px}
.dwTerminal .dwVolumeReader p{font-family:Georgia,"Noto Serif SC","Songti SC",serif;line-height:1.95;text-indent:2em;white-space:pre-wrap;margin:.7em 0}
.dwTerminal .dwVolumeReader article header button{flex:none}
.dwTerminal .dwViewsHeading,.dwTerminal .dwViewTop,.dwTerminal .dwViewActions,.dwTerminal .dwAuthorSettings .dwGrant{display:flex;align-items:center;gap:10px;justify-content:space-between;min-width:0;overflow-wrap:anywhere}
.dwTerminal .dwViewsHeading{border-top:1px solid var(--edge);margin:12px 0;padding-top:14px}
.dwTerminal .dwViewsHeading span{margin-right:auto;color:var(--mute);font-size:12px}
.dwTerminal .dwAuthorSettings .dwViewCard,.dwTerminal .dwViewEmpty{border-left:2px solid var(--edge);background:var(--wash);padding:0 12px;margin-top:10px}
.dwTerminal .dwAuthorSettings .dwViewEmpty{padding:18px;line-height:1.8}
.dwTerminal .dwAuthorSettings .dwViewCard[data-primary=true]{border-color:var(--flare)}
.dwTerminal .dwViewTop{padding-block:6px}
.dwTerminal .dwViewTop .dwViewExpand{display:flex;flex:1;min-width:0;text-align:left;align-items:center;gap:9px;padding:6px 0;border:0;background:none;color:var(--ink);box-shadow:none;white-space:normal}
.dwTerminal .dwViewExpand b{font:12px ui-monospace,monospace;color:var(--mark)}
.dwTerminal .dwViewExpand span:first-of-type{font-weight:650;overflow-wrap:anywhere;flex:1}
.dwTerminal .dwViewExpand small{display:block;font-size:12px;font-weight:400;color:var(--mute)}
.dwTerminal .dwViewExpand>small{flex:none;color:var(--accent)}
.dwTerminal .dwAuthorSettings .dwPrimaryChoice{gap:6px;font-size:13px;border-left:1px solid var(--edge);padding-left:12px;cursor:pointer}
.dwe.dwTerminal .dwAuthorSettings input[type=radio]{height:15px;width:15px;margin:0;accent-color:var(--accent);cursor:pointer}
.dwTerminal .dwViewBody{padding:14px 0;border-top:1px solid var(--edge)}
.dwTerminal .dwViewBody>label+label,.dwTerminal .dwViewBody>p+label{margin-top:10px}
.dwTerminal .dwAuthorSettings .dwViewBody input[aria-label=手稿名称]{flex:1;min-width:0;max-width:72%;margin-left:auto}
.dwTerminal .dwViewActions{padding-top:12px;margin-top:12px;border-top:1px solid var(--edge)}
.dwTerminal .dwAuthorSettings .dwViewBody .dwIsolate{margin-top:14px}
.dwViewScope{display:block;font-size:12px;color:var(--accent)}
.dwTerminal .dwReferencePolicy{margin:10px 0;padding:12px;border-radius:10px;background:var(--tint);font-size:13px;line-height:1.55}
.dwTerminal .dwReferencePolicy p{margin:4px 0 8px}
.dwTerminal .dwReferencePolicy small{display:block;margin-top:6px}
.dwTerminal .dwReferencePolicy button{margin:2px 6px 2px 0}
.dwTerminal .dwAuthorSettings .dwSettingFold{margin:12px 0 0;border-top:1px solid var(--edge);padding:10px 0 0;min-width:0;overflow-wrap:anywhere}
.dwTerminal .dwAuthorSettings .dwSettingFold summary{cursor:pointer;font-weight:650}
.dwTerminal .dwAuthorSettings .dwSettingFold summary span{float:right;font-weight:400;color:var(--mute);font-size:12px}
.dwTerminal .dwAuthorSettings .dwGrant{justify-content:space-between;font-size:12px;color:var(--mute);margin-top:10px}
.dwTerminal .dwAuthorSettings .dwGrant strong{color:var(--ink)}
.dwTerminal .dwAuthorSettings .dwGrant b{color:var(--mark)}
.dwTerminal .dwAuthorSettings .dwGrantForm{padding-top:12px}
.dwTerminal .dwAuthorSettings .dwGrantPreview{background:var(--card);padding:8px 12px;margin:12px 0;font-size:13px}
.dwTerminal .dwAuthorSettings .dwVoiceField{align-items:flex-start;flex-direction:column;gap:4px}
.dwTerminal .dwAuthorSettings textarea{width:100%;box-sizing:border-box;resize:vertical;font:13px/1.55 system-ui;min-height:62px}
.dwTerminal .dwAuthorSettings .dwGrantTime{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:8px}
.dwTerminal .dwAuthorSettings .dwGrantTime label{margin:0!important;gap:6px;font-size:12px}
.dwTerminal .dwAuthorSettings .dwGrantTime input{width:5.4em;min-width:0}
.dwTerminal .dwAuthorSettings .dwGrantTime button{margin-left:auto}
@media(max-width:410px){.dwTerminal .dwAuthorSettings .dwOption{padding:10px}.dwTerminal .dwAuthorSettings label{gap:6px}.dwTerminal .dwAuthorSettings footer{gap:4px}.dwTerminal .dwAuthorSettings footer button{padding:6px 8px}}
.dwTerminal .dwDraftPreview{border:1px solid var(--edge);border-left:3px solid var(--flare);background:var(--card);padding:10px 12px;margin:12px 0 18px;min-width:0;container-type:inline-size;overflow-wrap:anywhere}
.dwTerminal .dwDraftPreview button,.dwTerminal .dwDraftPreview select{min-height:32px;padding:5px 8px;font-size:13px;line-height:1.45;min-width:0}
.dwTerminal .dwDraftPreview select{width:100%;text-overflow:ellipsis;background:var(--card)}
.dwPreviewBar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;font-size:13px}
.dwPreviewBar strong{color:var(--accent);font-size:14px}
.dwPreviewTabs{display:grid;grid-template-columns:1fr 1.45fr 1fr 1fr;gap:4px;margin:10px 0}
.dwTerminal .dwPreviewTabs button{border-color:transparent;background:var(--wash);padding:6px 2px}
.dwTerminal .dwPreviewTabs button[aria-pressed=true]{background:var(--tint);border-color:var(--accent);color:var(--accent);font-weight:650}
.dwPreviewTabs b{margin-left:5px;font:12px var(--mono)}
.dwPreviewNav{display:grid;grid-template-columns:32px minmax(0,1fr) 32px;gap:4px;margin:8px 0}
.dwTerminal .dwPreviewNav button{font:19px/1 var(--mono)}
.dwPreviewView>div{display:flex;gap:6px;flex-wrap:wrap}
.dwPreviewReader{max-height:min(52vh,34em);overflow:auto;overscroll-behavior:contain;scrollbar-gutter:stable;padding:12px 8px;margin:8px 0;border-block:1px solid var(--edge)}
.dwPreviewReader>small{display:block;margin-bottom:10px;color:var(--accent);font:12px/1.7 system-ui}
.dwPreviewReader>div{white-space:pre-wrap;font-size:15px;line-height:1.9}
.dwPreviewReader[data-section=manuscript]>div{font:17px/2 Georgia,SimSun,serif}
.dwResearch{font-size:13px;margin:8px 0;color:var(--mute);line-height:1.7}
.dwResearch summary{cursor:pointer;color:var(--accent)}
.dwResearch div{color:var(--ink)}
.dwResearch p{margin:6px 0}
.dwTerminal .dwReferencePolicy{background:var(--card);border-left:2px solid var(--accent);padding:10px 12px;margin:12px 0;font-size:13px}
.dwTerminal .dwReferencePolicy p{margin:6px 0}
.dwTerminal .dwReferencePolicy small{display:block;padding-top:6px}
.dwTerminal .dwAuthorSettings .dwKnowledge input[type=search]{width:100%;margin-bottom:8px}
.dwTerminal .dwAuthorSettings .dwKnowledge label{display:flex;align-items:flex-start;gap:8px;border-top:1px solid var(--edge);padding:8px 0;cursor:pointer;font-size:13px}
.dwTerminal .dwAuthorSettings .dwKnowledge label>span{flex:1;min-width:0}
.dwTerminal .dwAuthorSettings .dwKnowledge label span span{display:block;color:var(--mute);line-height:1.6}
.dwPreviewEmpty{padding:12px 0;color:var(--mute)}
.dwPreviewFoot{margin-top:8px;color:var(--mute)}
.dwPreviewFoot small{font-size:12px;opacity:1}
@container(max-width:310px){.dwPreviewTabs{grid-template-columns:1fr 1fr}}
`
