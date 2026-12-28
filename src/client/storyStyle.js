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
.dwTaskRow small{font-size:12px;color:var(--mute);margin-top:2px}
.dwTaskRow>span{font-size:13px;flex:none;color:var(--accent)}
.dwTerminal .dwTasks [data-state=accepted] .dwTaskRow>span{color:var(--mark)}
.dwTasks [data-state=stale] .dwTaskRow>span{color:var(--mute)}
.dwTerminal .dwTaskReport{border-top:1px solid var(--edge);padding:12px 14px}
.dwTerminal .dwStepJump{display:flex;align-items:center;flex-wrap:wrap;gap:6px}
.dwTerminal .dwStepJump input{width:7em}
.dwTerminal .dwTasks>input{width:100%;margin:8px 0}
.dwCheckpoint,.dwClaimLedger,.dwStatement{line-height:1.65;overflow-wrap:anywhere;min-width:0}
.dwCheckpoint{background:var(--wash);border-left:3px solid var(--accent);padding:10px 14px;margin:0 0 10px}
.dwTerminal .dwClaims{margin:10px 0}
.dwTerminal .dwClaimLedger>.dwFlex{flex-wrap:wrap;gap:6px;margin:10px 0}
.dwTerminal .dwClaimLedger input{flex:1 1 140px;min-width:0}
.dwTerminal .dwClaimLedger select{width:auto}
.dwTerminal .dwStatement{border-top:1px solid var(--edge);padding:12px 2px}
.dwStatement>header{display:flex;gap:8px;flex-wrap:wrap}
.dwTerminal .dwStatement em{color:var(--mark);font-size:12px}
.dwCheckpoint small,.dwStatement small,.dwClaimLedger>small{color:var(--mute);display:block}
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
