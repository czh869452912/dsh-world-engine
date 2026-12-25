export const productionStyle = `
.dwProdChanges{min-width:0;overflow-wrap:anywhere;margin:8px 0;font-size:13px;line-height:1.65}
.dwProduction>.dwProdChanges{margin:10px 14px}
.dwProdChanges>strong{color:var(--mark)}
.dwProdChanges>div,.dwProdChanges>details>div{padding:5px 0;border-bottom:1px solid var(--edge)}
.dwProdChanges summary{cursor:pointer}
.dwTerminal .dwQuoteLocation summary{color:var(--accent);font-weight:550}
.dwTerminal .dwQuoteLocation .dwPair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:8px;margin:6px 0}
.dwTerminal .dwQuoteLocation .dwPair>span{padding:8px 10px;border-left:2px solid var(--edge);white-space:pre-wrap}
.dwTerminal .dwQuoteLocation .dwPair>span>span{display:block;overflow-wrap:anywhere}
.dwTerminal .dwQuoteLocation .dwPair>span>span+span{margin-top:8px}
.dwTerminal .dwQuoteLocation mark{color:var(--ink);background:color-mix(in srgb,var(--gold) 32%,transparent)}
.dwTerminal .dwRetained button{overflow-wrap:anywhere}
.dwProduction .dwQuotes form,.dwProduction .dwQuotes label{display:grid;gap:5px;min-width:0}
.dwProduction .dwQuotes :is(textarea,select){width:100%;min-width:0;box-sizing:border-box}
.dwProduction .dwQuotes blockquote{padding:6px 10px;margin:0;background:var(--ground);max-height:12em;white-space:pre-wrap;overflow:auto}
.dwProduction .dwQuotes form>button{justify-self:start}
.dwTerminal .dwReviewList{margin:10px 0;padding:10px 12px;line-height:1.6;border:1px solid var(--edge);overflow-wrap:anywhere}
.dwReviewList summary{cursor:pointer;color:var(--ink)}
.dwReviewList>div{margin-top:12px}
.dwReviewList>div>button{display:block;text-align:left;margin:5px 0;width:100%;white-space:normal}
.dwProduction .dwBinding{margin:8px 0;padding:8px 0;border-top:1px solid var(--edge)}
.dwProduction .dwBinding>p{font-size:14px}
.dwProduction .dwBinding input{max-width:100%;box-sizing:border-box}
.dwTerminal .dwProduction{container-type:inline-size;color:var(--ink);background:var(--card);border:1px solid var(--edge);border-top:3px solid var(--flare);margin:12px 0;min-width:0;overflow-wrap:anywhere;font:14px/1.65 system-ui}
.dwProduction>header,.dwProduction .dwProdLinks{display:flex;align-items:center;gap:6px 10px;flex-wrap:wrap}
.dwProduction>header{padding:10px 14px;background:var(--ground);border-bottom:1px solid var(--edge)}
.dwProduction>header>button{margin-left:auto}
.dwProduction .dwProdSplit{display:grid;grid-template-columns:minmax(0,1fr)}
.dwProduction .dwProdSplit>div{min-width:0;padding:12px 14px 16px}
.dwProduction .dwProdSplit>div+div{border-top:1px solid var(--edge)}
.dwProduction .dwProdSplit h3{font:600 17px/1.5 system-ui;margin:0 0 8px}
.dwProduction .dwProdSplit :is(.dwBeat,.dwUnit){margin:10px 0 6px}
.dwProduction .dwProdSplit b{display:inline-block;font-size:12px;letter-spacing:.04em;color:var(--mark);margin-right:.8em}
.dwProduction .dwProdSplit p{white-space:pre-wrap;margin:8px 0;font:inherit}
.dwTaskReport .dwFilmCheck{overflow-wrap:anywhere;margin:0 0 8px;line-height:1.6}
.dwTaskReport .dwSuggestedQuotes label{display:flex;gap:8px;align-items:baseline;margin-block:10px;overflow-wrap:anywhere}
.dwTaskReport .dwSuggestedQuotes label input[type=checkbox]{width:auto;flex:none}
.dwTaskReport .dwSuggestedQuotes label small{display:block}
.dwFilmCheck>div:first-child{display:flex;align-items:baseline;gap:2px 12px;flex-wrap:wrap}
.dwFilmCheck>div+div{font-size:13px;padding-left:10px;border-left:2px solid var(--gold);margin-top:4px}
.dwProduction .dwProof{border-left:2px solid var(--mark);padding:8px 10px;background:var(--wash);margin:8px 0;font-size:13px}
.dwProduction .dwProof>div+div{margin-top:6px}
.dwProduction .dwWorkText{font:16px/1.95 Georgia,SimSun,serif;white-space:pre-wrap;padding:12px;background:var(--ground);margin-bottom:10px}
.dwProduction .dwWorkText>div+div{margin-top:.6em}
.dwTerminal .dwProduction :is(select,input,textarea){display:block;width:100%;min-width:0;max-width:100%;box-sizing:border-box;padding:7px 9px;margin:4px 0 8px;font:14px/1.6 system-ui}
.dwTerminal .dwProduction :is(select,button){max-width:100%;white-space:normal;min-height:32px}
.dwTerminal .dwProduction textarea{min-height:58px;resize:vertical}
.dwTerminal .dwProduction button{font-size:13px;padding:5px 9px}
.dwProduction .dwProdSplit form{padding:10px 0 0}
.dwProduction .dwProdSplit small,.dwProduction .dwProdSplit label{display:block;color:var(--mute);font-size:13px}
.dwTerminal .dwProduction label.dwProdCheck{margin:8px 0;color:var(--ink);cursor:pointer}
.dwTerminal .dwProduction .dwProdCheck input[type=checkbox]{display:inline-block;width:auto;vertical-align:middle;margin:0 6px 0 0;accent-color:var(--mark)}
.dwProduction .dwProdSplit details{border-top:1px solid var(--edge);padding:8px 0}
.dwProduction .dwProdSplit summary{cursor:pointer;color:var(--mark);font-size:14px}
.dwProduction .dwProdSplit form>button{margin-top:8px;border-color:var(--mark)}
.dwProduction [role=alert]{margin:10px 14px;color:var(--flare)}
.dwTerminal section.dwProduction{padding:0}
.dwTerminal .dwProduction>header>select{flex:1 1 10em;width:auto;margin:0;font-weight:600;color:var(--ink);background-color:var(--card)}
.dwTerminal .dwProduction .dwSceneNav :is(select,input){width:auto;flex:1 1 9em;margin:0;min-width:0;max-width:100%}
.dwProduction .dwSceneNav>small{flex:1 0 auto;max-width:100%;font-size:12px}
.dwProduction .dwSceneTitle{display:flex;align-items:baseline;gap:3px 12px;flex-wrap:wrap;margin:9px 0}
.dwProduction .dwSceneTitle h3{margin:0}
.dwProduction .dwChangedWork+.dwChangedWork{margin-top:14px;border-top:1px solid var(--edge);padding-top:14px}
.dwProduction .dwProdAside>.dwProdLinks{margin-top:12px}
.dwProduction .dwProdAside>.dwUnit{margin:0}
.dwProduction .dwProdAside>details:first-child{border-top:0;padding-top:0}
.dwProduction .dwMissing{margin:8px 0;padding:8px 12px;background:var(--tint);border-left:2px solid var(--flare);font-size:13px}
.dwProduction .dwPerformance{padding:16px clamp(12px,3cqw,30px);background:var(--plot);border-top:1px solid var(--rule)}
.dwProduction .dwPerformance>[data-row]{position:relative;padding-inline-start:24px}
.dwProduction .dwPerformance>[data-row]::before{position:absolute;left:0;top:.44em;content:attr(data-row);font:11px/1.8 var(--mono);color:var(--mute)}
.dwProduction .dwShotChange{border-left:3px solid var(--flare);background:var(--tint);padding:10px 14px;margin:8px 0 14px}
.dwProduction .dwShotChange>div{margin-top:6px;color:var(--mute);font-size:14px}
.dwProduction .dwTakeCompare{display:flex;gap:4px 18px;flex-wrap:wrap;line-height:1.7}
.dwProduction .dwTakeCompare>span:last-child{color:var(--ink)}
.dwProduction .dwSceneSlug{padding-bottom:12px;border-bottom:1px solid var(--edge);font:600 16px/1.6 system-ui}
.dwProduction .dwSceneSlug small{margin-top:5px;font-weight:400}
.dwProduction .dwPerformance>.dwLine[data-row]{padding:2px 10% 2px max(26px,10%);line-height:1.75}
.dwProduction .dwLine strong{display:block;font:600 14px/1.65 system-ui;color:var(--mark)}
.dwProduction .dwStage{font:14px/1.7 system-ui;color:var(--mute)}
.dwProduction .dwStage b{font-family:system-ui}
.dwProduction .dwBoardTime{justify-content:space-between;margin:4px 0;font:14px/1.5 var(--mono)}
.dwProduction .dwShotBand{height:6px;display:flex;gap:2px;overflow:hidden;margin:6px 0}
.dwProduction .dwShotBand span{flex-basis:0;background:var(--mark)}
.dwProduction .dwShotBand span:nth-child(even){background:var(--rule)}
.dwProduction .dwShotBand span[data-focus=true]{background:var(--flare)}
.dwProduction .dwShot{padding:12px 2px 14px;white-space:pre-wrap}
.dwProduction .dwShot+.dwShot{border-top:1px dashed var(--edge)}
.dwProduction .dwShot[data-focus=true]{padding-inline:10px;border-left:2px solid var(--flare);background:var(--tint)}
.dwProduction .dwShot>.dwProdLinks{font:600 13px/1.5 system-ui;gap:4px 10px}
.dwProduction .dwShot>.dwProdLinks strong{color:var(--mark);font:600 15px/1.5 var(--mono)}
.dwProduction .dwShot>.dwProdLinks small{font:400 12px/1.6 var(--mono)}
.dwProduction .dwShotAction{font:17px/1.85 Georgia,SimSun,serif;margin:8px 0}
.dwProduction .dwShot dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:5px 14px;font-size:13px;margin:8px 0 0}
.dwProduction .dwShot dt{color:var(--mute);letter-spacing:.05em}
.dwProduction .dwShot dd{margin:0}
.dwProduction .dwPoses{display:flex;gap:4px 12px;flex-wrap:wrap}
.dwProduction .dwPoses span{padding-right:8px;border-right:1px solid var(--edge)}
.dwProduction .dwPoses span:last-child{border:none}
.dwProduction .dwPoses b{font:600 12px/1.6 var(--mono);margin-right:5px}
.dwProduction .dwOrder{padding-left:1.5em}
.dwProduction .dwOrder li{margin:8px 0}
.dwProduction .dwOrder li>.dwProdLinks{display:inline-flex;margin-left:10px}
.dwProduction .dwActionMap{padding:4px 0 16px}
.dwProduction .dwActionMap>strong{font:600 14px/1.6 system-ui;letter-spacing:.03em}
.dwProduction .dwActionMap ol{list-style:none;margin:10px 0;padding:0}
.dwProduction .dwActionMap li{font:14px/1.6 system-ui;padding:4px 0 9px 12px;border-left:2px solid var(--edge)}
.dwProduction .dwActionMap li+li{margin-top:3px}
.dwProduction .dwActionMap li small{font:600 12px/1.7 var(--mono);color:var(--mark)}
.dwProduction .dwActionMap li[data-focus=true]{border-color:var(--flare);background:var(--tint)}
.dwProduction .dwActionMap>small{font-size:12px}
.dwProduction .dwChangedWork .dwActionMap ol{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(170px,100%),1fr));gap:4px}
/* Screenplay typography is shared by the author reader and the proposal diff. */
.dwProduction .dwHistory{margin:10px 0;padding:0;background:var(--plot);border-top:1px solid var(--rule)}
.dwProduction .dwHistoryHeading{display:flex;gap:3px 14px;justify-content:space-between;flex-wrap:wrap;align-items:baseline;padding:9px 12px;background:var(--wash);border-bottom:1px solid var(--edge)}
.dwProduction .dwHistoryHeading>strong{font:650 14px/1.55 system-ui;letter-spacing:.035em}
.dwProduction .dwHistory .dwHistoryBoundary{display:grid;grid-template-columns:46px minmax(0,1fr);align-items:baseline;font:14px/1.8 system-ui;margin:0;padding:10px 12px;color:var(--mute)}
.dwProduction .dwHistory .dwHistoryBoundary:last-child{border-top:1px solid var(--edge)}
.dwProduction .dwHistory .dwHistoryBoundary b{color:var(--mute);letter-spacing:.12em}
.dwProduction .dwHistoryRow details{border-top:1px dashed var(--edge);padding:0}
.dwProduction .dwHistoryRow summary{display:grid;grid-template-columns:26px minmax(64px,15%) minmax(0,1fr) 10px;gap:10px;align-items:baseline;list-style:none;padding:10px 12px;color:var(--ink)}
.dwProduction .dwHistoryRow summary::-webkit-details-marker{display:none}
.dwProduction .dwHistoryRow summary:after{content:'+';font:14px var(--mono);color:var(--rule)}
.dwProduction .dwHistoryRow details[open]>summary:after{content:'−';color:var(--accent)}
.dwProduction .dwHistoryNo{font:12px var(--mono);color:var(--mute)}
.dwProduction .dwStepRole{display:grid;line-height:1.6;gap:1px}
.dwProduction .dwStepRole>span{font-size:12px;color:var(--mute);letter-spacing:.08em}
.dwProduction .dwStepRole strong{font-size:14px;color:var(--ink)}
.dwProduction .dwStepCopy{font:16px/1.9 system-ui;white-space:pre-wrap}
.dwProduction .dwHistoryRow[data-kind=dialogue]{background:color-mix(in srgb,var(--mark) 5%,transparent);box-shadow:inset 3px 0 var(--mark)}
.dwProduction .dwHistoryRow[data-kind=dialogue] .dwStepRole>*{color:var(--mark)}
.dwProduction .dwHistoryRow[data-kind=dialogue] .dwStepCopy{font:550 17px/1.9 Georgia,SimSun,serif}
.dwProduction .dwHistoryRow:is([data-kind=sound],[data-kind=environment]) .dwStepCopy{font-size:14px;color:var(--mute);letter-spacing:.04em}
.dwProduction .dwHistoryRow .dwProof{padding:10px 14px 12px;margin:0;border-left:3px solid var(--flare);background:var(--card)}
.dwProduction .dwHistoryRow .dwProdLinks{margin-top:8px}
.dwProduction .dwWorkText>[data-linked=true]{border-left:2px solid var(--flare);background:var(--tint);padding-inline:10px}
.dwProduction .dwLens,.dwProduction .dwCoverage{margin-bottom:12px}
.dwProduction .dwLens .dwWorkText{margin:12px 0}
.dwProduction .dwLens .dwLensRow{margin:0;padding:8px 0}
.dwProduction .dwLens .dwLensRow b{display:block;color:var(--mark);font:600 12px/1.75 system-ui}
.dwProduction .dwLens .dwLensRow:has(b){border-bottom:1px dashed var(--edge)}
.dwTerminal .dwProduction .dwLens input{width:6em;display:inline-block}
.dwProduction .dwLens .dwSceneNav{margin-bottom:6px}
.dwTerminal .dwGrant{min-width:0;overflow-wrap:anywhere}
.dwTerminal .dwGrant select{max-width:100%}
.dwTerminal .dwGrant summary{cursor:pointer;color:var(--mark)}
.dwTerminal .dwGrant dl{margin:6px 0}
.dwTerminal .dwGrant dt{font-size:12px;font-weight:600;color:var(--mark)}
.dwTerminal .dwGrant dd{margin:2px 0 6px;padding-left:9px;border-left:1px solid var(--edge);white-space:pre-wrap;font:14px/1.65 system-ui}
.dwTerminal .dwGrant ol{margin:2px 0;padding-inline-start:22px}
.dwTerminal .dwGrant pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:40vh;overflow:auto}
.dwTerminal .dwGrant button{margin-block:8px}
@container (min-width:760px){
 .dwProduction .dwProdSplit:not(.dwNodeReader){grid-template-columns:minmax(0,2.3fr) minmax(240px,1fr)}
 .dwProduction .dwProdSplit>div+div{border:0;border-left:1px solid var(--edge)}
 .dwProduction .dwProdAside{background:var(--wash)}
 .dwProduction .dwShot>.dwProdLinks small{margin-left:auto}
}
@container(max-width:350px){
 .dwTerminal .dwProduction>header{gap:6px;padding:8px}
 .dwTerminal .dwProduction>header>select{flex-basis:8em;padding-inline:5px}
 .dwTerminal .dwProduction .dwProdSplit>div{padding:10px}
 .dwProduction .dwShot dl{column-gap:9px}
}

.dwTerminal .dwProduction>header,.dwTerminal .dwThreads>header{border-bottom:1px solid var(--edge);background:linear-gradient(115deg,var(--ground),var(--card));gap:8px 12px}
.dwTerminal .dwReadCode,.dwTerminal .dwThreads>header strong:before{color:var(--mute);font:700 11px/1.5 var(--mono);letter-spacing:.12em}
.dwTerminal .dwReadCode:before,.dwTerminal .dwThreads>header strong:before{display:inline-block;content:"";width:19px;height:10px;background:repeating-linear-gradient(115deg,var(--flare) 0 3px,transparent 3px 6px);margin-right:9px;vertical-align:middle}
.dwTerminal .dwProduction .dwReaderBody>div{padding:0}
.dwReaderSetup{display:flex;align-items:center;flex-wrap:wrap;gap:4px 15px;padding:6px 14px;border-bottom:1px solid var(--edge)}
.dwReaderSetup .dwLens{padding:0;margin:0;min-width:0;flex:1 1 12em;border:none}
.dwReaderSetup .dwLens .dwSceneNav{margin:0}
.dwReaderSetup .dwLens .dwSceneNav select:only-child{flex:0 1 18em}
.dwReaderSetup .dwLens:has(.dwWorkText){padding-block:8px}
.dwTerminal .dwProduction .dwReaderSetup .dwProdCheck{margin:0;font-size:12px;color:var(--mute)}
.dwProduction .dwReaderBody>div>small,.dwProduction .dwReaderBody .dwCoverage,.dwProduction .dwScriptStart{padding:12px 16px;margin:0}
.dwReadingLayout{display:grid;grid-template-columns:minmax(0,1fr);align-items:start;min-width:0}
.dwReadingLayout>*{min-width:0}
.dwReadingStream>[data-group],.dwReadingStream [data-read-id]{display:flow-root;min-width:0}
.dwScriptRail{box-sizing:border-box;display:flex;align-items:center;flex-wrap:wrap;background:var(--plot);gap:6px;padding:10px;border-bottom:1px solid var(--edge)}
.dwIndexLabel{font-size:13px;font-weight:650;letter-spacing:.06em;display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.dwIndexLabel span{font:12px var(--mono);color:var(--mute)}
.dwTerminal .dwProduction .dwScriptRail :is(input,select){border:1px solid var(--edge);margin:0;font-size:13px;padding:6px 8px;min-height:34px;line-height:1.45;text-overflow:ellipsis;white-space:nowrap}
.dwTerminal .dwProduction .dwScriptRail>:is(input,select),.dwScriptRail .dwJump{flex:1 1 10em;min-width:0}
.dwSceneList{display:none}
.dwReadingLayout>p{padding:12px 18px}
.dwProduction .dwReadingLayout .dwBeat{margin:0;padding:22px clamp(12px,3.5cqw,42px) 15px;position:relative;border-bottom:1px solid var(--edge)}
.dwProduction .dwReadingLayout .dwBeat:before{content:'';position:absolute;inset:0 0 auto;height:5px;background:repeating-linear-gradient(90deg,var(--edge) 0 1px,transparent 1px 12px)}
.dwProduction .dwReadingLayout .dwBeat[data-current=true]:after{content:'';position:absolute;inset:0 auto auto 0;width:3px;height:66px;background:var(--flare)}
.dwProduction .dwBeatTitle{display:flex;align-items:baseline;gap:12px;min-width:0}
.dwProduction .dwDraftHeading{flex:1;min-width:0;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:start;column-gap:8px}
.dwProduction .dwDraftHeading h3{grid-column:1/-1;overflow-wrap:anywhere}
.dwProduction .dwDraftMark{justify-self:end;background:var(--tint);border:1px solid color-mix(in srgb,var(--accent) 28%,transparent);color:var(--accent);border-radius:5px;padding:1px 8px;white-space:nowrap;font:600 12px/1.55 system-ui;letter-spacing:.03em}
.dwProduction .dwReadingStream details.dwOriginalScene{margin:2px 0;padding:0;border:0}
.dwProduction .dwOriginalScene>summary{font:600 13px/1.65 system-ui;color:var(--accent);padding:4px 0}
.dwProduction .dwPriorBeat{border-left:2px solid var(--rule);padding:12px clamp(10px,2cqw,20px);background:var(--wash);margin:6px 0 12px}
.dwProduction .dwDraftLocator{display:flex;align-items:center;flex-wrap:wrap;gap:4px 8px;color:var(--mute);font:12px/1.5 system-ui}
.dwTerminal .dwProduction .dwDraftLocator button{color:var(--accent);background:transparent;font:600 12px/1.5 system-ui;border:none;padding:5px 0}
.dwTerminal .dwProduction .dwDraftLocator button:hover{text-decoration:underline}
.dwProduction .dwSceneList button strong{font:600 11px/1.5 system-ui;color:var(--accent);margin-right:6px}
.dwProduction .dwSceneNumber{align-self:flex-start;min-width:2ch;color:var(--rule);font:400 clamp(24px,3.3cqw,36px)/1.24 var(--mono);letter-spacing:-.04em}
.dwProduction .dwBeat[data-current=true] .dwSceneNumber{color:var(--accent)}
.dwProduction .dwProdSplit .dwBeatTitle h3{font:680 clamp(17px,2cqw,21px)/1.52 system-ui;letter-spacing:.025em;margin:2px 0}
.dwTerminal .dwSceneMeta{display:flex;align-items:baseline;gap:4px 10px;flex-wrap:wrap;color:var(--mute);font:12px/1.6 var(--mono)}
.dwTerminal .dwSceneMeta span:first-child{color:var(--mark);font-weight:700}
.dwTerminal .dwSceneMeta span+span{border-left:1px solid var(--edge);padding-left:10px}
.dwTerminal .dwSceneMeta em{color:var(--accent);font:600 12px system-ui}
.dwProduction .dwLegacyPlace{margin-top:8px;font-size:13px;letter-spacing:.025em;color:var(--mark)}
.dwProduction .dwReadingStream .dwWorkText{background:transparent;font:16px/2 Georgia,SimSun,serif;padding:8px 0 0;margin:0 0 9px}
.dwProduction .dwReadingStream details.dwSceneRecord{padding:0;border:0}
.dwProduction .dwSceneRecord>summary{padding:5px 0;font-size:13px;color:var(--mark)}
.dwProduction .dwProdSplit .dwSceneRecord>summary small{display:inline;font-size:12px;margin-left:10px}
.dwProduction .dwSceneRecord[open] .dwRecordBody{margin-top:4px;padding:10px 14px;background:var(--plot);border-left:2px solid var(--flare)}
.dwProduction .dwSceneActions{border-bottom:1px solid var(--edge);padding-bottom:8px;margin-bottom:8px}
.dwTerminal .dwSceneActions button:first-child{border-color:var(--mark);color:var(--mark)}
.dwTerminal .dwProduction .dwRecordBody .dwProdLinks{gap:5px}
.dwTerminal .dwProduction .dwRecordBody button{font-size:12px;padding:4px 8px;white-space:normal;overflow-wrap:anywhere}
@container (min-width:740px){
 .dwProduction .dwReadingLayout{grid-template-columns:clamp(202px,26%,282px) minmax(0,1fr)}
 .dwProduction .dwScriptRail{position:sticky;top:var(--reading-top,96px);align-self:start;display:grid;grid-template-columns:minmax(0,1fr);padding:14px;gap:10px;max-height:calc(100vh - var(--reading-top,96px) - 26px);overflow:auto;scrollbar-width:thin;border:1px solid var(--edge);border-top:2px solid var(--ink);border-left:none}
 .dwProduction .dwJump[data-short=true]>select{display:none}
 .dwProduction .dwJump[data-short=true] .dwSceneList{margin-top:0}
 .dwProduction .dwSceneList{display:grid;margin-top:10px;grid-template-columns:minmax(0,1fr)}
 .dwTerminal .dwProduction .dwSceneList button{display:grid;grid-template-columns:2.3ch minmax(0,1fr) auto;gap:9px;align-items:center;font:13px/1.65 system-ui;text-align:left;padding:9px 5px;background:transparent;color:var(--ink);border:0;border-radius:0;border-bottom:1px solid var(--edge)}
 .dwTerminal .dwProduction .dwSceneList button[aria-current]{background:var(--tint);box-shadow:inset 2px 0 var(--flare);font-weight:650}
 .dwProduction .dwSceneList button span:nth-child(2){display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
 .dwProduction .dwSceneList button span:is(:first-child,:last-child){color:var(--mute);font:12px var(--mono)}
}
@container(max-width:520px){
 .dwTerminal .dwProduction>header .dwReadCode{display:none}
 .dwProduction .dwHistoryRow summary{grid-template-columns:22px minmax(0,1fr) 10px;gap:3px 7px;padding:9px 10px}
 .dwProduction .dwHistoryRow .dwStepRole{display:flex;align-items:baseline;gap:10px}
 .dwProduction .dwHistoryRow summary:after{grid-row:1;grid-column:3}
 .dwProduction .dwHistoryRow .dwStepCopy{grid-column:2/4;font-size:15px;line-height:1.8}
 .dwProduction .dwHistory .dwHistoryBoundary{display:block;font-size:13px}
 .dwTerminal .dwProduction .dwReaderSetup{padding:7px 10px;gap:6px}
 .dwTerminal .dwProduction .dwScriptRail>input{flex-basis:50%}
 .dwTerminal .dwProduction .dwScriptRail>select{flex-basis:44%}
 .dwTerminal .dwProduction .dwIndexLabel{display:none}
 .dwTerminal .dwProduction .dwScriptRail .dwJump{flex-basis:100%}
 .dwProduction .dwReadingLayout .dwBeat{padding:14px 12px 11px}
 .dwProduction .dwReadingLayout .dwBeatTitle{gap:8px}
 .dwProduction .dwSceneRecord[open] .dwRecordBody{padding:8px}
}

@container(max-width:385px){
 .dwProduction .dwDraftHeading .dwSceneMeta{display:contents}
 .dwProduction .dwDraftHeading .dwSceneMeta span+span{grid-column:1/-1;padding-left:0;border:0}
 .dwProduction .dwDraftHeading .dwDraftMark{grid-column:2;grid-row:1}
}
.dwProduction .dwReadingLayout .dwBeat[data-continuation=true]{padding-block:10px}
.dwProduction .dwReadingLayout .dwBeat[data-continuation=true]:before,.dwProduction .dwBeat[data-continuation=true] :is(.dwSceneMeta,.dwLegacyPlace){display:none}
.dwProduction .dwReadingLayout .dwBeat[data-continuation=true] .dwSceneNumber{font-size:14px;padding-top:4px}
.dwProduction .dwReadingLayout .dwBeat[data-continuation=true] h3{font-size:15px;font-weight:600;margin:0}
.dwProduction .dwReadingLayout .dwBeat[data-continuation=true] .dwWorkText{padding-top:4px;margin-bottom:2px}

.dwTerminal .dwPreflight{display:grid;gap:6px;padding:12px;border-left:2px solid var(--flare);background:var(--wash);overflow-wrap:anywhere}
.dwTerminal .dwPreflight p{font-size:13px;margin:0}
.dwTerminal .dwPreflight label{font-size:13px;display:grid;gap:6px}
.dwTerminal .dwPreflight textarea{width:100%;min-height:4em;margin:0;background:var(--card)}
.dwTerminal .dwReviewRecord summary{color:var(--accent)}

.dwe.dwTerminal button.dwSceneManuscript,.dwe.dwTerminal button.dwAuthorShortcut{font:600 12px/1.6 system-ui;color:var(--accent);background:transparent;border:0;border-radius:0;min-height:24px;padding:0 2px}
.dwe.dwTerminal button.dwSceneManuscript:hover,.dwe.dwTerminal button.dwAuthorShortcut:hover{box-shadow:inset 0 -1px var(--accent)}
.dwTerminal .dwHistoryRow[data-source-step=true]{box-shadow:inset 3px 0 var(--flare);background:var(--wash)}
.dwTerminal .dwPassagePlan{font-size:13px;color:var(--mute);margin:0}
.dwTerminal .dwPassagePlan summary{padding:4px;cursor:pointer}
`
