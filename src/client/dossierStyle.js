export const dossierStyle = `
.dwTerminal .dwStateTime{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:10px 0;font-size:13px}
.dwTerminal .dwStateTime select{max-width:100%;padding:4px 8px}
.dwTerminal .dwFile .dwStateSource{display:block;font:12px/1.5 var(--mono);color:var(--accent);overflow-wrap:anywhere}
.dwTerminal :is(.dwFile,.dwFileTile,.dwProfileEdit,.dwMediaView,.dwFileLinks) {box-sizing:border-box;min-width:0}
.dwTerminal .dwCatalogHead,.dwTerminal .dwFileFilters,.dwTerminal .dwFileTag,.dwTerminal .dwFileFoot,
.dwTerminal .dwFileActions,.dwTerminal .dwSuggestions{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.dwTerminal .dwCatalogHead{justify-content:space-between;margin:16px 0 10px}
.dwTerminal .dwCatalogHead button,.dwTerminal .dwFileActions button{padding:6px 10px;font-size:13px}
.dwTerminal .dwCatalogHead+.dwSearch{margin:8px 0}
.dwTerminal .dwSearch select{max-width:43%}
.dwTerminal .dwFileFilters{margin:8px 0 12px}
.dwTerminal .dwFileFilters button{padding:3px 10px;background:var(--card);font-size:12px;border:1px solid var(--edge)}
.dwTerminal .dwFileFilters button[aria-pressed=true]{background:var(--tint);border-color:var(--accent);color:var(--accent)}
.dwTerminal .dwFileFilters .dwIncomplete{border-style:dashed;color:var(--gold)}
.dwTerminal .dwFileFilters .dwIncomplete[aria-pressed=true]{border-style:solid}
.dwTerminal .dwFileFilters small{margin-left:auto;font:12px var(--mono)}
.dwTerminal .dwFileGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,217px),1fr));gap:14px;margin:12px 0}
.dwTerminal .dwFileGrid .dwFileTile{
  display:flex;align-items:stretch;flex-direction:column;position:relative;text-align:left;isolation:isolate;
  border:1px solid var(--edge);gap:0;padding:0;background:var(--card);border-radius:1px;overflow:hidden
}
.dwTerminal .dwFileGrid .dwFileTile:is(:hover,:focus-visible){border-color:var(--accent);background:var(--card)}
.dwFileTile:after,.dwFile:after{
  content:'';position:absolute;z-index:2;top:0;right:0;width:34px;height:9px;pointer-events:none;
  background:repeating-linear-gradient(-60deg,var(--signal,var(--flare)) 0 3px,transparent 3px 5px)
}
.dwSpecimen{
  --signal:var(--flare);--slab:#d9ded7;color:#233339;position:relative;display:grid;place-items:center;
  min-height:0;overflow:hidden;isolation:isolate;background-color:var(--slab);
  background-image:linear-gradient(#6576711c 1px,transparent 1px),linear-gradient(90deg,#6576711c 1px,transparent 1px),
    linear-gradient(129deg,#fff7,transparent 60%,#84969150);background-size:18px 18px,18px 18px,100% 100%
}
.dwTerminal[data-mode=night] .dwSpecimen{
  --slab:#102025;color:#b4cdd2;background-image:linear-gradient(#87a2a115 1px,transparent 1px),
    linear-gradient(90deg,#87a2a115 1px,transparent 1px),linear-gradient(132deg,#45657563,transparent 55%,#132831)
}
.dwSpecimen[data-kind=faction]{--signal:var(--org)}
.dwSpecimen[data-kind=location]{--signal:var(--mark)}
.dwSpecimen[data-kind=object]{--signal:var(--gold)}
.dwSpecimen[data-kind=thread]{--signal:var(--blue)}
.dwSpecimen[data-kind=lore]{--signal:var(--rose)}
.dwSpecimen svg{display:block;width:100%;height:100%;max-width:100%;position:absolute;inset:0}
.dwSpecimen img{width:100%;height:100%;object-fit:contain;position:absolute;inset:0}
.dwSpecimen .dwSpecCode,.dwSpecimen .dwSpecHint{position:absolute;font:600 10px/1.4 var(--mono);letter-spacing:.06em;
  padding:2px 6px;color:var(--ink);background:var(--card);z-index:1;bottom:9px}
.dwSpecimen .dwSpecCode{left:0;border-left:4px solid var(--signal)}
.dwSpecimen .dwSpecHint{right:0;opacity:.8}
.dwTerminal .dwSpecimen .dwZoom{position:absolute;bottom:9px;right:9px;font-size:12px;padding:4px 9px;background:var(--card);color:var(--ink);border-color:var(--rule)}
.dwTerminal .dwArtView{color:var(--ink);background:var(--card);border:1px solid var(--rule);border-top:3px solid var(--signal);margin:auto;max-width:96vw;max-height:95dvh;padding:12px;box-sizing:border-box}
.dwArtView::backdrop{background:#09131bd0;backdrop-filter:blur(4px)}
.dwArtView .dwFlex{margin-bottom:10px;flex-wrap:wrap;gap:8px}
.dwArtView strong{max-width:100%;overflow-wrap:anywhere}
.dwSpecimen .dwArtView img{display:block;position:static;width:min(87vw,1380px);height:76dvh;object-fit:contain;background:var(--ground)}
.dwFileTile .dwSpecimen{aspect-ratio:1.55;min-height:99px;border-bottom:2px solid var(--signal)}
.dwFileTile .dwSpecimen img{object-fit:cover}
.dwFileTile .dwFileData{display:flex;flex-direction:column;flex:1;gap:8px;padding:13px 14px;min-width:0}
.dwTerminal .dwFileTile .dwFileName{display:flex;gap:8px;align-items:center}
.dwTerminal .dwFileTile .dwFileName em{flex:none;border-radius:0;font-size:11px;padding:2px 5px;font-weight:650}
.dwFileName strong{color:var(--ink);font:720 19px/1.3 system-ui,sans-serif}
.dwFileName strong,.dwFileTile .dwFileBase{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}
.dwFileTile .dwFileBase{color:var(--mute);font-size:13px;line-height:1.55}
.dwTerminal .dwFileFoot{margin-top:auto;color:var(--mute);font:11px/1.3 var(--mono);padding-top:9px;border-top:1px solid var(--edge);flex-wrap:nowrap}
.dwFileFoot span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;text-transform:none}
.dwFileFoot span:last-child{color:var(--accent);font:16px/1 system-ui}
.dwTerminal .dwFile{position:relative;background:var(--card);border:1px solid var(--edge);border-top:2px solid var(--ink);margin:16px 0}
.dwFile .dwFileHero{display:grid;grid-template-columns:minmax(230px,40%) minmax(0,1fr);align-items:stretch}
.dwFileHero .dwSpecimen{min-height:285px;border-right:3px solid var(--signal)}
.dwFileHero .dwSpecimen svg{object-fit:contain;max-height:100%}
.dwFileHero .dwFileInfo{padding:clamp(14px,2.3cqw,28px);min-width:0}
.dwTerminal .dwFileTag{justify-content:space-between;color:var(--mute);font:12px/1.5 var(--mono)}
.dwFileTag strong{font:650 13px/1.5 system-ui;color:var(--accent);letter-spacing:.08em}
.dwTerminal .dwFile .dwFileInfo h2{font:800 clamp(26px,4cqw,44px)/1.2 system-ui,sans-serif;margin:10px 0 4px;letter-spacing:.04em}
.dwFileId{font:12px/1.6 var(--mono);color:var(--mute);margin-bottom:4px}
.dwFile dl{display:grid;gap:1px;padding:0;background:var(--edge)}
.dwFile .dwCoreFields{grid-template-columns:repeat(2,minmax(0,1fr));margin:15px 0;border-block:1px solid var(--edge)}
.dwFile dl div{display:block;min-width:0;background:var(--card);padding:10px 12px}
.dwFile .dwCoreFields div:first-child{padding-left:0}
.dwFile .dwCoreFields div:last-child{padding-right:0}
.dwFile dt,.dwFile dd{margin:0}
.dwFile dt{font-size:12px;color:var(--mute);margin-bottom:3px}
.dwFile dd{font-size:15px;white-space:pre-wrap;line-height:1.55;color:var(--ink)}
.dwFile .dwCoreFields dd{font-weight:650;font-size:17px}
.dwFile .dwCoreFields dd[data-pending=true]{font-weight:400;color:var(--mute)}
.dwFile .dwFileExtra{grid-template-columns:repeat(auto-fit,minmax(min(195px,100%),1fr));margin:0;border-top:1px solid var(--edge)}
.dwFile .dwFileExtra div{padding:13px 18px}
.dwFile .dwFileInfo p{white-space:pre-wrap;line-height:1.8;margin:10px 0}
.dwFile .dwFileActions{margin-top:16px}
.dwFileLinks{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:14px;align-items:start;margin-bottom:14px}
.dwContactList,.dwMediaShelf,.dwTerminal .dwMediaView{background:var(--card);border:1px solid var(--edge);padding:14px}
.dwTerminal .dwContactList h3{margin:0 0 10px}
.dwContact{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 12px;align-items:center;border-top:1px solid var(--edge)}
.dwe.dwTerminal .dwContactList .dwContact button{display:block;min-width:0;border:none;border-radius:0;padding:7px 0;background:transparent;text-align:left;overflow-wrap:anywhere;white-space:normal}
.dwe.dwTerminal .dwContactList .dwContact button:hover{text-decoration:underline;color:var(--accent)}
.dwTerminal .dwContact small{display:block;font:11px var(--mono);color:var(--mute)}
.dwe.dwTerminal .dwContactList .dwContact button+button{color:var(--accent);font-size:13px;text-align:right;justify-self:end}
.dwTerminal .dwContactList{min-width:0;box-sizing:border-box}
.dwTerminal .dwContactSearch,.dwTerminal .dwContactFoot{display:flex;align-items:center;gap:6px;margin-block:8px}
.dwTerminal .dwContactSearch input{flex:1;min-width:0;font-size:13px;padding:6px 9px;margin:0}
.dwTerminal .dwContactSearch small{color:var(--mute);white-space:nowrap}
.dwTerminal .dwContactFoot{flex-wrap:wrap}
.dwTerminal .dwContactFoot button{font-size:12px;padding:4px 8px}
.dwTerminal .dwContactFoot button:last-child{margin-left:auto}
.dwContactTraits{grid-column:1/-1;display:flex;gap:3px 15px;flex-wrap:wrap;margin:0 0 10px;color:var(--ink);font-size:13px}
.dwContactTraits span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}
.dwNetDesk[aria-label="实体档案"] .dwContactList{margin-bottom:14px}
.dwMediaShelf .dwFlex,.dwMediaView .dwFlex{flex-wrap:wrap}
.dwTerminal .dwMediaShelf button{font-size:13px}
.dwMediaShelf .dwMediaSlots{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:12px 0 4px}
.dwMediaShelf .dwMediaSlots button{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:5px;padding:9px 5px}
.dwMediaShelf .dwMediaSlots button:disabled{opacity:1;color:var(--mute);border-style:dashed}
.dwMediaShelf .dwMediaSlots strong{font:600 13px var(--mono)}
.dwMediaShelf select,.dwMediaShelf input{width:100%;min-width:0}
.dwMediaShelf select{margin-top:8px}
.dwTerminal .dwMediaView{display:grid;gap:10px;margin:10px 0}
.dwTerminal .dwMediaShelf .dwMediaView{border:0;padding:0}
.dwMediaView :is(img,video,audio){width:100%;max-height:380px;object-fit:contain;background:var(--ground)}
.dwMediaForm,.dwProfileEdit label{display:grid;gap:6px;align-items:start;min-width:0}
.dwMediaForm{padding-top:12px;margin-top:12px;border-top:1px solid var(--edge)}
.dwTerminal .dwProfileEdit{width:min(660px,94vw);max-height:90dvh;overflow:auto;margin:auto;
  padding:0;background:var(--ground);color:var(--ink);border:1px solid var(--rule);overscroll-behavior:contain;container-type:inline-size}
.dwProfileEdit::backdrop{background:#08101590;backdrop-filter:blur(4px)}
.dwProfileEdit form{border-top:3px solid var(--flare);padding:0 20px 14px}
.dwTerminal .dwProfileEdit h2{font:720 20px/1.4 system-ui;margin:14px 0}
.dwProfileEdit .dwProfileInputs,.dwProfileEdit .dwExtraField{display:grid;gap:10px;margin:12px 0;grid-template-columns:repeat(2,minmax(0,1fr))}
.dwProfileEdit .dwExtraField{grid-template-columns:minmax(0,.8fr) 80px minmax(0,1.4fr) 38px;gap:6px}
.dwTerminal .dwProfileEdit :is(input,textarea,select){width:100%;margin:0;min-width:0;font:14px/1.5 system-ui}
.dwTerminal .dwProfileEdit textarea{resize:vertical}
.dwTerminal .dwProfileEdit .dwProfileCommit{border-top:1px solid var(--edge);margin-top:14px;padding:12px 0;flex-wrap:wrap;position:sticky;bottom:0;background:var(--card);z-index:1}
.dwProfileEdit .dwSuggestions+.dwSuggestions{margin-top:8px}
.dwProfileEdit :is(input,textarea,select,button){scroll-margin-bottom:72px}
.dwTerminal .dwProfileCommit [role=alert],.dwMediaForm [role=alert]{color:var(--danger)}
.dwProfileEdit .dwSuggestions button{font-size:12px;padding:4px 8px}
.dwTerminal .dwDeltaPreview,.dwTerminal .dwFile{container-type:inline-size}
.dwBody:not([data-surface=full]) .dwDeltaPreview .dwFileHero{grid-template-columns:minmax(0,1fr)}
.dwBody:not([data-surface=full]) .dwDeltaPreview .dwSpecimen{min-height:clamp(165px,43cqw,260px);border-right:0;border-bottom:2px solid var(--signal)}
@container(max-width:560px){
  .dwFile .dwFileHero{grid-template-columns:1fr}
  .dwFileHero .dwSpecimen{min-height:clamp(168px,53cqw,280px);border-right:none;border-bottom:3px solid var(--signal)}
  .dwFileHero .dwSpecimen svg{height:auto;max-height:100%;margin:auto}
  .dwTerminal .dwFileGrid{grid-template-columns:repeat(auto-fill,minmax(min(100%,170px),1fr));gap:10px}
}
@container(max-width:420px){
  .dwProfileEdit form{padding-inline:12px}
  .dwProfileEdit .dwProfileInputs{grid-template-columns:1fr}
  .dwProfileEdit .dwExtraField{grid-template-columns:minmax(0,1fr) 85px 38px}
  .dwProfileEdit .dwExtraField :nth-child(3){grid-row:2;grid-column:1/4}
  .dwTerminal .dwCatalogHead button{padding:5px 7px;font-size:12px}
}
@container(max-width:354px){
  .dwFile .dwCoreFields{grid-template-columns:1fr}
  .dwFile .dwCoreFields div:last-child{padding-left:0}
  .dwTerminal .dwFileGrid .dwFileTile{display:grid;grid-template-columns:32% minmax(0,1fr)}
  .dwFileTile .dwSpecimen{aspect-ratio:auto}
  .dwFileTile .dwFileData{padding:10px}
  .dwFileName strong{font-size:16px}
  .dwSpecimen .dwSpecCode{font-size:9px;bottom:3px}
}
`
