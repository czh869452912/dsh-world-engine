export const chatStyle = `
.dwTool,.dwSubmission,.dwEntry,.dwChatRun{
  --quiet:var(--dsw-alias-label-secondary,#677177);--hair:color-mix(in srgb,currentColor 14%,transparent);
  --tone:var(--dsw-alias-state-business-primary,#416ac7);--paper:var(--dsw-alias-bg-base,Canvas);
  font:14px/1.6 system-ui,sans-serif;min-width:0;overflow-wrap:anywhere;
}
.dwSubmission[data-mode],.dwEntry .dwModePicker[data-mode]{
  --quiet:var(--mute);--hair:var(--edge);--tone:var(--accent);--paper:var(--card);color:var(--ink);
}
.dwTool button,.dwSubmission button,.dwEntry button{
  cursor:pointer;background:none;border:none;border-radius:7px;color:inherit;line-height:1.5;font:inherit;padding:4px 8px;
}
.dwSubmission button,.dwEntry .dwModePicker button{border-radius:2px;min-height:30px}
:is(.dwTool,.dwEntry,.dwSubmission) button:hover:not(:disabled){background:color-mix(in srgb,currentColor 6%,transparent)}
:is(.dwTool,.dwEntry,.dwSubmission) :focus-visible{outline:2px solid var(--tone);outline-offset:2px}
.dwTool .dwStep{display:flex;align-items:center;gap:8px;min-height:26px;font-size:13px}
.dwStep:before{content:'';width:6px;height:6px;flex:none;border-radius:50%;background:var(--hair)}
.dwStep span:first-child{font-weight:520;flex:none}
.dwStep span+span{white-space:nowrap;text-overflow:ellipsis;overflow:hidden;min-width:0;color:var(--quiet)}
.dwStep button{flex:none;font-size:12px;color:var(--quiet);padding:3px}
.dwStep button:first-of-type{margin-left:auto}
.dwTool[data-state=error] .dwStep:before{background:#d45434}
.dwTool[data-state=running] .dwStep:before{background:var(--tone)}
.dwTool .dwe.dwTrial{min-height:0;padding:4px 0;height:auto}
.dwEntry{display:flex;align-items:center;gap:6px;font-size:13px;max-width:100%;min-width:0;flex-wrap:wrap;color:var(--quiet)}
.dwEntry button{color:var(--tone);display:flex;align-items:center;gap:6px;min-width:0;max-width:min(36vw,230px);padding:2px 6px}
.dwEntry b{font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dwEntry span{flex:none}
.dwEntry .dwModeTrigger{flex:none;width:max-content;min-width:max-content;white-space:nowrap;color:var(--tone);border:1px solid var(--hair);font-weight:500;gap:4px}
.dwEntry .dwModeTrigger[aria-expanded=true]{background:color-mix(in srgb,var(--tone) 9%,transparent)}
.dwEntry .dwModePicker{position:fixed;inset:auto;margin:0;width:min(318px,calc(100vw - 20px));max-height:calc(100dvh - 24px);overflow:auto;
  padding:14px;box-sizing:border-box;border:1px solid var(--hair);border-top:3px solid var(--ink);border-radius:2px;
  background:var(--paper);font:14px/1.5 system-ui;text-align:left;box-shadow:0 8px 32px #0002;white-space:normal}
.dwModePicker p{font-size:12px;color:var(--quiet);margin:3px 0 9px}
.dwEntry .dwModePicker button{display:grid;gap:2px;padding:8px 10px;width:100%;max-width:none;text-align:left;color:inherit}
.dwEntry .dwModePicker button[aria-pressed=true]{color:var(--tone);background:var(--tint);box-shadow:inset 3px 0 var(--flare)}
.dwEntry .dwModePicker button[aria-pressed=true] b:after{content:'✓';float:right}
.dwEntry .dwModePicker small{font-size:12px;color:var(--quiet)}
.dwEntry .dwModePicker button:disabled{cursor:default}
.dwSubmission{margin:14px 0 8px;border:1px solid var(--hair);border-top:3px solid var(--ink);border-radius:2px;
  padding:14px clamp(12px,2vw,20px);background:var(--paper);container-type:inline-size;text-align:left}
.dwSubmission header,.dwSubmission footer,.dwSubmission .dwConsequences,.dwSubmission .dwFlex{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dwSubmission header{color:var(--quiet);font-size:12px;justify-content:space-between;border-bottom:1px solid var(--hair);padding-bottom:9px}
.dwSubmission header span{min-width:0;flex:1;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.dwSubmission header strong{color:var(--tone);font-weight:650}
.dwSubmission header strong:before,.dwModePicker>strong:before{content:'';display:inline-block;width:14px;height:10px;margin-right:7px;background:repeating-linear-gradient(115deg,currentColor 0 3px,transparent 3px 5px)}
.dwSubmission[data-status=accepted] header strong{color:var(--mark)}
.dwSubmission[data-status=rejected] header strong,.dwSubmission footer .dwReject{color:var(--danger)}
.dwSubmission h3{font-size:18px;line-height:1.5;margin:10px 0 0}
.dwSubmission p{font:16px/1.9 Georgia,"Songti SC",SimSun,serif;white-space:pre-wrap;margin:9px 0}
.dwSubmission .dwExcerpt,.dwSubmission .dwRevision{max-height:52vh;overflow:auto}
.dwSubmission .dwExcerpt p{text-indent:2em}
.dwSubmission .dwConsequences{color:var(--quiet);font-size:12px;gap:6px;margin-top:10px}
.dwSubmission .dwConsequences button{margin-left:auto;padding-inline:2px}
.dwSubmission summary{cursor:pointer}
.dwSubmission .dwExpandText,.dwSubmission .dwModes button[aria-pressed=true]{color:var(--tone)}
.dwSubmission .dwReviewNote{margin-top:12px;font-size:13px;color:var(--quiet)}
.dwSubmission .dwReviewNote textarea{color:var(--ink)}
.dwSubmission .dwScriptChange{margin:6px 0;padding:6px 10px;background:var(--wash);border-left:2px solid var(--mark)}
.dwSubmission .dwScriptChange small{display:block;color:var(--quiet);margin-block:3px}
.dwSubmission .dwScriptChange p{white-space:pre-wrap;overflow-wrap:anywhere}
.dwSubmission footer{border-top:1px solid var(--hair);margin-top:10px;padding-top:12px;font-size:13px}
.dwSubmission footer button:first-child{margin-right:auto;color:var(--quiet)}
.dwSubmission footer button{padding:6px 11px}
.dwSubmission footer .dwAccept{background:var(--ink);color:var(--card);font-weight:650}
.dwSubmission footer .dwAccept:hover:not(:disabled){background:var(--accent);color:var(--active-ink)}
.dwSubmission button:disabled{opacity:.5;cursor:not-allowed}
.dwSubmission textarea{box-sizing:border-box;width:100%;border:1px solid var(--hair);border-radius:2px;background:var(--wash);color:inherit;font:inherit;padding:8px;margin-top:12px;resize:vertical}
.dwSubmission [role=alert],.dwModePicker [role=alert]{color:var(--danger);font:inherit}
.dwSubmission>small{display:block;color:var(--quiet);margin-top:3px}
.dwSubmission .dwPendingNote{padding:6px 10px;background:var(--wash);border-left:2px solid var(--flare);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dwSubmission .dwRevision{margin-top:12px}
.dwSubmission .dwRevision h3{font-size:14px;margin:0 auto 0 0}
.dwSubmission .dwRevision>.dwFlex{border-bottom:1px solid var(--hair);padding-bottom:5px;margin-bottom:8px}
.dwSubmission .dwRevision .dwModes{display:flex;gap:3px;font-size:13px}
.dwSubmission .dwRevision .dwModes button[aria-pressed=true]{background:color-mix(in srgb,var(--tone) 10%,transparent)}
.dwSubmission .dwRevision section .dwFlex{font-size:13px;color:var(--quiet);justify-content:space-between}
.dwSubmission .dwRevision ins{background:#32996a25;text-decoration:none}
.dwSubmission .dwRevision del{background:#df573425}
@container(max-width:380px){.dwSubmission footer{display:grid;grid-template-columns:1fr 1fr;gap:6px}.dwSubmission footer button{margin:0;padding:6px;min-height:36px}.dwSubmission footer button:first-child{margin:0}}
@media(max-width:700px){.dwEntry>span{display:none}}

.dwInsertion{margin:12px 0;padding:10px 12px;border-inline-start:3px solid var(--tone,var(--accent));background:var(--wash);font-size:13px;line-height:1.8;overflow-wrap:anywhere}
.dwInsertion>strong{display:block;color:var(--tone,var(--accent))}
.dwInsertion>small,.dwSceneMark span{color:var(--quiet,var(--mute));font-size:12px}
.dwSceneMark{display:flex;align-items:baseline;flex-wrap:wrap;gap:5px 12px;border-top:1px solid var(--hair,var(--edge));margin:18px 0 3px;padding:7px 0;font-size:13px;line-height:1.6;letter-spacing:.03em}
.dwSceneMark strong{overflow-wrap:anywhere}
.dwSceneMark b{font:600 13px/1.6 ui-monospace,monospace;color:var(--tone,var(--accent))}
.dwSceneMark span{margin-left:auto}
.dwMoments strong{display:block;font-size:13px;font-weight:550;overflow-wrap:anywhere}
.dwMoments{display:flex;gap:16px;overflow-x:auto;margin:12px 0 8px;scrollbar-width:thin}
.dwMoments>div{flex:1 0 105px;position:relative;border-top:1px solid var(--hair,var(--edge));padding:6px 4px}
.dwMoments>div:before{content:'';position:absolute;top:0;left:0;width:22px;height:2px;background:var(--tone,var(--accent))}
.dwMoments b{font:600 13px/1.8 ui-monospace,monospace;display:block;color:var(--tone,var(--accent))}
.dwMoments span{display:block;font-size:12px;color:var(--quiet,var(--mute))}
.dwRelink{display:block;color:var(--tone,var(--accent));padding:4px 0;line-height:1.65}
.dwSceneCheck{margin:10px 0;font:13px/1.6 system-ui,sans-serif}
.dwSceneCheck summary{color:var(--tone,var(--accent));cursor:pointer}
.dwSceneCheck div{padding:6px 0}
.dwSceneCheck b{font-weight:550}
.dwCluePath{margin:12px 0;padding:8px 12px;background:color-mix(in srgb,var(--tone) 5%,transparent);border-left:2px solid var(--tone);font-size:13px}
.dwCluePath summary{color:var(--tone);font-weight:550}
.dwCluePath div{display:grid;grid-template-columns:3em 1fr;gap:6px;padding:6px 0;line-height:1.65}
.dwCluePath div b{font-weight:500}
.dwCluePath small{color:var(--quiet);display:block}
.dwMail{border-block:1px solid var(--hair,var(--edge));margin:12px 0;padding:6px 0;line-height:1.65;font:13px/1.6 system-ui,sans-serif}
.dwMailRow{display:grid;grid-template-columns:44px 1fr;gap:10px;align-items:baseline;padding:5px 0}
.dwMailRow strong{color:var(--tone,var(--accent));font:600 12px/1.7 ui-monospace,monospace}
.dwMailRow[data-state=在途] strong{color:var(--quiet,var(--mute))}
.dwMailRow b{font-weight:550;margin-right:10px}
.dwMailRow :is(span,small){color:var(--quiet,var(--mute))}
.dwMailRow small{display:block}
.dwMail summary{cursor:pointer;color:var(--tone,var(--accent))}
.dwPlanned{border-left:3px solid #cc8a36;background:color-mix(in srgb,#cc8a36 8%,transparent);padding:10px 14px;margin:10px 0;font-size:13px}
.dwPlanned strong{display:block;margin-bottom:4px}
.dwSettings{font-size:14px;line-height:1.65;margin:12px 0}
.dwSettings .dwSetting{display:grid;grid-template-columns:5em minmax(0,1fr);padding:9px 0;align-items:baseline;gap:6px}
.dwSettings .dwSetting+.dwSetting{border-top:1px solid var(--hair,var(--edge))}
.dwSettings .dwSetting :is(small,del){font-size:12px;color:var(--quiet,var(--mute))}
.dwSettings summary{font-size:13px;color:var(--tone,var(--accent))}
`
