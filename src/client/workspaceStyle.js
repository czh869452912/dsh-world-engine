export const workspaceStyle = `
.dwe.dwTerminal{scrollbar-gutter:stable;scroll-padding-block-start:100px}
.dwTerminal .dwHeading{padding:12px;margin-bottom:0;min-height:88px;box-sizing:border-box}
.dwTerminal .dwIdentity{max-width:calc(100% - 88px)}
.dwTerminal .dwHeading h2{font-size:21px;line-height:1.3;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;margin:4px 0}
.dwTerminal .dwHeading small{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dwTerminal .dwHeading small span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.dwTerminal .dwOrbit{width:33%;right:12%;opacity:.68}
.dwTerminal .dwNavigation{position:sticky;z-index:3;top:-10px;background:var(--ground);margin:0 0 12px;padding-top:8px}
.dwTerminal .dwNavigation nav{margin:0;background:var(--card);border:1px solid var(--edge);border-radius:6px}
.dwTerminal .dwNavigation nav button{font-size:14px;font-weight:500;padding:8px 2px;border:none}
.dwTerminal .dwNavigation nav button[aria-pressed=true]{box-shadow:inset 0 -2px var(--flare);font-weight:650}
.dwTerminal .dwSubnav{min-height:40px;display:flex;gap:5px;align-items:center;border-bottom:1px solid var(--edge)}
.dwTerminal .dwSubnav button{border:none;padding:5px 9px;color:var(--mute)}
.dwTerminal .dwSubnav [aria-pressed=true]{color:var(--accent);background:none;font-weight:650}
.dwTerminal .dwSubnav .dwBack{margin:0 0 0 auto;color:var(--accent)}
.dwTerminal .dwSubnav small{padding-left:5px}
.dwTerminal .dwSubnav .dwWriteMode{border:1px solid var(--edge);background:var(--card);color:var(--accent);font-weight:600}
.dwTerminal .dwContinue{max-width:740px;padding:14px;background:var(--card);border:1px solid var(--edge);border-top:2px solid var(--flare);margin:12px 0}
.dwTerminal .dwContinue .dwFlex{flex-wrap:wrap;gap:6px}
.dwTerminal .dwContinue .dwModes button{padding:6px 10px}
.dwTerminal .dwContinue p{margin:8px 0}
.dwTerminal .dwContinue textarea{font:14px/1.7 system-ui;resize:vertical}
.dwTerminal .dwContinue .primary{display:block;margin-top:10px;padding:7px 16px}
.dwTerminal .dwContinue small{display:block;color:var(--mute);opacity:1}
.dwTerminal .dwLibrary{max-width:760px}
.dwTerminal .dwWelcome,.dwTerminal .dwStart,.dwTerminal .dwShelf{padding:18px;margin:14px 0;background:var(--card);border:1px solid var(--edge);border-radius:6px}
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
.dwTerminal .dwBody .dwQueue button{display:block;width:100%;text-align:left;padding:12px;background:var(--card);margin-bottom:5px}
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
.dwTerminal .dwTools .line{margin:0;gap:4px}
.dwTerminal .dwTools .line button{padding-inline:8px}
.dwTerminal .dwBody .dwBook .dwSelected .line{gap:6px}
.dwTerminal .dwBody .dwBook .dwSelected .line button{border:1px solid var(--edge);background:var(--card);color:var(--ink);font:500 13px/1.5 system-ui;padding:5px 9px}
.dwTerminal .dwBody .dwBook .dwSelected .line button:is(:hover,:focus-visible){border-color:var(--accent);color:var(--accent);background:var(--tint)}
@container(max-width:440px){
  .dwTerminal .dwNavigation nav button{font-size:13px}
  .dwTerminal .dwSubnav button{padding:5px 6px}
  .dwTerminal .dwOrbit{display:none}
  .dwTerminal .dwHeading .dwIdentity{max-width:calc(100% - 70px)}
  .dwTerminal .dwHeading{padding:10px 4px}
  .dwTerminal .dwStart>div>*{width:100%}
  .dwTerminal .dwLibrary :is(.dwStart,.dwWelcome,.dwShelf){padding:12px}
}
`
