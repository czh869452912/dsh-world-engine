export const storyStyle = `
.dwTerminal .dwEdition{border:1px solid var(--edge);background:var(--card);margin:10px 0}
.dwTerminal .dwTotals{display:grid;grid-template-columns:1.5fr 1fr 1fr 1fr;align-items:start;padding:14px 0}
.dwTerminal .dwTotals>button{display:grid;gap:3px;padding:3px 12px;text-align:left;border:none;border-radius:0}
.dwTerminal .dwTotals>button:disabled{opacity:1;cursor:default}
.dwTerminal .dwTotals>button:enabled small:after{content:' ↗';color:var(--accent)}
.dwTerminal .dwFuture:focus{outline:2px solid var(--accent);outline-offset:2px}
.dwTerminal .dwTotals>button+button{border-left:1px solid var(--edge)}
.dwTerminal .dwTotals small,.dwTerminal .dwActorLegend{font-size:12px;color:var(--mute)}
.dwTerminal .dwTotals b{font-variant-numeric:tabular-nums;font-size:15px;font-weight:640;line-height:1.45}
.dwTerminal .dwEdition .dwSince{display:flex;gap:12px;color:var(--mute);align-items:center;font-size:12px;border:0;border-top:1px solid var(--edge);padding:8px 12px;width:100%}
.dwTerminal .dwSince span:last-child{margin-left:auto;color:var(--accent)}
.dwTerminal .dwScene>p{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden}
.dwTerminal .dwScene .dwThreads{padding-top:8px;border-top:1px solid var(--edge)}
.dwTerminal .dwScene .dwThreads button{padding:4px 8px;border:none;font-size:13px;color:var(--accent)}
.dwTerminal .dwActorRow{display:grid;gap:10px;grid-template-columns:minmax(56px,.8fr) minmax(0,1.6fr) minmax(0,1.6fr);align-items:center;padding:7px 0}
.dwTerminal .dwActorRow+.dwActorRow,.dwTerminal .dwFuture button{border-top:1px solid var(--edge)}
.dwTerminal .dwActorRow :is(button,span){text-align:left;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.dwTerminal .dwActorRow button{border:none;padding:3px 0;font-size:13px}
.dwTerminal .dwActorRow button:first-child{color:var(--accent);font-weight:600}
.dwTerminal .dwActorRow span{font-size:12px;color:var(--mute)}
.dwTerminal .dwActorRow .dwBio{grid-column:span 2;font-size:13px}
.dwTerminal .dwFuture button{border-inline:none;border-bottom:none;display:flex;width:100%;text-align:left;align-items:center;gap:12px}
.dwTerminal .dwFuture em{white-space:nowrap;font-style:normal;color:var(--accent);font-size:12px;margin-left:auto}
.dwTerminal .dwTasks>section{background:var(--card);padding:0;border:1px solid var(--edge);margin-top:8px}
.dwTerminal .dwTasks .dwTaskRow{display:flex;width:100%;border:0;justify-content:space-between;align-items:center;text-align:left;padding:12px 14px;gap:8px}
.dwTaskRow b,.dwTaskRow small{display:block}
.dwTaskRow>div{min-width:0;overflow-wrap:anywhere}
.dwTerminal .dwMandate,.dwTerminal .dwTaskFork,.dwTerminal .dwTaskTools{font-size:13px;line-height:1.6;overflow-wrap:anywhere}
.dwTerminal .dwMandate{margin-bottom:10px}
.dwTerminal .dwSourceGuide{overflow-wrap:anywhere;font-size:13px;margin:8px 0}
.dwTerminal .dwSourceGuide small{display:block;line-height:1.7}
.dwTerminal .dwSourceGuide .dwFlex{gap:8px;margin-top:6px}
.dwTerminal .dwSourceGuide button{color:var(--accent);padding:3px;border:none;font-size:13px}
.dwTerminal form.dwMandate{display:grid;gap:8px;grid-template-columns:minmax(0,1fr);padding:12px 14px;border:1px solid var(--edge);background:var(--card)}
.dwTerminal .dwMandate label{display:grid;gap:4px;grid-template-columns:minmax(0,1fr)}
.dwTerminal .dwMandate :is(textarea,input,select){width:100%;min-width:0}
.dwTerminal .dwTaskFork{display:flex;align-items:center;flex-wrap:wrap;gap:2px 14px;margin:6px 0}
.dwTerminal .dwTaskFork small{flex:1 0 100%}
.dwTerminal .dwTaskTools{margin-bottom:6px}
.dwTerminal :is(.dwTaskTools,.dwMandate)>small{display:block}
.dwTerminal :is(.dwTaskTools,.dwMandate)>.dwFlex{flex-wrap:wrap;gap:4px 10px}
.dwTerminal :is(.dwTaskTools,.dwMandate)>.dwFlex button,.dwTerminal .dwTaskFork button{font-size:13px;padding:3px 0;border:none;color:var(--accent);text-align:left}
.dwTerminal .dwTaskTools .dwFlex small{margin-right:auto}
.dwTerminal .dwManifest{grid-column:1/-1;min-width:0}
.dwTerminal .dwManifest ol{margin:5px 0;padding:4px 4px 4px 3.5em;line-height:1.7;max-height:15em;overflow:auto;overflow-wrap:anywhere;background:var(--wash)}
.dwTerminal .dwManifest li[aria-current=true]{color:var(--accent);font-weight:700}
.dwTerminal .dwManifest small{display:block}
.dwTerminal .dwManifest .dwFlex{display:grid;grid-template-columns:auto 1fr auto;gap:0 4px;align-items:center;text-align:center}
.dwTerminal .dwManifest .dwFlex small{font:12px/1.5 var(--mono)}
.dwTerminal .dwManifest .dwJump{display:flex;align-items:center;gap:2px 8px;flex-wrap:wrap}
.dwTerminal .dwManifest .dwJump input{font-size:13px;max-width:7em;padding:4px 7px;min-width:0}
.dwTaskRow small{font-size:12px;color:var(--mute);margin-top:2px}
.dwTaskRow>span{font-size:13px;flex:none;color:var(--accent)}
.dwTerminal .dwTasks [data-state=accepted] .dwTaskRow>span{color:var(--mark)}
.dwTasks [data-state=stale] .dwTaskRow>span{color:var(--mute)}
.dwTerminal .dwTaskReport{border-top:1px solid var(--edge);padding:12px 14px}
.dwTerminal .dwStepJump{display:flex;align-items:center;flex-wrap:wrap;gap:6px}
.dwTerminal .dwStepJump input{width:7em}
.dwTerminal .dwTasks>input{width:100%;margin:8px 0}
.dwTaskNotes,.dwStatement{line-height:1.65;overflow-wrap:anywhere;min-width:0}
.dwTaskNotes{padding:5px 0;margin:8px 0;font-size:13px}
.dwTaskNotes b{font-weight:600;color:var(--mute)}
.dwTerminal .dwTaskNotes button,.dwTerminal .dwDeliveryChecks button{color:var(--accent);border:none;background:none;padding:4px 0;font-size:12px;text-align:left}
.dwTerminal .dwClaims{margin:10px 0}
.dwTerminal .dwClaimLedger select{width:auto;max-width:100%}
.dwTerminal .dwClaimLedger button.dwVersionText{border:0;padding:4px 0;min-width:0;max-width:100%;background:none;font:12px/1.6 system-ui;text-align:left;color:var(--dim);overflow-wrap:anywhere;white-space:normal}
.dwTerminal .dwClaimLedger button.dwVersionText code{font:12px/1.6 var(--mono);color:var(--accent);user-select:all}
.dwTerminal .dwClaimLedger button.dwVersionText:is(:focus-visible,:hover) code{text-decoration:underline}
.dwTerminal .dwCheckPanel{margin:10px 0;overflow-wrap:anywhere}
.dwTerminal .dwCheckPanel .dwDeltaHead{display:flex;align-items:center;flex-wrap:wrap;gap:8px;color:var(--mute);font-size:12px}
.dwTerminal .dwCheckPanel .dwDeltaHead [data-warning=true]{color:var(--danger)}
.dwTerminal .dwCheckPanel .dwDeltaCompare{font-size:12px;padding:2px 8px;color:var(--accent)}
.dwTerminal .dwCheckPanel .dwDeliveryChecks{padding-inline:0}
.dwTerminal .dwClaimLedger .dwDeltaHead [data-warning=true],.dwTerminal .dwClaimLedger [data-warning=true]{color:var(--danger);font:600 12px/1.5 system-ui}
.dwTerminal .dwClaimLedger .dwDeltaNav .dwEvidenceBack{font:12px/1.5 system-ui;width:auto;padding:2px 6px;color:var(--accent)}
.dwTerminal .dwClaimLedger .dwDeltaInspect .dwSourceLine{border:0;border-top:1px solid var(--edge);padding:6px 0 2px;text-align:left;grid-template-columns:5em minmax(0,1fr)}
.dwTerminal .dwClaimLedger .dwSourceLine:hover span{color:var(--accent)}
.dwTerminal .dwClaimLedger .dwDeltaInspect strong,.dwClaimLedger q{white-space:pre-wrap}
.dwDeliveryChecks{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;padding:10px 14px;justify-items:start;font-size:13px}
.dwCheckLine{display:grid;grid-template-columns:4em minmax(0,1fr);gap:8px;width:100%}
.dwCheckLine b{color:var(--mark)}
.dwTerminal .dwCheckFollow{display:flex;flex-wrap:wrap;gap:2px 14px;margin-top:4px}
.dwTerminal .dwDeliveryChecks .dwCheckFollow button{border:none;background:none;color:var(--accent);padding:3px 0}
@media(pointer:coarse),(max-width:550px){
  .dwTerminal :is(.dwCheckFollow,.dwOpinion,.dwTaskFork,.dwTaskTools,.dwDeltaMode,.dwDeltaHead) button{min-height:34px}
  .dwTerminal .dwMovement .dwDeltaPage button{width:32px;height:34px}
  .dwTerminal .dwClaimLedger .dwDeltaInspect .dwSourceLine{min-height:36px}
}
.dwTerminal .dwOpinion{display:flex;width:100%;flex-wrap:wrap;align-items:center;gap:5px 10px;border-top:1px solid var(--line);margin-top:4px;padding-top:6px}
.dwTerminal .dwOpinion small{flex:1 0 100%;min-width:0}
.dwTerminal .dwClaimLedger .dwOpinion button{color:var(--accent);padding:3px 0;border:none;font-size:12px}
.dwTerminal .dwClaimLedger .dwOpinion textarea{font:13px/1.5 system-ui;padding:6px;margin:2px 0;min-height:58px}
.dwMissing strong{display:block;font-size:15px;margin-block:2px 5px}
.dwCheckLine[data-failed=true] b{color:var(--danger)}
.dwDeliveryChecks pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:260px;overflow:auto;max-width:100%;background:var(--wash);font-size:12px;padding:9px}
.dwTerminal .dwStatement{border-top:1px solid var(--edge);padding:12px 2px}
.dwStatement>header{display:flex;gap:8px;flex-wrap:wrap}
.dwTerminal .dwStatement em{color:var(--mark);font-size:12px}
.dwTaskNotes small,.dwStatement small{color:var(--mute);display:block}
.dwStatement q{white-space:pre-wrap}
.dwCitation{padding-left:10px;border-left:2px solid var(--edge);margin:8px 0}
.dwCitation[data-stale=true]{border-color:var(--mark)}
.dwCitation[data-stale=true] small{color:var(--mark)}
.dwTerminal .dwReplay{gap:8px;flex-wrap:wrap;margin-bottom:10px}
.dwTerminal .dwReplay button{padding:4px 9px;font-size:12px;color:var(--accent)}
.dwTerminal .dwReplay button:before{content:'▶';font-size:10px;margin-right:6px}
.dwTerminal .dwReplay button[aria-pressed=true]:before{content:'Ⅱ'}
.dwTaskPath{display:flex;overflow:auto;gap:16px;white-space:nowrap;padding-bottom:9px}
.dwTerminal .dwTaskPath button{font-size:12px;color:var(--mute);border-top:2px solid var(--edge);padding-top:6px}
.dwTerminal .dwTaskPath button[aria-pressed=true]{border-color:var(--flare);color:var(--ink)}
.dwTerminal .dwTaskPath button:is([data-phase=rejected],[data-phase=blocked]){border-top-color:var(--gold)}
@container(max-width:455px){
 .dwTerminal .dwTotals{grid-template-columns:1.5fr 1fr;gap:10px 0}
 .dwTerminal .dwTotals>button:nth-child(3){border:none}
 .dwTerminal .dwActorRow{gap:5px}
 .dwTerminal .dwEdition .dwSince{gap:6px}
}
`
