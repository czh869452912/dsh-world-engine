export const threadStyle = `
.dwTerminal .dwThreadSummary,.dwTerminal .dwThreadReview,.dwTerminal .dwThreads header,.dwTerminal .dwThreadTools>div{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px}
.dwTerminal .dwThreadSummary,.dwTerminal .dwThreadReview{width:100%;padding:12px;margin:10px 0;box-sizing:border-box;background:var(--card);border:1px solid var(--edge);border-left:3px solid var(--flare);text-align:left;white-space:normal}
.dwTerminal .dwThreadSummary span,.dwTerminal .dwThreads header span{color:var(--mark);font-size:12px}
.dwTerminal .dwThreadReview small{width:100%}
.dwTerminal .dwThreadReview details{width:100%;font-size:13px}
.dwTerminal .dwThreadReview summary{cursor:pointer;color:var(--mark)}
.dwTerminal .dwThreadReview details>div{border-top:1px dashed var(--edge);padding:6px 0;overflow-wrap:anywhere}
.dwTerminal .dwThreadReview details small{display:block;color:var(--mute)}
.dwTerminal .dwThreads{margin:12px 0;container-type:inline-size;overflow-wrap:anywhere;border:1px solid var(--edge);background:var(--card);border-top:3px solid var(--flare);font:14px/1.6 system-ui;min-width:0;color:var(--ink);clip-path:polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,0 100%)}
.dwTerminal .dwThreads header{padding:10px 14px;border-bottom:1px solid var(--edge);background:var(--ground)}
.dwTerminal .dwThreadTools{display:flex;gap:8px;align-items:center;padding:10px;flex-wrap:wrap}
.dwTerminal .dwThreadTools>input{flex:1 1 180px;min-width:0;margin:0}
.dwTerminal .dwThreadTools>div{justify-content:flex-start;gap:4px}
.dwTerminal .dwThreads :is(button,input,select){font:inherit;font-size:13px;min-height:30px;max-width:100%;box-sizing:border-box}
.dwTerminal .dwThreads button{padding:4px 8px;margin:0}
.dwTerminal .dwThreadSplit{display:grid;grid-template-columns:100%;border-top:1px solid var(--edge)}
.dwTerminal .dwThreadSplit>div{min-width:0}
.dwTerminal .dwThreadSplit>div>p{padding:0 12px;color:var(--mute)}
.dwTerminal .dwThreadStep{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:6px;text-align:center;padding:8px}
.dwTerminal .dwThreadStep button{min-width:32px}
.dwTerminal .dwThreadGrid{overflow:auto;max-height:38vh;overscroll-behavior:contain;scrollbar-width:thin}
.dwTerminal .dwThreadGrid table{width:100%;border-collapse:separate;border-spacing:0;table-layout:auto;color:var(--ink);font-size:12px;text-align:center}
.dwTerminal .dwThreadGrid th,.dwTerminal .dwThreadGrid td{padding:4px 1px;border-bottom:1px solid var(--edge);font-weight:400}
.dwTerminal .dwThreadGrid thead th{position:sticky;top:0;background:var(--ground);color:var(--mute);font:12px/2 ui-monospace,monospace;z-index:1}
.dwTerminal .dwThreadGrid tr>:first-child{text-align:left;padding-left:8px;min-width:114px}
.dwTerminal .dwThreadGrid tr[data-selected=true]{background:var(--tint);box-shadow:inset 3px 0 var(--flare)}
.dwTerminal .dwThreadGrid th button{color:var(--ink);display:block;white-space:normal;text-align:left;background:none;border:none;width:100%;padding:4px;font-size:13px}
.dwTerminal .dwThreadGrid th button b{display:block;overflow-wrap:anywhere}
.dwTerminal .dwThreadGrid th button:is(:hover,[aria-pressed=true]) b{color:var(--mark)}
.dwTerminal .dwThreadGrid th button small{font-size:11px;color:var(--mute)}
.dwTerminal .dwThreadGrid td{min-width:30px;border-left:1px dotted var(--edge);color:var(--mute);font-variant-numeric:tabular-nums}
.dwTerminal .dwThreadGrid td button{color:var(--mark);background:var(--tint);font-weight:bold;min-width:26px;padding:3px}
.dwTerminal .dwThreadGrid td button.isBlocked{color:var(--rose)}
.dwTerminal .dwThreadGrid td button:is(:hover,[aria-pressed=true]){color:var(--ground);background:var(--ink)}
.dwTerminal .dwThreadDetail{padding:12px;min-width:0;border-top:1px solid var(--edge);background:var(--ground)}
.dwTerminal .dwThreadDetail p{font:13px/1.75 system-ui;white-space:pre-wrap;margin:8px 0}
.dwTerminal .dwThreadDetail .dwThreadStep{padding:10px 0}
.dwTerminal .dwThreadDetail summary{font-size:13px;color:var(--mark);cursor:pointer}
.dwTerminal .dwThreadDetail details{margin:12px 0 0;border-top:1px dashed var(--edge);padding-top:8px}
.dwTerminal .dwThreadDetail :is(select,textarea,input:not([type=checkbox])){display:block;width:100%;min-width:0;margin:6px 0}
.dwTerminal .dwThreadDetail input[type=checkbox]{vertical-align:middle;width:16px}
.dwTerminal .dwThreadDetail label{display:block}
.dwTerminal .dwThreadDetail textarea{min-height:90px}
.dwTerminal .dwThreadHint{font-size:12px;padding:8px 12px;background:var(--tint);color:var(--mark)}
.dwTerminal .dwThreadGrid tr[data-changed=true] th b:before{content:'● ';color:var(--flare)}
.dwTerminal .dwThreadGrid td[data-changed=true] button{outline:2px solid var(--flare)}
.dwTerminal .dwThreadBatch{padding:10px 12px;background:var(--ground);border-top:1px solid var(--edge)}
.dwTerminal .dwThreadBatch summary{cursor:pointer;color:var(--mark)}
.dwTerminal .dwThreadAssign{margin:7px 0;padding:8px 0;border-top:1px dashed var(--edge);font-size:13px}
.dwTerminal .dwThreadAssign>div{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.dwTerminal .dwThreadAssign select{min-width:0;flex:1 1 135px}
.dwTerminal .dwThreadAssign input{width:16px;vertical-align:middle}
@container (min-width:720px){.dwTerminal .dwThreadSplit{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)}.dwTerminal .dwThreadGrid{max-height:56vh}.dwTerminal .dwThreadDetail{border-top:0;border-left:1px solid var(--edge)}}
`
