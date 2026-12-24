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
.dwProduction .dwBeat[data-current=true]>small:first-child{color:var(--mark);font-weight:600}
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
.dwProduction .dwHistory{margin:12px 0;background:var(--plot);padding:12px clamp(10px,3cqw,28px);border-top:2px solid var(--rule)}
.dwProduction .dwHistoryHeading{display:flex;gap:4px 14px;flex-wrap:wrap;align-items:baseline;padding-bottom:10px;border-bottom:1px solid var(--edge)}
.dwProduction .dwHistoryHeading>strong{font-size:16px}
.dwProduction .dwHistory .dwHistoryBoundary{font:14px/1.8 system-ui;margin:10px 0;color:var(--mute)}
.dwProduction .dwHistoryRow{display:grid;grid-template-columns:26px minmax(0,1fr);margin:10px 0}
.dwProduction .dwHistoryNo{font:12px/2.5 var(--mono);color:var(--mute)}
.dwProduction .dwHistoryRow>div>p{margin:0;font:16px/1.95 Georgia,SimSun,serif}
.dwProduction .dwHistoryRow[data-kind=dialogue]>div{padding-inline-start:clamp(0px,6cqw,65px)}
.dwProduction .dwHistoryRow>div>strong{color:var(--mark);font-size:13px}
.dwProduction .dwHistoryRow details{border:0;padding:1px 0}
.dwProduction .dwHistoryRow summary{font-size:12px;color:var(--mute)}
.dwProduction .dwHistoryRow summary:hover,.dwProduction .dwHistoryRow details[open] summary{color:var(--mark)}
.dwProduction .dwHistoryRow .dwProdLinks{margin-top:8px}
.dwProduction .dwWorkText>[data-linked=true]{border-left:2px solid var(--flare);background:var(--tint);padding-inline:10px}
.dwProduction .dwLens,.dwProduction .dwCoverage{margin-bottom:12px}
.dwProduction .dwLens .dwWorkText{margin:12px 0}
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
`
