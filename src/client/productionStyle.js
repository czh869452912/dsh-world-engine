export const productionStyle = `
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
@container (min-width:560px){
 .dwProduction .dwProdSplit{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
 .dwProduction .dwProdSplit>div+div{border:0;border-left:1px solid var(--edge)}
 .dwProduction .dwProdPick{display:flex;gap:8px}
}
`
