export const theme = `
.dwe{--edge:color-mix(in srgb,currentColor 12%,transparent);--mute:color-mix(in srgb,currentColor 65%,transparent);--wash:color-mix(in srgb,currentColor 4%,transparent);--tint:color-mix(in srgb,#1b9b87 10%,transparent);--accent:color-mix(in srgb,#168978 78%,currentColor);font-size:14px;font-variant-numeric:tabular-nums}
.dwe .dwBody{max-width:1200px;margin:auto}
.dwe .dwFlex,.dwe .dwLinks,.dwe .dwCall,.dwe .dwTrust,.dwe .dwAxis{display:flex;align-items:center;justify-content:space-between;gap:10px}
.dwe .dwHeading{margin-bottom:16px}.dwe .dwHeading h2{font:650 22px/1.4 system-ui;margin:0 0 2px}
.dwe small,.dwe .dwAxis{color:var(--mute);opacity:1;font-size:12px}
.dwe h3{font-weight:620;font-size:16px;margin:14px 0 8px}
.dwe summary{cursor:pointer}.dwe details{padding:8px 0}.dwe .dwMore{position:relative}.dwe .dwMore summary{list-style:none;letter-spacing:2px;padding:6px 10px;cursor:pointer}
.dwe .dwMore div{position:absolute;z-index:5;right:0;top:44px;display:grid;gap:5px;background:Canvas;color:CanvasText;padding:10px;width:170px;border:1px solid var(--edge);border-radius:12px;box-shadow:0 8px 32px #18202b1a}
.dwe button{font-size:13px;transition:background .14s;border-color:var(--edge)}
.dwe nav{display:flex;gap:18px;border-bottom:1px solid var(--edge);margin:8px 0 16px}
.dwe nav button{border:0;font-size:15px;border-radius:0;padding:7px 12px 12px}
.dwe nav button[aria-pressed=true]{background:none;color:var(--accent);box-shadow:inset 0 -2px var(--accent);font-weight:650}
.dwe .dwModes{background:var(--wash);border-radius:10px;gap:2px;padding:3px;width:fit-content}
.dwe .dwModes button,.dwe .dwBack button,.dwe .dwScene .dwFlex button,.dwe .dwMore button{border:0;padding:4px 11px}
.dwe .dwModes [aria-pressed=true]{color:var(--accent);font-weight:620;background:var(--tint)}
.dwe .dwBack{margin:0 0 8px}.dwe .dwBack button,.dwe .dwScene .dwFlex button{color:var(--accent)}
.dwe .dwScene,.dwe .dwChart,.dwe .dwBlock{padding:14px 16px;border:1px solid var(--edge);border-radius:15px;margin:12px 0}
.dwe .dwScene{background:linear-gradient(115deg,var(--tint),transparent);border-color:color-mix(in srgb,#279889 20%,transparent)}
.dwe .dwScene h3{margin:3px 0;font-size:17px}.dwe .dwScene p{margin:6px 0;font:16px/1.85 Georgia,SimSun,serif;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.dwe .dwScene .line{margin:12px 0 0;gap:5px}.dwe .dwPerson{padding:3px 9px;border-radius:18px}
.dwe .dwPerson i{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:6px}
.dwe .dwChart .dwFlex,.dwe .dwBlock .dwFlex{margin-bottom:9px}
.dwe .dwItem{display:grid;grid-template-columns:auto minmax(0,1fr) auto;width:100%;align-items:center;gap:10px;border:none;text-align:left;padding:10px 4px}

.dwe .dwItem+.dwItem{border-top:1px solid var(--edge);border-radius:0}.dwe .dwItem em{font-style:normal;color:var(--accent);background:var(--tint);border-radius:6px;font-size:12px;padding:2px 7px}
.dwe .dwItem small,.dwe blockquote small,.dwe aside small{display:block}.dwe .dwItem b{font-size:17px;color:var(--mute)}
.dwe .dwCall{width:100%;border:0;background:var(--tint);color:var(--accent);padding:13px}
.dwe .dwLinks button{flex:1;padding:9px}
.dwe .dwSearch{display:flex;gap:6px;margin:14px 0}.dwe .dwSearch input{flex:1;min-width:0}
.dwe blockquote{border-left:3px solid #48a797;padding:7px 14px;margin:14px 0;background:var(--wash)}
.dwe .dwTrust{border:0;width:100%;padding:6px 0}
.dwe .dwTrust span+span{width:45%;height:7px;background:var(--wash);border-radius:5px;position:relative}
.dwe .dwTrust i{position:absolute;height:100%;border-radius:5px}
.dwe .dwSummary{display:grid;grid-template-columns:repeat(4,1fr);margin:12px 0;border-radius:12px;background:var(--wash);padding:12px}
.dwe .dwSummary div{text-align:center}.dwe .dwSummary strong{display:block;font-size:20px}
.dwe .dwWriting aside{display:none}.dwe .dwWriting textarea{padding:18px;line-height:2;min-height:230px}
@container(min-width:720px){.dwe .dwWriting{display:grid;grid-template-columns:215px minmax(0,1fr);gap:24px}.dwe .dwWriting aside{display:grid;gap:5px;align-content:start;max-height:68vh;overflow:auto}.dwe .dwWriting aside button{text-align:left;border:0;padding:12px}}
@container(max-width:350px){.dwe .dwScene,.dwe .dwChart,.dwe .dwBlock{padding:10px}}

.dwe .atlas .panel{padding:15px;border:1px solid var(--edge);border-radius:14px;min-width:0}
.dwe .atlas .cols{gap:12px}.dwe .atlas .stack{min-width:0}.dwe .atlas p{margin:3px 0}
.dwe .atlas .panel h2{font-family:inherit;font-weight:620;font-size:15px}
.dwe .atlas .scroll{border:1px solid var(--edge);border-radius:10px}
.dwe .atlas .scroll table button{padding:5px 10px;border-radius:6px}
.dwe .atlas table th{padding:8px 10px;font-size:12px;color:var(--mute)}
.dwe .atlas table td:first-child,.dwe .atlas table th:first-child{position:sticky;left:0;background:Canvas;color:CanvasText;border-right:1px solid var(--edge)}
.dwe .atlas input[type=range]{padding:0;max-width:100%}
.dwe .atlas .row,.dwe .atlas .bar{min-width:0}
.dwe .dwDiff p,.dwe .dwDiff del{display:block;padding:12px 15px;border-radius:8px;line-height:1.9;white-space:pre-wrap}
.dwe .dwDiff p{background:var(--tint);border-left:3px solid #269b89}
.dwe .dwDiff del{background:#da665516;border-left:3px solid #da6655}
.dwe .dwBody button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}

.dwe .dwBody :is(input,select,textarea){min-width:0}
.dwe .dwBody .dwScene h2{font-family:inherit}


@container(max-width:400px){.dwe .atlas .panel{padding:9px}.dwe .dwModes button,.dwe nav button{padding-inline:7px}.dwe nav{gap:7px}}

.dwe .dwBook{display:grid;gap:22px;align-items:start;grid-template-columns:minmax(0,1fr)}
.dwe .dwBook aside{display:grid;gap:10px;padding:12px;border:1px solid var(--edge);border-radius:14px;min-width:0}
.dwe .dwOutline{display:grid;max-height:24vh;overflow:auto;gap:4px}
.dwe .dwOutline button{display:flex;justify-content:space-between;align-items:center;gap:10px;text-align:left;border:0}
.dwe .dwOutline button[aria-pressed=true]{background:var(--tint);color:var(--accent);font-weight:600}
.dwe .dwOutline button small{white-space:nowrap}
.dwe .dwPaper{min-width:0;width:100%;max-width:790px;margin:auto}
.dwe .dwPaper .dwTools{flex-wrap:wrap;gap:4px;border-bottom:1px solid var(--edge);padding-bottom:8px}
.dwe .dwTools .line{margin:0;gap:3px;max-width:100%}.dwe .dwTools button,.dwe .dwTools select{border:0;padding:5px 9px}
.dwe .dwTools select{max-width:170px}.dwe .dwPaper article{padding:24px 0}
.dwe .dwPaper article h2{font:600 1.5em/1.6 Georgia,SimSun,serif;margin:3px 0 14px}
.dwe .dwSelected{border-radius:0 10px 10px 0;box-shadow:inset 3px 0 var(--accent);background:var(--tint);scroll-margin-block:110px}
.dwe .dwSelected .line{padding:0 14px 12px;margin:0}
.dwe .dwPaper .dwProse,.dwe .dwSelected textarea{display:block;white-space:pre-wrap;overflow-wrap:anywhere;background:none;font:var(--size)/2 Georgia,SimSun,serif;padding:10px 14px;border:0;text-align:start;width:100%;margin:0;resize:none;overflow:hidden;letter-spacing:.02em}
.dwe .dwPaper .dwProse:hover{background:var(--wash)}
.dwe .dwDraft{padding:14px 0}.dwe .dwDraft textarea{font-size:var(--size)}
@container(min-width:720px){.dwe .dwBook:not(.dwQuiet){grid-template-columns:205px minmax(0,1fr)}.dwe .dwOutline{max-height:58vh}.dwe .dwBook aside{position:sticky;top:6px}}
@container(max-width:520px){.dwe .dwBook aside:has(input:placeholder-shown) .dwOutline{display:none}.dwe .dwBook{gap:10px}}

.dwe .dwPaper .dwTools{justify-content:flex-start;gap:16px}

.dwe .dwRevision{padding:12px 16px;border:1px solid var(--edge);border-radius:14px;margin:16px 0}
.dwe .dwRevision h3{margin:0}.dwe .dwRevision strong{font-size:13px}.dwe .dwRevision b{color:var(--accent)}
.dwe .dwRevision p{white-space:pre-wrap;font:17px/2 Georgia,SimSun,serif;margin:10px 0 0}
.dwe .dwRevision ins{background:color-mix(in srgb,#1aae8f 16%,transparent);text-decoration:none;border-bottom:2px solid #299b82}
.dwe .dwRevision del{background:color-mix(in srgb,#da6655 16%,transparent);text-decoration-color:#ce6453}
.dwe .dwRevision .dwFlex{flex-wrap:wrap}

.dwe .dwPulse .dwFlex{margin-bottom:3px}
.dwe .dwPulse .dwItem,.dwe .dwCheck .dwItem{line-height:1.6;overflow-wrap:anywhere;padding-inline:0}
.dwe .dwPulse .dwItem em,.dwe .dwCheck em{align-self:start}
.dwe .dwPulse .dwShift,.dwe .dwPulse .dwShift+.dwItem{border-top:1px solid var(--edge)}
.dwe .dwPulse .dwShift:nth-child(2){border-top:0}
.dwe .dwPulse .dwShift em{color:color-mix(in srgb,#7785ef 76%,currentColor);background:#7b83d614}
.dwe .dwPulse .dwClue em{color:color-mix(in srgb,#cc8830 78%,currentColor);background:#cc883016}
.dwe .dwShift .gain,.dwe .dwCheck .dwFlex span{color:var(--accent)}
.dwe .dwShift .loss{color:color-mix(in srgb,#db6652 85%,currentColor)}
.dwe .dwPulse .dwSources{margin:-7px 0 6px 48px}
.dwe .dwPulse .dwSources button,.dwe .dwPulse .dwExpand{border:0;color:var(--accent);font-size:12px;padding:4px 0;text-align:left;overflow-wrap:anywhere}
.dwe .dwPulse .dwExpand{width:100%;text-align:center;background:var(--wash)}
.dwe .dwCheck p{margin:6px 0}

.dwe .dwWarnings{border-left:3px solid #c68932;background:#c6893210;padding:10px 14px;margin:12px 0;font-size:13px}
.dwe .dwWarnings p{margin:4px 0}
.dwe .dwSources details{font-size:12px;padding:2px 0}
.dwe .dwSources details button{display:block}

.dwe .dwPursuit{border-radius:12px;background:var(--wash);padding:14px;margin:10px 0}
.dwe .dwPursuit p{margin:9px 0;font-size:13px}
.dwe .dwPursuit del{color:var(--mute)}
.dwe .dwPursuit button{border:0;padding:3px 0;color:var(--accent)}
.dwe .dwPursuit .dwFlex{flex-wrap:wrap}
.dwe .dwSteps{display:flex;gap:5px;margin:7px 0 12px}
.dwe .dwSteps i{flex:1;height:4px;background:var(--edge);border-radius:3px}
.dwe .dwSteps .done{background:var(--accent)}
.dwe .dwSteps .active{background:linear-gradient(90deg,var(--accent) 50%,var(--edge) 50%)}

.dwe .dwBusy progress{display:block;width:100%;height:6px;margin:7px 0 3px;accent-color:var(--accent)}
.dwe .dwPulse .dwBusy small.dwFlex{display:flex;margin-bottom:0}
.dwe .dwBusy{border-top:1px solid var(--edge);border-radius:0}
.dwe .dwBusy:nth-child(2){border:0}

.dwe .dwSchedule em{background:#d689281a;color:color-mix(in srgb,#c47621 80%,currentColor)}
.dwe .dwInterrupted{border-left:3px solid #cd8940}
.dwe .dwInterrupted button{margin-right:16px}

.dwe .dwGap em{background:#835cc51a;color:color-mix(in srgb,#8966ce 80%,currentColor)}
.dwe .dwContrast{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:14px}
.dwe .dwContrast button{text-align:left;color:var(--accent);font-size:12px;padding:10px;background:var(--wash);overflow-wrap:anywhere}
.dwe .dwContrast button:first-child{background:#936ec012}
.dwe .dwContrast button:last-child{grid-column:1/-1;text-align:center;background:none;border:none}
.dwe .dwContrast strong{display:block;font-size:18px;color:CanvasText;margin:5px 0 9px}
.dwe .dwFeel{padding:12px 16px;border-left:3px solid #9774c9;margin:12px 0;background:#936ec012;border-radius:0 12px 12px 0}
.dwe .dwFeel .dwFlex{margin-top:7px;align-items:baseline}
.dwe .dwFeel small{min-width:3em}.dwe .dwFeel span{overflow-wrap:anywhere}
`
