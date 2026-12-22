export const progressStyle = `
.dwRun,.dwBeacon{--live:var(--accent,var(--dsw-alias-state-business-primary,#416ac7));--faint:var(--mute,var(--dsw-alias-label-secondary,#657282))}
.dwRun{font:13px/1.65 system-ui,sans-serif;color:inherit;margin:10px 0;min-width:0;overflow-wrap:anywhere;container-type:inline-size}
.dwTerminal .dwRun{border:1px solid var(--edge);padding:8px 14px;background:var(--card)}
.dwTerminal .dwRun[data-state=live]{border-left:3px solid var(--flare);padding:12px 14px}
.dwRun :is(summary,.dwRunTitle){display:flex;align-items:center;flex-wrap:wrap;gap:5px 12px}
.dwRun summary{cursor:pointer;color:var(--faint);list-style:none}
.dwRun summary:before{content:'›';font-size:16px;line-height:1;transform-origin:center}
.dwRun[open]>summary:before,.dwRun details[open]>summary:before{transform:rotate(90deg)}
.dwRun b{font-weight:550}
.dwRunTitle b{font-size:15px}
.dwRun .dwTime{font-variant-numeric:tabular-nums;margin-left:auto;color:var(--faint)}
.dwEntry .dwTime{font-variant-numeric:tabular-nums;white-space:nowrap}
.dwRun ol{list-style:none;margin:8px 0 0;padding:0}
.dwRun li{position:relative;display:grid;align-items:baseline;grid-template-columns:12px minmax(76px,auto) 1fr;gap:9px;padding:6px 0}
.dwRun li i,.dwBeacon{display:inline-block;border-radius:50%;width:7px;height:7px;background:var(--mark,#209780);flex:none}
.dwRun li:not(:last-child):after{content:'';position:absolute;left:3px;top:22px;bottom:-9px;border-left:1px solid color-mix(in srgb,currentColor 17%,transparent)}
.dwRun li span,.dwRunHint{color:var(--faint)}
.dwRun li[data-state=error] i{background:#d57835}
.dwRun li[data-state=handled] i{background:var(--faint)}
.dwRun li[data-state=running] i,.dwBeacon{background:var(--live);box-shadow:0 0 0 4px color-mix(in srgb,var(--live) 14%,transparent)}
.dwCheckpoint{padding:9px 12px;border-radius:2px;background:color-mix(in srgb,var(--live) 6%,transparent);margin:9px 0}
.dwCheckpoint>div{display:flex;gap:5px 12px;align-items:baseline;flex-wrap:wrap}
.dwCheckpoint>div:first-child{justify-content:space-between}
.dwCheckpoint>div:first-child span,.dwDraftClock b{color:var(--live)}
.dwCheckpoint small,.dwDraftClock,.dwCheckpoint .dwForward{font:12px/1.75 system-ui,sans-serif;color:var(--faint)}
.dwCheckpoint .dwDraftClock{padding-top:4px;display:flex;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:thin}
.dwDraftClock span{flex:none;border-top:2px solid color-mix(in srgb,var(--live) 38%,transparent);padding:4px 12px 0 0}
.dwRunHint{font-size:12px;margin-top:7px}
.dwHistoryRun{font-size:12px;margin:8px 0}
.dwHistoryRun[open]{padding-bottom:8px}
@container(max-width:320px){.dwRun li{grid-template-columns:10px 1fr;gap:1px 7px}.dwRun li span{grid-column:2}}
@media(prefers-reduced-motion:no-preference){.dwBeacon{animation:dwBreathe 1.8s ease-in-out infinite}}
@keyframes dwBreathe{50%{opacity:.48}}
`
