export const workspaceStyle = `
.dwe.dwTerminal{scrollbar-gutter:stable;scroll-padding-block-start:100px}
.dwe.dwTerminal[data-surface=full]{height:auto;overflow:visible;scrollbar-gutter:auto;min-width:0}
.dwTerminal[data-surface=full] .dwBody :where(button,input,textarea,select,summary,[tabindex]):not(dialog *){scroll-margin-block:98px max(175px,21vh)}
.dwTerminal .dwHeading{
  display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;align-items:center;
  padding:12px 14px;margin:0;min-height:82px;box-sizing:border-box;
}
.dwTerminal .dwHeading .dwIdentity{display:contents}
.dwTerminal .dwHeading .dwBrand,.dwTerminal .dwHeading h2{grid-column:1;min-width:0}
.dwTerminal .dwHeading h2{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.dwTerminal .dwHeading small{grid-column:1/-1;display:flex;align-items:center;gap:8px;white-space:nowrap;min-width:0}
.dwTerminal .dwHeading .dwEditionStamp{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}
.dwTerminal .dwHeading .dwBranch{display:inline-block;vertical-align:bottom;overflow:hidden;text-overflow:ellipsis;max-width:calc(100% - 9em)}
.dwTerminal .dwHeading .dwHeadTools{grid-column:2;grid-row:1/3;white-space:nowrap}
.dwTerminal .dwNavigation{position:sticky;z-index:3;top:0;background:var(--ground);margin:0 0 12px;padding-top:6px}
.dwTerminal[data-surface=sidebar] .dwNavigation{top:-10px}
.dwTerminal .dwNavigation nav{
  display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;margin:0;
  background:var(--card);border:1px solid var(--edge);border-bottom:2px solid var(--ink)
}
.dwTerminal .dwNavigation nav button{
  position:relative;display:flex;align-items:center;justify-content:center;gap:8px;min-width:0;
  height:40px;font-size:14px;font-weight:560;padding:0 2px;border:none;border-radius:0;white-space:nowrap
}
.dwTerminal .dwNavigation nav button+button{border-left:1px solid var(--edge)}
.dwTerminal .dwNavigation nav svg{width:17px;height:17px;stroke:currentColor;stroke-width:1.45;fill:none}
.dwTerminal .dwNavigation nav button[data-pending=true]:after{content:'';width:6px;height:6px;background:var(--flare);transform:rotate(45deg)}
.dwTerminal .dwNavigation nav button[data-editing=true]:after{content:'';width:3px;height:12px;background:var(--flare);transform:rotate(35deg)}
.dwTerminal .dwBody .dwNavigation nav button[aria-pressed=true]{
  box-shadow:inset 0 3px var(--flare);background:var(--ink);color:var(--card);font-weight:680
}
.dwTerminal .dwNavigation nav button:focus-visible{outline-offset:-4px}
.dwTerminal .dwNavigation nav button[aria-pressed=true]:focus-visible{outline-color:var(--card)}
.dwTerminal .dwSubnav{
  min-height:42px;display:flex;gap:8px;align-items:center;white-space:nowrap;
  border-bottom:1px solid var(--edge);background:var(--ground)
}
.dwTerminal .dwPages{display:flex;gap:3px;min-width:0;overflow-x:auto;scrollbar-width:thin}
.dwTerminal .dwSubnav button{flex:none;border:none;padding:5px 10px;color:var(--mute);line-height:22px}
.dwTerminal .dwSubnav button:focus-visible{outline-offset:-2px}
.dwTerminal .dwPages [aria-pressed=true]{color:var(--accent);background:var(--tint);font-weight:680;box-shadow:inset 0 -2px var(--flare)}
.dwTerminal .dwSubnav .dwBack{display:flex;align-items:center;gap:8px;margin:0 0 0 auto;color:var(--accent);padding-inline:9px;min-width:0;max-width:32%;border-left:1px solid var(--edge)}
.dwTerminal .dwBack small,.dwTerminal .dwSubnav>small{overflow:hidden;text-overflow:ellipsis}
.dwTerminal .dwBack small:before{content:attr(data-previous)}
.dwTerminal .dwSubnav>small{padding-left:5px;min-width:0}
.dwTerminal .dwSubnav .dwWriteMode{border:1px solid var(--edge);background:var(--card);color:var(--accent);font-weight:600}
.dwTerminal .dwSubnav .dwWriteMode[aria-expanded=true]{background:var(--tint);border-color:var(--accent)}
.dwTerminal .dwContinue{max-width:740px;padding:14px;background:var(--card);border:1px solid var(--edge);border-top:2px solid var(--flare);margin:12px 0}
.dwTerminal .dwContinue .primary{padding:7px 16px}
.dwTerminal .dwReviewDecision{border-top:2px solid var(--rule);padding-top:8px;outline-offset:3px}
.dwTerminal .dwReviewDecision summary{color:var(--mark)}
.dwTerminal .dwReviewDecision .line{margin-bottom:0}
.dwTerminal .dwContinue small{display:block;color:var(--mute);opacity:1}
.dwTerminal .dwLibrary{max-width:760px}
.dwTerminal .dwWelcome,.dwTerminal .dwStart,.dwTerminal .dwShelf{padding:18px;margin:14px 0;background:var(--card);border:1px solid var(--edge);border-radius:2px}
.dwTerminal .dwLibrary h3{margin:0 0 8px}
.dwTerminal .dwWelcome{border-left:3px solid var(--flare)}
.dwTerminal .dwWelcome blockquote{font:16px/1.9 Georgia,SimSun,serif;margin:12px 0 0;background:var(--wash);border:0}
.dwTerminal .dwWelcome p{margin:0;color:var(--mute)}
.dwTerminal .dwStart>div,.dwTerminal .dwShelf button{display:flex;align-items:center;gap:10px;justify-content:space-between;flex-wrap:wrap}
.dwTerminal .dwStart>div+div{margin-top:12px}
.dwTerminal .dwStart input{flex:1;min-width:min(100%,140px)}
.dwTerminal .dwStart button{min-height:38px;padding-inline:15px}
.dwTerminal .dwShelf button,.dwTerminal .dwShelf input{display:flex;width:100%;margin-top:8px}
.dwTerminal .dwShelf button{padding:12px 0;border:none;border-top:1px solid var(--edge);text-align:left}
.dwTerminal .dwShelf button strong{font-size:15px}
.dwTerminal .dwBody .dwQueue{border:1px solid var(--edge);border-top:2px solid var(--ink);padding:0;background:var(--card);margin-bottom:12px}
.dwTerminal .dwQueue header{background:var(--wash);font-weight:650;padding:7px 12px;color:var(--mute);font-size:13px}
.dwTerminal .dwQueue[data-compact=true]>div{max-height:145px;overflow:auto}
.dwTerminal .dwBody .dwQueue button{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;text-align:left;padding:9px 12px;border:0;border-top:1px solid var(--edge);outline-offset:-3px}
.dwTerminal .dwQueue button small{flex:none;color:var(--accent)}
.dwTerminal .dwBody .dwDecide{justify-content:flex-end;gap:12px}
.dwTerminal .dwBody .dwDecide button{padding:8px 16px}
.dwTerminal .dwBody .dwEvent{padding:14px 16px;border:1px solid var(--edge);background:var(--card);border-top:0}
.dwTerminal .dwBody .dwEvent[data-selected=true]{box-shadow:inset 3px 0 var(--flare)}
.dwTerminal .dwEvent>.line{margin:3px 0}
.dwTerminal .dwEvent .dwEventTitle{border:none;font-size:16px;font-weight:620;text-align:left;padding:3px 0;width:100%}
.dwTerminal .dwEventTitle:after{content:'展开';float:right;font-size:12px;color:var(--mute);font-weight:400}
.dwTerminal .dwEventTitle[aria-expanded=true]:after{content:'收起'}
.dwTerminal .dwTopics{margin:0 0 8px;width:100%}
.dwTerminal .dwBody .dwTimelineTools{padding:8px;background:var(--card);border:1px solid var(--edge)}
.dwTerminal .dwTimelineTools select{max-width:49%;border-color:transparent}
.dwTerminal .dwBody .dwTools button,.dwTerminal .dwBody .dwTools select{border-color:transparent;background:none}
.dwTerminal .dwBody .dwBook .dwTools{border-bottom:1px solid var(--edge);padding-bottom:6px;gap:5px}
.dwTerminal .dwBody .dwBook .dwTools input{width:6.5em;text-align:center}
.dwTerminal .dwBody .dwBook.dwPaged aside .dwOutline{display:grid;max-height:clamp(104px,20vh,240px)}
@container(max-width:520px){
  .dwTerminal .dwBody .dwBook.dwPaged aside .dwOutline{max-height:112px}
}
.dwTerminal .dwBody .dwPaged .dwOutline button span{min-width:0;overflow-wrap:anywhere}
.dwTerminal .dwBody .dwPaged .dwPaper .dwTools .line{margin:0;gap:4px}
.dwTerminal .dwBody .dwPaged .dwPaper .dwTools button{padding:5px 8px}
.dwTerminal .dwTools .line{margin:0;gap:4px}
.dwTerminal .dwTools .line button{padding-inline:8px}
.dwTerminal .dwBody .dwBook .dwSelected .line{gap:6px}
.dwTerminal .dwBody .dwBook .dwSelected .line button{border:1px solid var(--edge);background:var(--card);color:var(--ink);font:500 13px/1.5 system-ui;padding:5px 9px}
.dwTerminal .dwBody .dwBook .dwSelected .line button.dwDialogueCheck{color:var(--accent);flex-basis:100%;text-align:start}
.dwTerminal .dwBody .dwBook .dwSelected .line button:is(:hover,:focus-visible){border-color:var(--accent);color:var(--accent);background:var(--tint)}
.dwTerminal :is(.dwEmpty,.dwJournal,.dwProposalHead,.dwViewSwitch,.dwCheck),.dwTerminal .dwTasks>.dwFlex{
  box-sizing:border-box;min-width:0;background:var(--card);border:1px solid var(--edge);
  border-top:2px solid var(--ink);margin:10px 0;padding:14px 16px
}
.dwTerminal :is(.dwEmpty>strong,.dwJournal header strong,.dwCheck>.dwFlex strong,.dwTasks>.dwFlex b){
  font-size:15px;line-height:1.5;letter-spacing:.035em
}
.dwTerminal :is(.dwEmpty>strong,.dwJournal header strong,.dwCheck>.dwFlex strong,.dwTasks>.dwFlex b):before{
  content:"";display:inline-block;width:4px;height:12px;background:var(--flare);margin-right:9px
}
.dwTerminal .dwEmpty>strong{display:block;margin-bottom:8px}
.dwTerminal .dwEmpty p{color:var(--mute);margin:6px 0}
.dwTerminal .dwEmpty button{margin:6px 8px 0 0}
.dwTerminal .dwNotice{border-left:3px solid var(--flare);background:var(--tint);color:var(--accent);margin:10px 0;padding:10px 14px}
.dwTerminal .dwJournal{padding:0}
.dwTerminal .dwJournal :is(article,header,.dwBeliefs),.dwTerminal .dwJournal>p{padding:12px 16px}
.dwTerminal :is(.dwJournal header,.dwViewSwitch,.dwBeliefs,.dwProposalHead,.dwTasks>.dwFlex,.dwCheck>.dwFlex,.dwEventJump){
  display:flex;align-items:center;gap:6px 12px;flex-wrap:wrap
}
.dwTerminal .dwJournal header{background:var(--wash);min-height:26px}
.dwTerminal .dwJournal header button{margin-left:auto}
.dwTerminal .dwJournal header button[aria-pressed=true]{border-color:var(--accent);color:var(--accent)}
.dwTerminal .dwJournal>*+*{border-top:1px solid var(--edge)}
.dwTerminal .dwJournal article>small:first-child,.dwTerminal .dwBeliefs button{color:var(--accent)}
.dwTerminal .dwJournal article p{white-space:pre-wrap;line-height:1.8;margin:5px 0}
.dwTerminal .dwJournal article>button+button{margin-left:6px}
.dwTerminal .dwJournal .dwLogRow{
  display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;align-items:start
}
.dwTerminal .dwLogRow>div{display:flex;align-items:baseline;gap:2px 12px;flex-wrap:wrap}
.dwTerminal .dwLogRow code{font:12px var(--mono);color:var(--mute);background:var(--wash);padding:1px 4px}
.dwTerminal .dwLogRow button{grid-area:1 / 2 / 3;border:1px solid var(--edge);color:var(--accent);align-self:center}
.dwTerminal .dwLogRow details{grid-column:1;min-width:0;padding:0;color:var(--mute);font-size:12px}
.dwTerminal .dwLogRow details small{display:block;font-family:var(--mono)}
.dwTerminal .dwViewSwitch{border-top-color:var(--flare)}
.dwTerminal .dwViewSwitch select{flex:1;min-width:min(110px,100%)}
.dwTerminal .dwBeliefs>div:not(.dwFeel){border-left:2px solid var(--edge);padding:2px 8px}
.dwTerminal .dwBeliefs .dwFeel{width:100%;margin:0;background:var(--wash);border-color:var(--org)}
.dwTerminal .dwBody .dwProposal{padding:0;border:0}
.dwTerminal .dwProposalHead{margin-top:0;gap:4px 10px;justify-content:space-between}
.dwTerminal .dwProposalHead[data-status=pending]{border-left:3px solid var(--flare)}
.dwTerminal .dwProposalHead h2{width:100%;font:680 19px/1.5 system-ui,sans-serif;letter-spacing:.025em;margin:0}
.dwTerminal .dwProposalHead button{color:var(--accent);font-size:12px;padding:4px 8px}
.dwTerminal .dwProposal>textarea{font:14px/1.75 system-ui,sans-serif;padding:12px 14px;resize:vertical}
.dwTerminal .dwProposal>details{background:var(--card);border:1px solid var(--edge);padding:10px 14px;margin-top:6px}
.dwTerminal .dwBody .dwDecide button:first-child{color:var(--danger);background:var(--card);border-color:currentColor}
.dwTerminal .dwBody .dwDecide button:first-child:hover{background:var(--danger);color:var(--card)}
.dwTerminal .dwCheck .dwItem{padding:10px 0}
.dwTerminal .dwCheck[data-selected=true]{border-left:3px solid var(--flare)}
.dwTerminal .dwCheck .dwItem:first-of-type{margin-top:8px;border-top:1px solid var(--edge)}
.dwTerminal .dwEvent>small b{font:700 13px var(--mono);color:var(--accent)}
.dwTerminal .dwEventJump button{padding:5px 8px}
.dwTerminal .dwEventJump button:last-child{margin-left:auto;color:var(--mute);background:var(--wash)}
.dwTerminal .dwBody .dwEventTitle{display:flex;align-items:center;justify-content:space-between;gap:12px}
.dwTerminal .dwEventTitle:after{flex:none}
.dwTerminal .dwBody .dwEventTitle[aria-expanded=true]{color:var(--accent)}
@container(max-width:600px){
  .dwTerminal .dwSubnav .dwBack small{display:none}
  .dwTerminal .dwSubnav .dwResume{display:none}
  .dwTerminal .dwPages{gap:1px}
  .dwTerminal .dwSubnav{gap:4px}
  .dwTerminal .dwSubnav button{padding:5px 7px}
  .dwTerminal .dwHeading>.dwOrbit{display:none}
}
@container(max-width:440px){
  .dwTerminal .dwPages .dwSpatialPrefix{display:none}
  .dwTerminal .dwNavigation nav button{font-size:13px;gap:5px;height:38px}
  .dwTerminal .dwNavigation nav svg{display:none}
  .dwTerminal .dwHeading{padding:10px 6px;gap:5px}
  .dwTerminal .dwHeading small{gap:5px}
  .dwTerminal .dwHeading h2{font-size:20px}
  .dwTerminal .dwSubnav button,.dwTerminal .dwSubnav .dwBack{padding-inline:5px}
  .dwTerminal .dwPages button{padding-inline:3px;font-size:13px}
  .dwTerminal :is(.dwEmpty,.dwJournal article,.dwJournal header,.dwBeliefs,.dwProposalHead,.dwViewSwitch,.dwCheck){padding:10px}
  .dwTerminal .dwJournal .dwLogRow{gap:5px}
  .dwTerminal .dwLogRow button{padding:5px 8px}
  .dwTerminal .dwBody .dwEvent{padding:12px}
  .dwTerminal .dwViewSwitch select{flex-basis:100%}
  .dwTerminal .dwBody .dwDecide{gap:6px}
  .dwTerminal .dwBody .dwDecide button{padding:7px 10px}
  .dwTerminal .dwStart>div>*{width:100%}
  .dwTerminal .dwLibrary :is(.dwStart,.dwWelcome,.dwShelf){padding:12px}
}
`
