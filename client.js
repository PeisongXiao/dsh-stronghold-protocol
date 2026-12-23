window.__ModuleLoader__.load({
  id:'dsh-stronghold-protocol',
  factory(require) {
    const {createElement:h, memo, useState, useEffect, useLayoutEffect, useMemo, useCallback, useRef} = require('react');
    const NS = 'dsh-stronghold-protocol';
    const base = '/dsh-stronghold-protocol';
    const gameDocument = "<!doctype html>\n<html lang=\"zh-CN\">\n<head>\n    <base href=\"__BASE__\">\n    <meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'self'; connect-src 'self' __SOCKET_ORIGIN__; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; worker-src 'self' blob:; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; media-src 'self' blob:; object-src 'none'; frame-src 'none'; form-action 'none'\">\n    <script>// This code runs in the bundled game's Window, never the Harness page.\n(() => {\n  const id = '__SESSION__';\n  const token = '__GAMEKEY__';\n  const prefix = 'dsh-stronghold-protocol:' + id + ':';\n  window.__spNamespace = prefix;\n  window.__spSocket = '__SOCKET_ORIGIN__/dsh-stronghold-protocol/ws?key=' + token;\n  window.__spBinding = { id, token };\n  if (window.BroadcastChannel) {\n    window.BroadcastChannel = class extends BroadcastChannel {\n      constructor(name) { super(prefix + name); }\n    };\n  }\n})();\n</script>\n  <meta charset=\"utf-8\" />\n  <!-- A landscape game: no page zoom (iOS additionally needs the gesture handling of js/ui/device.js), full-bleed behind\n       notches (viewport-fit=cover; css/devices.css keeps the HUD inside the safe area). -->\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover\" />\n  <meta name=\"theme-color\" content=\"#0c0f0e\" />\n  <meta name=\"color-scheme\" content=\"dark\" />\n  <meta name=\"format-detection\" content=\"telephone=no\" />\n  <!-- \"Add to Home Screen\" (iOS / Android) opens full screen without browser bars -->\n  <meta name=\"mobile-web-app-capable\" content=\"yes\" />\n  <meta name=\"apple-mobile-web-app-capable\" content=\"yes\" />\n  <meta name=\"apple-mobile-web-app-status-bar-style\" content=\"black-translucent\" />\n  <meta name=\"apple-mobile-web-app-title\" content=\"卫戍协议\" />\n  <meta name=\"description\" content=\"卫戍协议：盟约 · 网页联机复刻（非官方同人作品）\" />\n  <title>卫戍协议：盟约 · STRONGHOLD PROTOCOL</title>\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/theme.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/components.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/title.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/lobby.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/room.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/game.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/match-popups.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/protocol-boot.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/boss-plates.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/game-shop.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/game-reghud.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/game-shop-canvas.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/game-panels.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/bond.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/briefing.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/diy-check.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/draft.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/result.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/settle.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/guide.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/loadout.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/stats.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/sweep.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/protocol-db.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/screens/theme.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/emotes.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/devices.css\" />\n  <link rel=\"stylesheet\" href=\"/dsh-stronghold-protocol/game/css/ui-theme.css\" />\n\n  <script type=\"importmap\">\n    { \"imports\": { \"preact\": \"/dsh-stronghold-protocol/game/vendor/preact.module.js\", \"preact/hooks\": \"/dsh-stronghold-protocol/game/vendor/hooks.module.js\", \"htm\": \"/dsh-stronghold-protocol/game/vendor/htm.module.js\" } }\n  </script>\n  <link rel=\"modulepreload\" href=\"/dsh-stronghold-protocol/game/vendor/preact.module.js\" />\n  <link rel=\"modulepreload\" href=\"/dsh-stronghold-protocol/game/vendor/hooks.module.js\" />\n  <link rel=\"modulepreload\" href=\"/dsh-stronghold-protocol/game/vendor/htm.module.js\" />\n  <link rel=\"modulepreload\" href=\"/dsh-stronghold-protocol/game/js/main.js\" />\n  <!-- Battlefield renderer libs (classic scripts, injected by js/render/app.js when a match view mounts): warm the cache\n       at low priority so entering the match doesn't wait on ~800 KB of script. -->\n  <link rel=\"prefetch\" href=\"/dsh-stronghold-protocol/game/vendor/pixi.min.js\" as=\"script\" />\n  <link rel=\"prefetch\" href=\"/dsh-stronghold-protocol/game/vendor/pixi-spine.js\" as=\"script\" />\n</head>\n<body>\n  <div id=\"app\"></div>\n\n  <div id=\"boot\" class=\"boot\" aria-hidden=\"true\">\n    <div class=\"boot__inner\">\n      <div class=\"boot__hex\"></div>\n      <div class=\"boot__text\">STRONGHOLD PROTOCOL</div>\n      <div id=\"boot-err\" class=\"boot__err\"></div>\n    </div>\n  </div>\n\n  <div class=\"rotate-hint\" role=\"alert\">\n    <div class=\"rotate-hint__phone\"></div>\n    <div class=\"rotate-hint__title\">请将设备横屏</div>\n    <div>卫戍协议：盟约 需要横屏显示以获得完整体验</div>\n    <button type=\"button\" hidden class=\"btn btn--secondary btn--sm rotate-hint__pwa\" id=\"rotate-hint-pwa\">添加到桌面</button>\n    <div class=\"rotate-hint__micro\">ROTATE DEVICE</div>\n  </div>\n\n  <noscript><p style=\"color:#c3cbc7;text-align:center;padding:40px\">需要启用 JavaScript 才能运行本游戏。</p></noscript>\n\n  <script src=\"/dsh-stronghold-protocol/game/js/boot.js\"></script>\n  <script type=\"module\" src=\"/dsh-stronghold-protocol/pack/start.js\" id=\"sp-main\"></script>\n  <script nomodule src=\"/dsh-stronghold-protocol/game/js/bootLegacy.js\"></script>\n\n</body>\n</html>\n";
    const zh = {
      media:'资源包',builtin:'内置战术图标',pack:'本地完整包',mediaCheck:'正在检查本地资源…',mediaReady:'已导入，之后自动加载。',
      mediaHelp:'可直接使用内置图标。要使用自己的素材，选择可信的 0.4.2 完整 ZIP，无需解压。只在此浏览器保存，不上传。',
      mediaPrefs:'技能、模组和自选编队会自动保存，重开时恢复。',mediaNext:'本局画面不会切换，更改在下次打开游戏时生效。',
      mediaOpen:'导入完整包',mediaReplace:'更换 ZIP',mediaClear:'清除资源',mediaConfirm:'清除本浏览器的游戏素材？将恢复内置图标，保留干员配置和日志。',
      mediaRemove:'确认清除',mediaDone:'已清除本地包，下次打开使用内置图标。',mediaReading:'正在核对 ZIP…',mediaWriting:'正在保存',mediaFinishing:'正在完成保存…',mediaClearing:'正在清除…',
      mediaWait:'请勿刷新、切换会话或离开此页。',mediaStopping:'正在取消…',mediaStopped:'已取消，原有资源不变。',mediaCount:'个文件',mediaClose:'收起资源包',
      mediaInterrupted:'上次导入中断，请核对下方状态，必要时重新选择 ZIP。',mediaNow:'本局使用',mediaLater:'下次打开',
      mediaVersion:'素材版本不匹配，请使用 0.4.2 完整 ZIP。',mediaLite:'缺少素材，请选择完整 ZIP，不要选精简包或更新包。',
      mediaInvalid:'ZIP 目录检查未通过，请确认下载已完成，且没有重新打包。',mediaQuota:'浏览器空间不足。请腾出空间再试，旧包未替换。',
      mediaManifest:'资源清单检查未通过，请确认选择的是 0.4.2 完整 ZIP。',mediaUnpack:'解压或校验失败，请确认文件已下载完整。',
      mediaArchive:'不支持分卷、加密或特殊压缩的 ZIP。请选择未经修改的完整包。',
      mediaFormat:'未能识别素材格式，无需重新下载。请在「资源包」中查看并反馈文件名。',mediaEntry:'包内文件',
      mediaBusy:'另一个页面正在处理资源，请稍后重试。',mediaStorage:'无法访问本地资源，请允许网站存储并重试。仍可使用内置图标。',
      mediaUnsupported:'请使用支持本地存储与解压的新版 Chrome 或 Edge。',mediaCatalog:'无法读取版本清单，请检查连接后重试。',
      builtinFallback:'本地资源加载失败，本局使用内置图标。',local:'干员配置暂时仅保存在此浏览器。',unsaved:'干员配置保存失败，请检查浏览器存储与连接。',
      tab:'卫戍协议', full:'全屏', exit:'退出全屏', close:'关闭服务', yes:'结束对局', no:'取消',
      confirm:'关闭本会话的游戏服务？当前对局无法恢复，已保存的日志会保留。', start:'启动游戏', failed:'无法连接本会话的游戏服务。',
      retry:'重试', loading:'正在连接同盟…', unavailable:'唤醒失败', waiting:'待命', thinking:'决策中',
      ready:'已准备', fallback:'本回合由内置 AI 接管', lobby:'大厅', seconds:'秒', round:'回合',
      budget:'DSH 每回合决策时间', note:'每回合默认 10 分钟（1–600 秒），仅累计 DSH 的决策时间，下回合生效。真人不限时。',
      hint:'开局将唤醒当前会话的 DSH 并使用模型额度。切到聊天不会结束对局。',
      coop:'双人合作',solo:'仅我自己',practice:'仅 DSH 练习',human:'真人单席',ended:'已结束',
      version:'卫戍协议：规程 · 第三期下半',mode:'同盟 · 终极模拟',
      coopInfo:'你和 DSH 各带一支队伍，在聊天中商量阵容。开始模拟后使用当前会话模型额度。',
      soloInfo:'独自开同盟。不加入 AI，不唤醒模型，真人不限时。',
      practiceInfo:'DSH 单席练习一局，无需你在线。会持续使用当前会话模型额度，结束后不会再开。',
      choose:'选择席位',authorize:'确认让 DSH 练一局',soloHint:'真人独自开局 · 不调用模型 · 操作不限时',
      startPractice:'开始一局练习',background:'可切回聊天或关闭页面。练习按本局进度自动进行，不会续局。',
      won:'模拟成功',lost:'模拟失败',fault:'练习中断',formation:'场上阵容',level:'商店等级',hp:'目标生命',passed:'通过回合',
      phase:'当前阶段',kills:'击杀',leaks:'漏怪',dmg:'总伤害',return:'返回选择',
      INFO_CHECK:'确认信息',BAND_DRAFT:'选择策略',CUSTOM_CHECK:'自选编队',PREP:'备战',SP_DRAFT:'选择机变',COMBAT:'作战',BATTLE_CHECK:'战前确认',SETTLE:'结算',RESULT:'结束',
      ROUND_START:'回合开始',UNITE:'联防',FINAL_ASSAULT:'最终攻势',HIDDEN_CORE:'隐秘核心',bossDamage:'领袖伤害',
      save:'保存', invalid:'请输入 1 到 600 之间的整数。', connection:'服务连接中断', owner:'仅会话所有者可用。',
      logs:'对局日志',backGame:'返回游戏',history:'本会话历史',reloadLogs:'刷新日志',exportLog:'导出整局 JSON',
      logNote:'本会话的对局自动记录。查看日志不会暂停游戏。',liveNote:'每 5 秒检查更新',
      logLoading:'正在读取日志…',logEmpty:'本会话还没有对局日志。',logFailed:'未能读取最新日志，请刷新重试。',
      logUnsaved:'日志暂未写入磁盘，建议先导出 JSON。',logPartial:'部分记录缺失。',exportFailed:'未能导出日志。',
      live:'进行中',interrupted:'已中断',lastEntry:'记录至',matchInfo:'本局信息',seed:'种子',boss:'领袖',map:'地图',
      disabled:'禁用盟约',banned:'禁用干员',hiddenWon:'隐秘核心已通过',hiddenSeen:'已进入隐秘核心',
      you:'你',seat:'席位',both:'双方',latestRound:'最新回合',noRounds:'暂无回合记录。',noSeat:'该席位本回合暂无记录。',
      none:'无',actions:'商店与操作',firstShop:'备战初始商店',openShop:'回合开始时的商店',before:'操作前',after:'操作后',
      gold:'资金',free:'免费刷新',upgrade:'升级费用',frozen:'已锁定',unfrozen:'未锁定',sold:'已售',emptySlot:'空位',
      offers:'奖励',gained:'获得',removed:'移除',options:'可选项',buy:'购买',sell:'出售',refresh:'刷新',freeze:'锁店',
      levelUp:'升级商店',command:'指令',move:'调整站位',equip:'装备',unequip:'卸下',destroy:'销毁',art:'使用技艺',
      reward:'领取奖励',choice:'选择',readyAction:'准备状态',commandChoice:'指令选择',
      slot:'号位',freeRoll:'免费',paidRoll:'付费',unready:'取消就绪',coinUnit:'金',allLeaks:'实际漏过',
      lineup:'战前阵容与装备',atReady:'就绪',atStart:'开战',atEnd:'战后',operator:'干员',position:'位置',items:'装备',hand:'整备区',temp:'暂存区',
      bonds:'已激活盟约',layers:'层',noStack:'不叠层',inactive:'未激活',activeTotal:'激活总层数',bondNote:'各阶段显示计数与层数；— 表示无记录。',
      waves:'出怪',preview:'预告',actual:'实际出怪',upper:'上路',lower:'下路',bounty:'悬赏',fly:'飞行',synthetic:'异常结算，未记录实际出怪。',
      through:'联防后穿透',teamLp:'团队 LP',locked:'全队锁定层数',overtime:'超时扣除 LP',bossHp:'领袖生命',
      debit:'计扣 LP',coins:'下回合新增资金',counted:'计入漏怪',exempt:'不计入漏怪',unknown:'未标记',combatStats:'作战统计',heal:'治疗',taken:'承伤',
    };
    const en = {
      media:'Assets',builtin:'Built-in tactical icons',pack:'Local full pack',mediaCheck:'Checking local assets…',mediaReady:'Imported. Loads automatically next time.',
      mediaHelp:'Play with the built-in icons or select your own trusted, unmodified 0.4.2 full ZIP. No extraction or upload. Stored only in this browser.',
      mediaPrefs:'Skills, modules and custom squads are saved and restored automatically.',mediaNext:'Changes apply next time you open the game, not during this match.',
      mediaOpen:'Import full ZIP',mediaReplace:'Replace ZIP',mediaClear:'Clear assets',mediaConfirm:'Clear local assets from this browser? This restores built-in icons and keeps loadouts and logs.',
      mediaRemove:'Confirm removal',mediaDone:'Local pack cleared. Built-in icons will load next time.',mediaReading:'Checking ZIP…',mediaWriting:'Saving',mediaFinishing:'Finishing…',mediaClearing:'Clearing…',
      mediaWait:'Stay here without reloading or switching sessions.',mediaStopping:'Cancelling…',mediaStopped:'Cancelled. Assets unchanged.',mediaCount:'files',mediaClose:'Close assets',
      mediaInterrupted:'Import interrupted. Check the current assets and select the ZIP again if needed.',mediaNow:'In use',mediaLater:'Next launch',
      mediaVersion:'Version mismatch. Select the full 0.4.2 ZIP.',mediaLite:'Missing assets. Select a full ZIP, not a lite or update package.',
      mediaInvalid:'ZIP directory check failed. Check that the download finished and was not repacked.',mediaQuota:'Not enough browser space. Free space and retry. Existing assets were not replaced.',
      mediaManifest:'Asset manifest check failed. Select the full 0.4.2 ZIP.',mediaUnpack:'Decompression or integrity check failed. Check that the download finished.',
      mediaArchive:'Split, encrypted or nonstandard ZIPs are not supported. Select the original full ZIP.',
      mediaFormat:'Unrecognized asset format. Report the filename shown in Assets. No need to download again.',mediaEntry:'Archive entry',
      mediaBusy:'Another tab is updating assets. Try again shortly.',mediaStorage:'Local assets unavailable. Allow site storage and retry. Built-in icons are still available.',
      mediaUnsupported:'Use a recent Chrome or Edge browser with local storage and decompression.',mediaCatalog:'Cannot load the catalogue. Check your connection and retry.',
      builtinFallback:'Local pack unavailable. Using built-in icons this time.',local:'Loadout backup unavailable. Changes are local to this browser.',unsaved:'Cannot save loadouts. Check site storage and connectivity.',
      tab:'Stronghold',full:'Fullscreen',exit:'Exit fullscreen',close:'Stop service',yes:'End game',no:'Cancel',
      confirm:'Stop this session’s game service? The match cannot be resumed. Saved logs will remain.',start:'Start game',failed:'Could not connect to this session’s game.',
      retry:'Retry',loading:'Connecting to your team…',unavailable:'Wake failed',waiting:'Standing by',thinking:'Deciding',
      ready:'Ready',fallback:'Built-in AI for this round',lobby:'Lobby',seconds:'s',round:'Round',
      budget:'DSH’s decision time per round',note:'Default: 10 minutes (1–600 seconds). Only DSH’s decisions count, from next round. No human time limit.',
      hint:'Starting a match wakes DSH in this session and uses model quota. Switching to Chat keeps the match.',
      coop:'Co-op',solo:'Just me',practice:'DSH practice',human:'Human only',ended:'Ended',
      version:'Stronghold Protocol: Regulation · Season 3, Part 2',mode:'Alliance · Abyss',
      coopInfo:'You and DSH each lead a squad. Coordinate in Chat. Playing uses this session’s model quota.',
      soloInfo:'Play alone in Alliance. No AI, no model calls and no time limit on your moves.',
      practiceInfo:'DSH plays one match alone, even with the page closed. Uses this session’s model quota until the match ends. No automatic replay.',
      choose:'Select seats',authorize:'Confirm one practice match',soloHint:'Human only · No model calls · Untimed moves',
      startPractice:'Start one practice match',background:'You can return to Chat or close this page. No new match will start automatically.',
      won:'Victory',lost:'Defeat',fault:'Practice interrupted',formation:'Lineup',level:'Shop level',hp:'Life',passed:'Rounds cleared',phase:'Phase',
      kills:'Kills',leaks:'Leaks',dmg:'Damage',return:'Back to seats',
      INFO_CHECK:'Briefing',BAND_DRAFT:'Strategy',CUSTOM_CHECK:'Squad',PREP:'Preparation',SP_DRAFT:'Draft',COMBAT:'Battle',BATTLE_CHECK:'Ready check',SETTLE:'Settlement',RESULT:'Result',
      ROUND_START:'Round start',UNITE:'Joint defense',FINAL_ASSAULT:'Final assault',HIDDEN_CORE:'Hidden core',bossDamage:'Boss damage',
      save:'Save',invalid:'Enter a whole number from 1 to 600.',connection:'Connection interrupted',owner:'Session owner only.',
      logs:'Match logs',backGame:'Back to game',history:'This session',reloadLogs:'Refresh logs',exportLog:'Export full match JSON',
      logNote:'Matches in this session are logged automatically. Viewing logs does not pause play.',liveNote:'Checks every 5 seconds',
      logLoading:'Loading logs…',logEmpty:'No match logs in this session yet.',logFailed:'Could not load the latest logs. Refresh to retry.',
      logUnsaved:'Logs have not been saved to disk. Export the JSON now to keep a copy.',logPartial:'Some entries are missing.',exportFailed:'Could not export the log.',
      live:'Live',interrupted:'Interrupted',lastEntry:'Logged through',matchInfo:'Match details',seed:'Seed',boss:'Boss',map:'Map',
      disabled:'Disabled bonds',banned:'Banned operators',hiddenWon:'Hidden core cleared',hiddenSeen:'Hidden core reached',
      you:'You',seat:'Seat',both:'Both seats',latestRound:'Latest round',noRounds:'No rounds logged yet.',noSeat:'No entries for this seat this round.',
      none:'None',actions:'Shop & actions',firstShop:'Initial preparation shop',openShop:'Shop at round start',before:'Before',after:'After',
      gold:'Funds',free:'Free refreshes',upgrade:'Upgrade cost',frozen:'Locked',unfrozen:'Unlocked',sold:'Sold',emptySlot:'Empty',
      offers:'Rewards',gained:'Gained',removed:'Removed',options:'Options',buy:'Buy',sell:'Sell',refresh:'Refresh',freeze:'Shop lock',
      levelUp:'Upgrade shop',command:'Command',move:'Reposition',equip:'Equip',unequip:'Unequip',destroy:'Destroy',art:'Use Arts',
      reward:'Claim reward',choice:'Pick',readyAction:'Ready state',commandChoice:'Command choice',
      slot:'Slot',freeRoll:'Free',paidRoll:'Paid',unready:'Not ready',coinUnit:'gold',allLeaks:'All escapes',
      lineup:'Pre-battle lineup & gear',atReady:'Ready',atStart:'Battle start',atEnd:'After battle',operator:'Operator',position:'Position',items:'Gear',hand:'Reserve',temp:'Temporary',
      bonds:'Active bonds',layers:'layers',noStack:'No stacking',inactive:'Inactive',activeTotal:'Active layers',bondNote:'Each stage shows count and layers. A dash means no record.',
      waves:'Spawns',preview:'Preview',actual:'Actual spawns',upper:'Upper',lower:'Lower',bounty:'Bounty',fly:'Flying',synthetic:'Abnormal settlement. Actual spawns not recorded.',
      through:'Through joint defense',teamLp:'Team LP',locked:'Team layers locked',overtime:'Overtime LP cost',bossHp:'Boss HP',
      debit:'LP charged',coins:'Additional funds next round',counted:'Counted leaks',exempt:'Excluded leaks',unknown:'Unmarked',combatStats:'Battle stats',heal:'Healing',taken:'Taken',
    };
    const style = `
      .spProtocol { isolation:isolate; box-sizing:border-box; height:100%; width:100%; min-height:0; min-width:0;
        --sp-hover:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,var(--dsw-alias-bg-layer-1));
        position:relative; display:flex; flex-direction:column; overflow:hidden; color:var(--dsw-alias-label-primary);
        background:var(--dsw-alias-bg-layer-1); padding:0 0 calc(var(--dsh-composer-height,0px) + 8px); border:0; margin:0; }
      .spProtocol:fullscreen,.spProtocol.sp-wide {padding:0; height:100dvh; width:100vw; inset:0; position:fixed;}
      .spProtocol .sp-stage {flex:1; display:flex; align-items:center; justify-content:center; min-height:0; min-width:0; position:relative; overflow:hidden;}
      .spProtocol iframe {border:0;display:block;width:100%;height:100%;max-width:none;max-height:none;}
      .spProtocol .sp-row {min-height:38px; flex:none; display:flex; gap:6px; flex-wrap:wrap; align-items:center;
        padding:4px 10px; font-size:13px; border-bottom:1px solid var(--dsw-alias-border-l2); }
      .spProtocol .sp-status {display:inline-flex; align-items:center; gap:7px; margin-inline-end:auto; font-variant-numeric:tabular-nums;}
      .spProtocol .sp-dot {border-radius:50%; width:7px; height:7px; background:var(--dsw-alias-state-success-primary,currentColor);}
      .spProtocol .sp-dim {color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.5;}
      .spProtocol button,.spProtocol input {font:inherit; color:inherit; background:transparent; border:1px solid transparent;
        border-radius:7px; padding:5px 8px; line-height:18px;}
      .spProtocol button {cursor:pointer; white-space:nowrap; display:inline-flex; align-items:center; gap:5px;}
      .spProtocol button:hover,.spProtocol button[aria-expanded=true] {background:var(--sp-hover);}
      .spProtocol input,.spProtocol .sp-action {border-color:var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);}
      .spProtocol .sp-message {display:flex; flex-direction:column; gap:14px; align-items:center; text-align:center; font-size:14px; padding:24px;}
      .spProtocol .sp-sheet {position:absolute; inset:8px 8px auto auto; box-sizing:border-box; max-width:calc(100% - 16px); width:324px;
        background:var(--dsw-alias-bg-layer-1); border:1px solid var(--dsw-alias-border-l2); border-radius:12px; padding:16px;
        display:grid; gap:12px; z-index:1; font-size:13px; max-height:calc(100% - 16px); overflow:auto; }
      .spProtocol .sp-controls {display:flex;gap:6px; align-items:center; justify-content:flex-end;}
      .spProtocol .sp-controls input {width:68px;}
      .spProtocol .sp-pane {width:min(100%,560px); max-height:100%; overflow:auto; box-sizing:border-box; padding:24px; font-size:14px; line-height:1.6;}
      .spProtocol .sp-pane h2 {margin:3px 0 20px; font-size:23px; font-weight:600; letter-spacing:-.5px;}
      .spProtocol .sp-choice {display:flex; width:100%; border:1px solid var(--dsw-alias-border-l2); border-radius:12px; padding:15px; margin:10px 0;
        text-align:start; white-space:normal; justify-content:space-between; gap:16px;}
      .spProtocol .sp-choice:first-of-type {background:var(--dsw-alias-bg-layer-2);}
      .spProtocol .sp-choice span {display:block; margin-top:4px;}
      .spProtocol .sp-choice svg {flex:none;}
      .spProtocol .sp-choice:hover {background:var(--sp-hover);}
      .spProtocol .sp-assets {border-top:1px solid var(--dsw-alias-border-l2);padding-top:12px;margin-top:16px;font-size:13px;overflow-wrap:anywhere;}
      .spProtocol .sp-art {display:flex;align-items:center;gap:2px;}
      .spProtocol .sp-art img {display:block;width:27px;height:27px;border-radius:6px;}
      .spProtocol .sp-assets button,.spProtocol .sp-pack button {white-space:normal;}
      .spProtocol .sp-pack {font-size:13px;line-height:1.55;overflow-wrap:anywhere;}
      .spProtocol .sp-pack progress {display:block;width:100%;height:8px;accent-color:var(--dsw-alias-brand-primary);}
      .spProtocol .sp-pack [role=alert] {color:var(--dsw-alias-state-error-primary);}
      .spProtocol button:focus-visible {outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px;}
      .spProtocol button:disabled {cursor:default;color:var(--dsw-alias-label-secondary);opacity:.65;}
      .spProtocol .sp-stats {display:grid; grid-template-columns:repeat(auto-fit,minmax(100px,1fr)); gap:10px; margin:22px 0;}
      .spProtocol .sp-stats > div {background:var(--dsw-alias-bg-layer-2); border:1px solid var(--dsw-alias-border-l2); border-radius:9px; padding:10px;}
      .spProtocol .sp-stats b {display:block; font-size:17px; font-weight:500; font-variant-numeric:tabular-nums;}
      .spProtocol .sp-screen {position:absolute;inset:0;display:flex;align-items:center;justify-content:center;}
      .spProtocol .sp-obscured {visibility:hidden;pointer-events:none;}
      .spProtocol .sp-flex {display:flex;align-items:center;gap:6px 12px;flex-wrap:wrap;}
      .spProtocol .sp-push {margin-inline-end:auto;}
      .spProtocol .sp-open-log {border-color:var(--dsw-alias-border-l2);font-size:13px;}
      .spProtocol .sp-open-log svg {color:var(--dsw-alias-brand-primary);}
      .spProtocol .sp-journal {position:absolute;inset:0;display:flex;flex-direction:column;background:var(--dsw-alias-bg-layer-1);
        font-size:13px;line-height:1.6;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;user-select:text;}
      .spProtocol .sp-journal :is(button,select,summary):focus-visible,.spProtocol .sp-open-log:focus-visible {outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px;}
      .spProtocol .sp-log-head {padding:6px 10px;flex:none;border-bottom:1px solid var(--dsw-alias-border-l2);}
      .spProtocol .sp-log-head h2 {margin:0 auto 0 0;font-size:15px;}
      .spProtocol .sp-log-scroll {flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;}
      .spProtocol .sp-log-body {box-sizing:border-box;width:min(100%,1000px);margin:auto;padding:12px clamp(10px,3%,24px) 24px;}
      .spProtocol .sp-stack {display:grid;grid-template-columns:minmax(0,1fr);gap:10px;}
      .spProtocol .sp-journal :is(h3,h4) {margin:0;font-size:14px;font-weight:600;}
      .spProtocol .sp-journal h4 {font-size:13px;}
      .spProtocol .sp-journal label {display:flex;align-items:center;gap:8px;min-width:0;max-width:100%;white-space:nowrap;}
      .spProtocol .sp-journal select {min-width:0;max-width:100%;background:var(--dsw-alias-bg-layer-1);color:inherit;padding:5px;
        font:inherit;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;cursor:pointer;text-overflow:ellipsis;}
      .spProtocol .sp-history {flex:1 1 300px;}
      .spProtocol .sp-history select {flex:1;}
      .spProtocol .sp-soft {padding:9px 12px;background:var(--dsw-alias-bg-layer-2);border-radius:8px;}
      .spProtocol .sp-alert {color:var(--dsw-alias-state-warn-primary);}
      .spProtocol .sp-journal [role=alert] {color:var(--dsw-alias-state-error-primary);}
      .spProtocol .sp-journal summary {display:list-item;cursor:pointer;padding:5px 0;}
      .spProtocol .sp-journal summary:hover {background:var(--sp-hover);}
      .spProtocol .sp-journal summary::marker {color:var(--dsw-alias-label-secondary);}
      .spProtocol .sp-log-section {border-top:1px solid var(--dsw-alias-border-l2);padding:12px 0 4px;}
      .spProtocol .sp-log-grid {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,370px),1fr));align-items:start;gap:12px;}
      .spProtocol .sp-log-card {border:1px solid var(--dsw-alias-border-l2);border-radius:9px;padding:10px;min-width:0;gap:7px;}
      .spProtocol .sp-events details {border-bottom:1px solid var(--dsw-alias-border-l1);}
      .spProtocol .sp-events summary {padding-block:7px;}
      .spProtocol .sp-events summary > * {margin-inline-end:9px;}
      .spProtocol .sp-events details[open] {padding-bottom:10px;}
      .spProtocol .sp-slots {display:grid;gap:3px;grid-template-columns:repeat(auto-fit,minmax(min(100%,115px),1fr));}
      .spProtocol .sp-slots > span {padding:4px 7px;background:var(--dsw-alias-bg-layer-1);border-radius:4px;}
      .spProtocol .sp-table {max-width:100%;overflow:auto;}
      .spProtocol .sp-journal table {width:100%;border-collapse:collapse;font:inherit;color:inherit;text-align:start;}
      .spProtocol .sp-journal :is(th,td) {padding:5px 6px;text-align:start;vertical-align:top;border-bottom:1px solid var(--dsw-alias-border-l1);}
      .spProtocol .sp-journal th {font-size:12px;color:var(--dsw-alias-label-secondary);font-weight:500;background:var(--dsw-alias-bg-layer-2);}
      .spProtocol .sp-journal tr:last-child td {border-bottom:0;}
      .spProtocol .sp-numeric td:not(:first-child) {white-space:nowrap;text-align:end;}
      .spProtocol .sp-numeric th:not(:first-child) {text-align:end;}
    `;
    const icon = (d) => h('svg',{width:15,height:15,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d}));
    function renderDocument(id, key) {
      if (!/^[a-zA-Z0-9_.:-]{1,160}$/.test(id) || !/^[a-f0-9]{48}$/.test(key)) throw Error('Invalid game binding');
      return gameDocument.replaceAll('__BASE__',location.origin+base+'/game/')
        .replaceAll('__SOCKET_ORIGIN__',location.origin.replace(/^http/,'ws'))
        .replaceAll('__GAMEKEY__',key).replaceAll('__SESSION__',id);
    }
    return {inject:['slots','locale'],apply(ctx) {
      ctx.effect(()=>ctx.locale.register(NS,{zh,en}));
      const t = ctx.locale.bind(NS);
      const list = a=>Array.isArray(a)?a:[];
      const entries = a=>list(a).filter(Boolean);
      const text = v=>typeof v==='string' && v || (Number.isFinite(v)?String(v):'—');
      const label = k=>Object.hasOwn(zh,k)?t(k):text(k);
      const number = n=>Number.isFinite(n)?n.toLocaleString():'—';
      const names = a=>Array.isArray(a)?a.map(text).join(' · ')||t('none'):'—';
      const dim = (...children)=>h('span',{className:'sp-dim'},...children);
      const flex = (...children)=>h('div',{className:'sp-flex'},...children);
      const info = (key,value)=>h('span',null,dim(label(key),' '),value??'—');
      const change = (a,b)=>`${text(a)} → ${text(b)}`;
      const table = (columns,rows,numeric=false)=>h('div',{className:'sp-table'},
        h('table',{className:numeric?'sp-numeric':''},
          h('thead',null,h('tr',null,...columns.map(k=>h('th',{key:k,scope:'col'},label(k))))),
          h('tbody',null,...rows.map((row,i)=>h('tr',{key:i},...row.map((cell,j)=>h('td',{key:j},cell)))))));

      function shop(title,s) {
        return h('div',{className:'sp-soft sp-stack'},
          flex(h('strong',null,title),info('gold',text(s?.gold)),info('level',text(s?.level)),
            s?.upgrade!=null && info('upgrade',text(s.upgrade)),info('free',text(s?.free)),
            typeof s?.frozen==='boolean' && dim(t(s.frozen?'frozen':'unfrozen'))),
          !Array.isArray(s?.shop) ? '—' : !s.shop.length ? t('none') : h('div',{className:'sp-slots'},
            ...s.shop.map((slot,i)=>h('span',{key:i},dim(`${i+1} · `),slot ? text(slot.name) : t('emptySlot'),
              slot && h('br'),slot && dim(slot.sold?t('sold'):`${t('gold')} ${text(slot.price)}`,slot.frozen && ` · ${t('frozen')}`)))),
          list(s?.reward).length>0 && info('offers',names(s.reward)));
      }
      function actionDetail(a,options) {
        if (a.type==='freeze' && a.after) return t(a.after.frozen?'frozen':'unfrozen');
        const args=a.args;
        if (!args) return text(a.detail);
        const slot=`${t('slot')} ${args.slot}`;
        switch (a.type) {
          case 'buy': return `${text(a.before?.shop?.[args.slot-1]?.name)} · ${slot}`;
          case 'ready': return t(args.ready?'atReady':'unready');
          case 'refresh': return `${t(args.free?'freeRoll':'paidRoll')} · #${args.index}`;
          case 'move': return `${args.unit} → ${t(args.area==='temp'?'temp':'hand')} ${args.slot}`;
          case 'commandChoice': return slot;
          case 'reward': case 'choice': return options[args.slot-1] || slot;
          default: return text(a.detail);
        }
      }
      // Keep long rounds compact: only mount the two full shop grids for expanded actions.
      function Action({a,who,clock}) {
        const [expanded,setExpanded] = useState(false);
        const options=a.args?.choices?.map(c=>c.coin?`${c.name} · ${c.coin} ${t('coinUnit')}`:c.name) ?? list(a.options);
        return h('details',{onToggle:e=>setExpanded(e.currentTarget.open)},
          h('summary',null,dim(clock(a.at)),h('strong',null,who,' · ',label(a.type==='ready'?'readyAction':a.type)),
            a.detail && h('span',null,actionDetail(a,options)),(a.before||a.after) && dim(t('gold'),' ',change(a.before?.gold,a.after?.gold))),
          expanded && h('div',{className:'sp-stack'},
            options.length>0 && info('options',names(options)),
            list(a.gained).length>0 && info('gained',names(a.gained)),
            list(a.removed).length>0 && info('removed',names(a.removed)),
            h('div',{className:'sp-log-grid'},shop(t('before'),a.before),shop(t('after'),a.after))));
      }

      const arrows = {LEFT:'←',RIGHT:'→',UP:'↑',DOWN:'↓'};
      const unit = p=>(p.elite?'★ ':'')+text(p.name)+(p.uid!=null?` #${text(p.uid)}`:'')+(p.skill!=null?` · S${text(p.skill)}`:'');
      function lineup(p) {
        // An in-progress round may only have a ready snapshot. Never label it as the battle start.
        const s=p.pre??p.ready;
        if (!s) return '—';
        const reserve = items=>Array.isArray(items)?names(entries(items).map(x=>unit(x)+(list(x.items).length?` (${names(x.items)})`:''))):'—';
        return h('div',{className:'sp-stack'},dim(t(p.pre?'atStart':'atReady')),
          !Array.isArray(s.board) ? '—' : !s.board.length ? t('none') : table(['operator','position','items'],entries(s.board).map(x=>[
            unit(x),`(${text(x.row)}, ${text(x.col)}) ${arrows[x.dir]??''}`,names(x.items)])),
          info('hand',reserve(s.hand)),info('temp',reserve(s.temp)));
      }
      function bonds(p) {
        const phases=[p.ready,p.pre,p.post];
        const all=new Set(phases.flatMap(s=>entries(s?.bonds).map(b=>b.name)));
        const cell=(s,name)=>{
          if (!Array.isArray(s?.bonds)) return '—';
          const b=entries(s.bonds).find(item=>item.name===name);
          if (!b) return dim(t('inactive'));
          return h('span',null,dim(`×${text(b.count)} · `),b.layers===null?t('noStack'):`${text(b.layers)} ${t('layers')}`);
        };
        return table(['bonds','atReady','atStart','atEnd'],[
          ...Array.from(all,name=>[text(name),...phases.map(s=>cell(s,name))]),
          [h('strong',null,t('activeTotal')),...phases.map(s=>h('strong',null,text(s?.layers)))],
        ]);
      }
      function enemies(items) {
        if (!Array.isArray(items)) return '—';
        return names(entries(items).map(x=>[x.gate && label(x.gate),x.tag && label(x.tag),x.fly && t('fly'),
          `${text(x.name)} ×${text(x.count)}`].filter(Boolean).join(' ')));
      }
      function waves(round,fields,who) {
        const b=round.boss;
        return h('section',{className:'sp-stack sp-log-section'},h('h3',null,t('waves')),
          b && h('div',{className:'sp-soft sp-flex'},h('strong',null,text(b.name)),
            info('bossHp',`${number(b.hp)} / ${number(b.maxHp)}`),info('teamLp',change(b.teamBefore,b.teamAfter)),
            b.locked!=null && info('locked',text(b.locked)),b.overtime!=null && info('overtime',text(b.overtime))),
          round.unite && info('through',text(round.unite.through)),
          !fields.length ? '—' : h('div',{className:'sp-log-grid'},...fields.map((field,i)=>
            h('article',{key:i,className:'sp-log-card sp-stack'},
              flex(h('h4',null,label(({normal:'COMBAT',unite:'UNITE',boss:'FINAL_ASSAULT',hidden:'HIDDEN_CORE'})[field.kind]),
                ' · ',names(list(field.seats).map(who))),Number.isFinite(field.seconds) && dim(`${number(field.seconds)} ${t('seconds')}`)),
              info('preview',enemies(field.preview)),field.synthetic?dim(t('synthetic')):info('actual',enemies(field.actual))))));
      }
      const countedLeaks = r=>Array.isArray(r.leaks)?entries(r.leaks).filter(x=>x.counted!==false).length:'—';
      function results(r) {
        if (!r) return '—';
        const leaks = [true,false,undefined].map((flag,i)=>{
          const totals=new Map();
          for (const leak of entries(r.leaks)) if (leak.counted===flag) totals.set(leak.name,(totals.get(leak.name)??0)+1);
          return totals.size>0 && info(['counted','exempt','unknown'][i],names(Array.from(totals,([name,n])=>`${text(name)} ×${n}`)));
        });
        return h('div',{className:'sp-stack'},
          flex(info('kills',number(r.killed)),info('leaks',countedLeaks(r)),
            Array.isArray(r.leaks) && r.leaks.length!==countedLeaks(r) && info('allLeaks',r.leaks.length),info('dmg',number(r.damage)),
            r.debit!=null && info('debit',number(r.debit)),r.coins!=null && info('coins',number(r.coins)),
            r.bossDamage!=null && info('bossDamage',number(r.bossDamage))),...leaks,
          list(r.stats).length>0 && table(['operator','dmg','kills','heal','taken'],entries(r.stats).map(x=>[
            unit(x),number(x.damage),number(x.kills),number(x.heal),number(x.taken)]),true),
          r.unite && h('div',{className:'sp-log-section sp-stack'},h('h4',null,t('UNITE')),results(r.unite)));
      }
      function RoundLog({round,seat,who,clock}) {
        const shown = n=>!seat || String(n)===seat;
        const players=entries(round.players).filter(p=>shown(p.seat));
        const actions=entries(round.actions).filter(a=>shown(a.seat)).sort((a,b)=>a.at-b.at);
        const fields=entries(round.fields).filter(f=>!seat || list(f.seats).some(shown));
        const perSeat = render=>h('div',{className:'sp-log-grid'},...players.map(p=>
          h('article',{key:p.seat,className:'sp-log-card sp-stack'},h('h4',null,who(p.seat)),render(p))));
        if (!players.length && !actions.length && !fields.length) return dim(t('noSeat'));
        return h('div',{className:'sp-stack'},
          ...players.map(p=>flex(h('strong',null,who(p.seat)),
            !round.boss && info('LP',change(p.pre?.lp??p.ready?.lp??p.prep?.lp??p.open?.lp,p.post?.lp)),
            p.result && info('leaks',countedLeaks(p.result)),
            p.result && info('dmg',number(p.result.damage)),p.result?.bossDamage!=null && info('bossDamage',number(p.result.bossDamage)))),
          h('details',{className:'sp-log-section',open:true},
            h('summary',null,h('strong',null,t('actions')),Array.isArray(round.actions) && dim(` · ${actions.length}`)),
            h('div',{className:'sp-events'},
              ...players.map(p=>h('details',{key:`shop-${p.seat}`},h('summary',null,who(p.seat),' · ',t(p.prep?'firstShop':'openShop')),
                shop(t('before'),p.prep??p.open))),
              ...actions.map((a,i)=>h(Action,{key:`${i}-${a.at}`,a,who:who(a.seat),clock})))),
          h('section',{className:'sp-stack sp-log-section'},h('h3',null,t('lineup')),perSeat(lineup)),
          h('section',{className:'sp-stack sp-log-section'},h('h3',null,t('bonds')),dim(t('bondNote')),perSeat(bonds)),
          waves(round,fields,who),
          h('section',{className:'sp-stack sp-log-section'},h('h3',null,t('combatStats')),perSeat(p=>results(p.result))));
      }

      function MatchLog({match:m,stamp,clock}) {
        const [n,pick]=useState('');
        const [seat,filter]=useState('');
        const rounds=entries(m.rounds), latest=rounds.at(-1);
        const round=rounds.find(r=>String(r.n)===n)??latest;
        const players=entries(m.players);
        const who=s=>{
          const player=players.find(p=>p.seat===s);
          return player?.bot===true?'DSH':player?.bot===false?t('you'):`${t('seat')} ${text(s)}`;
        };
        return h('div',{className:'sp-stack'},
          m.partial && h('div',{className:'sp-alert'},t('logPartial')),
          h('div',{className:'sp-soft'},
            flex(h('strong',null,label(m.party),' · ',label(m.status),m.round>0 && ` · R${text(m.round)}`),
              info('map',text(m.stage)),m.boss && info('boss',text(m.boss)),m.hiddenReached && t(m.hiddenCleared?'hiddenWon':'hiddenSeen')),
            flex(...players.map(p=>info(who(p.seat),text(p.band))),m.status==='live' && dim(t('liveNote')),dim(t('lastEntry'),' ',stamp(m.updated))),
            h('details',null,h('summary',null,t('matchInfo')),
              flex(info('seed',text(m.seed)),text(m.version)),h('div',null,info('disabled',names(m.disabled))),h('div',null,info('banned',names(m.banned))))),
          !round ? dim(t('noRounds')) : flex(
            h('label',null,t('round'),h('select',{value:n,onChange:e=>pick(e.target.value)},
              h('option',{value:''},`${t('latestRound')} · R${text(latest.n)}`),
              ...rounds.map(r=>h('option',{key:r.n,value:String(r.n)},`R${text(r.n)}`)))),
            players.length>1 && h('label',null,t('seat'),h('select',{value:seat,onChange:e=>filter(e.target.value)},
              h('option',{value:''},t('both')),...players.map(p=>h('option',{key:p.seat,value:String(p.seat)},who(p.seat)))))),
          round && h(RoundLog,{key:`${round.n}:${seat}`,round,seat,who,clock}));
      }

      // One serialized list → detail chain per open journal. A manual refresh or
      // history change cancels it; background updates leave the reader in place.
      function useJournal(request) {
        const [selection,select]=useState('');
        const [revision,reload]=useState(0);
        const [data,publish]=useState({matches:[],loading:true});
        const selected=rows=>rows.find(r=>r.id===selection)??rows[0];
        useEffect(()=>{
          const ctrl=new AbortController(), {signal}=ctrl;
          let {matches,match,warning}=data, timer;
          async function read(force) {
            let error;
            try {
              const index=await request('logs',null,signal);
              if (signal.aborted) return;
              if (!Array.isArray(index?.matches) || index.matches.some(m=>!m || !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(m.id))) throw Error('Invalid log index');
              matches=index.matches;
              warning=index.warning;
              const row=selected(matches);
              if (row?.id!==match?.id) match=null;
              if (row && (force || !match || match.updated!==row.updated || match.status!==row.status)) {
                const detail=await request('logs/'+row.id,null,signal);
                if (signal.aborted) return;
                if (detail?.match?.id!==row.id) throw Error('Invalid match log');
                match=detail.match;
                warning ||= detail.warning;
              }
            } catch (e) {
              error=e.status===403?'owner':'logFailed';
              if (error==='owner') { matches=[]; match=null; warning=false; }
            }
            if (signal.aborted) return;
            publish({matches,match,warning,error});
            if (selected(matches)?.status==='live' && error!=='owner') timer=setTimeout(()=>read(false),5000);
          }
          publish(prev=>({...prev,loading:true,error:null}));
          read(true);
          return ()=>{ctrl.abort();clearTimeout(timer);};
        },[request,selection,revision]);
        const row=selected(data.matches);
        return {...data,row,match:data.match?.id===row?.id?data.match:null,select,refresh:()=>reload(r=>r+1)};
      }

      const Journal = memo(function Journal({request,show,backLabel,locale}) {
        const {matches,row,match,warning,error,loading,select,refresh}=useJournal(request);
        const [exportError,setExportError]=useState(null);
        const [stamp,clock]=useMemo(()=>[true,false].map(full=>{
          const fmt=new Intl.DateTimeFormat(locale,{dateStyle:full?'short':undefined,timeStyle:'medium',hour12:false});
          return ms=>Number.isFinite(ms) && Math.abs(ms)<=8.64e15?fmt.format(ms):'—';
        }),[locale]);
        function download() {
          let url;
          try {
            url=URL.createObjectURL(new Blob([JSON.stringify(match,null,2)],{type:'application/json;charset=utf-8'}));
            const a=document.createElement('a');
            a.href=url; a.download=`stronghold-${match.id}.json`; a.click();
            setExportError(null);
          } catch { setExportError(match.id); }
          finally { if (url) setTimeout(()=>URL.revokeObjectURL(url),1000); }
        }
        return h('section',{className:'sp-journal','aria-label':t('logs')},
          h('div',{className:'sp-log-head sp-flex'},
            h('button',{type:'button',autoFocus:true,className:'sp-action',onClick:()=>show('')},icon('M20 12H4m7-7-7 7 7 7'),backLabel),
            h('h2',null,t('logs')),
            h('button',{type:'button',onClick:refresh,disabled:!!loading,'aria-label':t('reloadLogs'),title:t('reloadLogs')},
              icon('M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5'),t('refresh'))),
          h('div',{className:'sp-log-scroll'},h('div',{className:'sp-log-body sp-stack'},
            dim(t('logNote')),
            loading && h('div',{role:'status'},t('logLoading')),
            error && h('div',{role:'alert'},t(error)),
            warning && h('div',{role:'status',className:'sp-alert'},t('logUnsaved')),
            !loading && !error && !row && h('div',{className:'sp-message'},t('logEmpty')),
            row && flex(h('label',{className:'sp-history'},t('history'),
              h('select',{value:row.id,onChange:e=>select(e.target.value)},...matches.map(m=>h('option',{key:m.id,value:m.id},
                [stamp(m.started),label(m.party),label(m.status),m.round>0 && `R${text(m.round)}`,m.stage].filter(Boolean).join(' · '))))),
              match && h('button',{type:'button',className:'sp-action',onClick:download},icon('M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5'),t('exportLog'))),
            exportError && exportError===match?.id && h('div',{role:'alert'},t('exportFailed')),
            match && h(MatchLog,{key:match.id,match,stamp,clock}))));
      });

      const mediaError={version:'mediaVersion',lite:'mediaLite',directory:'mediaInvalid',archive:'mediaArchive',manifest:'mediaManifest',unpack:'mediaUnpack',format:'mediaFormat',corrupt:'mediaInvalid',zip:'mediaInvalid',quota:'mediaQuota',unsupported:'mediaUnsupported',busy:'mediaBusy',catalog:'mediaCatalog'};
      const sizeText=bytes=>`${(bytes/1048576).toFixed(1)} MiB`;
      const importMarker=NS+':importing';
      const packMessage=({job,progress:p,cancelling,notice})=>job==='status'?'mediaCheck':job==='clear'?'mediaClearing':cancelling?'mediaStopping':job==='import'?!p?'mediaReading':p.done===p.total?'mediaFinishing':'mediaWriting':notice;
      function usePack() {
        const task=useRef(null),activeJob=useRef('');
        const [status,set]=useState({job:'status'});
        const run=useCallback((job,file)=>{
          // Native pickers may fire focus before change. A selection always
          // preempts a background check, never another write.
          if (task.current) {
            if (activeJob.current!=='status' || job==='status') return;
            const stale=task.current; task.current=null; stale.terminate();
          }
          activeJob.current=job;
          let interrupted=false;
          try {
            if (job==='import') sessionStorage.setItem(importMarker,'1');
            if (job==='status') interrupted=sessionStorage.getItem(importMarker)==='1';
          } catch {}
          if (job!=='status') set(old=>({record:old.record,job}));
          let worker;
          const finish=data=>{
            if (worker && task.current!==worker) return;
            worker?.terminate(); task.current=null;
            if (job==='import' || interrupted) try { sessionStorage.removeItem(importMarker); } catch {}
            if (data.error) {
              const cancelled=data.error==='cancelled';
              set(old=>({record:old.record,notice:cancelled?'mediaStopped':mediaError[data.step]||mediaError[data.error]||'mediaStorage',entry:data.entry,error:!cancelled,write:job!=='status'}));
            } else if (job==='status') set(old=>old.write && old.record?.saved===data.result?.saved ? old :
              {record:data.result,notice:interrupted?'mediaInterrupted':'',write:interrupted});
            else set({record:data.result,notice:job==='import'?'mediaReady':'mediaDone',write:true});
          };
          try {
            task.current=worker=new Worker(base+'/pack/worker.js',{type:'module'});
            worker.onmessage=({data})=>{
              if (task.current!==worker) return;
              if (data.progress) set(old=>({...old,progress:data.progress})); else finish(data);
            };
            worker.onerror=worker.onmessageerror=()=>finish({error:'storage'});
            worker.postMessage({action:job,file});
          } catch { finish({error:'unsupported'}); }
        },[]);
        useEffect(()=>{
          run('status');
          const refresh=()=>{if (!task.current) run('status');};
          window.addEventListener('focus',refresh);
          return ()=>{window.removeEventListener('focus',refresh);task.current?.terminate();task.current=null;};
        },[run]);
        const cancel=()=>{ task.current?.postMessage({action:'cancel'}); set(old=>({...old,cancelling:true})); };
        return {...status,run,cancel,busy:status.job==='import'||status.job==='clear'};
      }

      function Assets({pack,current,close,active}) {
        const file=useRef(null),dismiss=useRef(null);
        const [confirm,ask]=useState(false);
        const {record,job,progress:p,notice,cancelling}=pack;
        useLayoutEffect(()=>{if(current) dismiss.current?.focus({preventScroll:true});},[current]);
        const say=packMessage(pack);
        return h('div',{className:current?'sp-sheet sp-pack':'sp-assets sp-pack sp-stack','aria-label':t('media'),role:'region'},
          flex(!record && h('div',{className:'sp-art','aria-hidden':true},...[0,1,2].map(i=>h('img',{key:i,alt:'',src:base+'/pack/sample-'+i+'.svg'}))),
            h('strong',{className:'sp-push'},t(current?'mediaLater':'media'),' · ',t(record?'pack':'builtin')),
            current && h('button',{type:'button',ref:dismiss,onClick:close,'aria-label':t('mediaClose')},icon('M6 6l12 12M18 6L6 18'))),
          record && dim(`${number(record.count)} ${t('mediaCount')} · ${sizeText(record.bytes)}`),
          current && active && dim(t('mediaNow'),' · ',t(active==='pack'?'pack':'builtin')),
          current && h('span',{className:'sp-alert'},t('mediaNext')),
          !pack.busy && !confirm && dim(t('mediaHelp')),
          h('input',{ref:file,hidden:true,type:'file',accept:'.zip,application/zip','aria-label':t('mediaOpen'),onChange:e=>{
            const picked=e.target.files?.[0]; e.target.value=''; if(picked) pack.run('import',picked);
          }}),
          say && h('div',{role:pack.error?'alert':'status'},t(say),p && ` · ${Math.floor(100*p.done/p.total)}%`,
            pack.entry && h('div',null,t('mediaEntry'),' · ',h('code',{style:{userSelect:'text'}},pack.entry))),
          pack.busy && h('progress',{max:p?.total,value:p?.done,'aria-label':t(say)}),
          pack.busy ? flex(dim(t('mediaWait')),job==='import' && h('button',{type:'button',className:'sp-action',disabled:cancelling||!!p&&p.done===p.total,onClick:pack.cancel},t('no'))) :
          confirm && record ? h('div',{className:'sp-stack'},t('mediaConfirm'),flex(
            h('button',{type:'button',className:'sp-action',onClick:()=>ask(false)},t('no')),
            h('button',{type:'button',disabled:!!job,onClick:()=>{ask(false);pack.run('clear');}},t('mediaRemove')))) :
          flex(h('button',{type:'button',disabled:!!job,className:'sp-action',onClick:()=>file.current?.click()},icon('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5'),t(record?'mediaReplace':'mediaOpen')),
            record && h('button',{type:'button',disabled:!!job,onClick:()=>ask(true)},t('mediaClear'))),
          !current && dim(t('mediaPrefs')));
      }

      function Game({id}) {
        const root = useRef(null);
        const frame=useRef(null),mediaButton=useRef(null);
        const pack=usePack();
        const [notice,signalState]=useState({});
        const screen = useRef(null), logTrigger = useRef(null), wasReading = useRef(false);
        const [state,set] = useState(null);
        const [attempt,retry] = useState(1);
        const [sheet,show] = useState('');
        const [wide,expand] = useState(false);
        const [error,warn] = useState('');
        const [draft,edit] = useState('');
        const [pending,setPending] = useState(false);
        const life = useRef();
        const key = state?.key;
        const party = state?.party;
        const reading = sheet==='logs';
        const doc = useMemo(()=>key && party!=='practice' ? renderDocument(id,key) : null,[id,key,party]);
        useLayoutEffect(()=>{
          signalState({});
          if (!doc) return;
          const receive=e=>{
            if (e.source!==frame.current?.contentWindow || e.origin!==location.origin || e.data?.type!=='spProtocol:state') return;
            const status=e.data.status;
            if (['builtin','pack','builtinFallback'].includes(status)) signalState(old=>({...old,active:status}));
            if (['local','unsaved','saved'].includes(status)) signalState(old=>({...old,backup:status==='saved'?'':status}));
          };
          window.addEventListener('message',receive);
          return ()=>window.removeEventListener('message',receive);
        },[doc]);
        const storageKey = NS+':seconds:'+id;
        function preference() {
          try {
            const n = Number(localStorage.getItem(storageKey));
            if (Number.isInteger(n) && n >= 1 && n <= 600) return n;
          } catch {}
          return 600;
        }
        const request = useCallback(async (action, seconds, signal=life.current.signal, mode)=>{
          const headers = {'x-sp-session':id};
          if (mode) headers['x-sp-mode'] = mode;
          if (mode==='practice') headers['x-sp-consent'] = 'one-match';
          if (key) headers['x-sp-key'] = key;
          if (seconds != null) headers['x-sp-seconds'] = String(seconds);
          const res = await fetch(base+'/'+action,{method:'POST',credentials:'same-origin',cache:'no-store',redirect:'error',headers,signal});
          if (!res.ok) throw Object.assign(Error('Service unavailable'),{status:res.status});
          return res.json();
        },[id,key]);
        // Keep the game frame mounted at its original size, but out of the tab
        // order (including its own browsing context) while reading the log.
        useLayoutEffect(()=>{
          screen.current.inert=reading;
          if (wasReading.current && !sheet) logTrigger.current?.focus({preventScroll:true});
          wasReading.current=reading;
        },[sheet]);
        useEffect(()=>{
          const ctrl = life.current = new AbortController();
          let timer;
          const {signal} = ctrl;
          if (attempt) {
            warn('');
            request('current',null,signal).then(g=>{ if (!signal.aborted) set(g); },e=>{
              if (!signal.aborted) warn(e.status === 403 ? 'owner' : 'failed');
            });
          }
          const node = root.current;
          const check = () => expand(document.fullscreenElement === node || node.hasAttribute('popover'));
          document.addEventListener('fullscreenchange',check);
          return ()=>{
            ctrl.abort();clearTimeout(timer);
            document.removeEventListener('fullscreenchange',check);
            leaveWide(node);
          };
        },[id,attempt]);
        useEffect(()=>{
          if (!state || pending || state.result) return;
          const ctrl = new AbortController();
          let timer;
          async function poll() {
            try {
              const result = await request('current',null,ctrl.signal);
              if (ctrl.signal.aborted) return;
              if (result.key !== key) show(prev=>prev==='logs'?prev:'');
              set(last=>last?.key===key ? result : last);
              warn(prev=>prev==='connection' ? '' : prev);
            } catch {
              if (!ctrl.signal.aborted) warn('connection');
            }
            if (!ctrl.signal.aborted) timer = setTimeout(poll,key?1000:4000);
          }
          timer = setTimeout(poll,1000);
          return ()=>{ ctrl.abort();clearTimeout(timer); };
        },[id,key,pending,!!state,!!state?.result]);
        function leaveWide(node) {
          if (node.hasAttribute('popover')) { node.removeAttribute('popover'); expand(false); }
          if (document.fullscreenElement === node) document.exitFullscreen().catch(()=>{});
        }
        async function fullscreen() {
          const node = root.current;
          if (wide) return leaveWide(node);
          try { await node.requestFullscreen(); }
          catch {
            if (!node.isConnected || !node.showPopover) return;
            node.setAttribute('popover','manual');
            node.showPopover(); expand(true);
          }
        }
        async function save(e) {
          e.preventDefault();
          const seconds = Number(draft);
          if (!Number.isInteger(seconds) || seconds<1 || seconds>600) return warn('invalid');
          try {
            const g = await request('budget',seconds);
            if (life.current.signal.aborted) return;
            set(g); show(''); warn('');
            try { localStorage.setItem(storageKey,String(seconds)); } catch {}
          } catch { warn('connection'); }
        }
        async function launch(mode) {
          if (pending || key) return;
          setPending(true); show(''); warn('');
          const {signal} = life.current;
          try {
            const result = await request('open',preference(),signal,mode);
            if (!signal.aborted) set(result);
          } catch(e) { if (!signal.aborted) warn(e.status===403?'owner':'failed'); }
          finally { if (!signal.aborted) setPending(false); }
        }
        async function stop() {
          try {
            await request('stop');
            if (life.current.signal.aborted) return;
            set({status:'closed'}); show(''); warn('');
          } catch { warn('connection'); }
        }
        const relaunch = ()=>{ set(null); show(''); warn(''); retry(n=>n+1); };
        const button = (label,run,props={},glyph) => h('button',{type:'button',onClick:run,...props},glyph, label);
        const logButton = button(t('logs'),()=>show(reading?'':'logs'),{
          ref:logTrigger,className:'sp-action sp-open-log','aria-expanded':reading,
        },icon('M5 3h14v18H5zM3 7h4M3 12h4M3 17h4M11 8h5M11 12h5M11 16h3'));
        const escape = e=>{
          if (e.key!=='Escape' || e.defaultPrevented) return;
          if (sheet) { e.stopPropagation(); if(sheet==='pack') closeMedia(); else show(''); }
          else leaveWide(root.current);
        };
        const cancel = button(t('no'),()=>{ show('');warn(''); });
        const budgetPanel = h('form',{className:'sp-sheet',onSubmit:save},
          h('strong',null,t('budget')),h('div',{className:'sp-dim'},t('note')),
          error && h('span',{role:'alert'},t(error)),
          h('div',{className:'sp-controls'},h('input',{type:'number','aria-label':t('budget'),required:true,step:1,min:1,max:600,value:draft,onChange:e=>edit(e.target.value)}),t('seconds'),cancel,h('button',{type:'submit',className:'sp-action'},t('save'))));
        const stopPanel = h('div',{className:'sp-sheet',role:'alertdialog','aria-label':t('close')},
          t('confirm'),h('div',{className:'sp-controls'},cancel,button(t('yes'),stop,{className:'sp-action'})));
        const practicePanel = h('div',{className:'sp-sheet',role:'alertdialog','aria-label':t('authorize')},
          h('strong',null,t('authorize')),t('practiceInfo'),`${t('budget')} · ${preference()} s`,
          h('div',{className:'sp-controls'},cancel,button(t('startPractice'),()=>launch('practice'),{className:'sp-action'})));
        const closeMedia=()=>{show('');mediaButton.current?.focus({preventScroll:true});};
        const chooser = () => h('div',{className:'sp-pane','aria-label':t('choose')},
          flex(h('div',{className:'sp-dim sp-push'},t('version')),logButton),h('h2',null,t('mode')),
          ...['coop','solo','practice'].map(mode=>h('button',{key:mode,type:'button',className:'sp-choice',disabled:pending||pack.busy,
            'aria-label':t(mode),onClick:()=>mode==='practice'?show('practice'):launch(mode)},
            h('div',null,h('strong',null,t(mode)),h('span',{className:'sp-dim'},t(mode+'Info'))),icon('M9 5l7 7-7 7'))),
          h(Assets,{pack}));
        const report = () => {
          const v = state.view ?? {}, r = state.result;
          const stats = r ? [['passed',r.roundsPassed],['kills',r.stats?.kills],['leaks',r.stats?.leaks],['dmg',r.stats?.dmgDealt],['bossDamage',r.stats?.bossDamage]]
            : [['round',v.round],['phase',v.phase && t(v.phase)],['hp',v.lp],['level',v.shopLevel]];
          return h('div',{className:'sp-pane'},h('div',{className:'sp-dim'},t('mode')+' · '+t('practice')),
            h('h2',null,r ? t(typeof r.victory==='boolean' ? (r.victory?'won':'lost') : 'fault') : t(state.status)),
            h('div',{className:'sp-stats'},...stats.map(([k,value])=>h('div',{key:k},h('span',{className:'sp-dim'},t(k)),h('b',null,value??'—')))),
            h('div',{className:'sp-dim'},t('formation')),h('p',null,v.lineup?.map(p=>(p.golden?'★ ':'')+p.name).join(' · ')||'—'),
            r ? button(t('return'),stop,{className:'sp-action'}) : h('div',{className:'sp-dim'},t('background')));
        };
        return h('section',{ref:root,className:'spProtocol'+(wide?' sp-wide':''),'aria-label':t('tab'),onKeyDown:escape},
          h('style',null,style),
          key && h('div',{className:'sp-row'},
            h('div',{className:'sp-status',title:t(party+'Info')},h('span',{className:'sp-dot'}),h('strong',null,party==='coop'?'DSH':t(party)),
              h('span',{className:'sp-dim'},t(state.status),state.status==='thinking' ? ` · ${Math.ceil(state.left/1000)} s` : '')),
            error==='connection' && button(t('retry'),relaunch,{title:t(error)}),
            doc && button(t('media'),()=>sheet==='pack'?closeMedia():show('pack'),
              {ref:mediaButton,title:t(notice.active||'media'),'aria-expanded':sheet==='pack',className:pack.error?'sp-alert':undefined},icon('M3 4h18v16H3zM3 16l6-6 5 5 3-3 4 4M15 8h1')),
            party!=='solo' && !state.result && button(`${state.seconds} s`,()=>{edit(String(state.seconds));show(sheet==='budget'?'':'budget');},{title:t('budget'),'aria-label':t('budget'),'aria-expanded':sheet==='budget'},icon('M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z')),
            logButton,
            button(t(wide?'exit':'full'),fullscreen,{},icon('M4 9V4h5M15 4h5v5M4 15v5h5M20 15v5h-5')),
            button(null,()=>show(sheet==='stop'?'':'stop'),{'aria-label':t('close'),title:t('close'),'aria-expanded':sheet==='stop'},icon('M12 2v9M6 5a9 9 0 1 0 12 0'))),
          (reading||doc&&sheet!=='pack') && (pack.busy||pack.write) && h('div',{role:'status',className:'sp-flex sp-dim',style:{padding:'2px 12px'}},
            h('span',{className:pack.error?'sp-alert':''},t(packMessage(pack)),pack.progress?` · ${Math.floor(100*pack.progress.done/pack.progress.total)}%`:'',pack.busy?' '+t('mediaWait'):''),
            button(t('media'),()=>show(doc?'pack':''),{className:'sp-action'})),
          doc && (notice.backup || notice.active==='builtinFallback') && h('div',{role:'status',className:'sp-dim sp-alert',style:{padding:'3px 12px'}},
            [notice.backup,notice.active==='builtinFallback'?'builtinFallback':''].filter(Boolean).map(k=>t(k)).join(' ')),
          h('div',{className:'sp-stage'},
            h('div',{ref:screen,className:'sp-screen'+(reading?' sp-obscured':'')},
              doc ? h('iframe',{key,ref:frame,srcDoc:doc,allow:'fullscreen; autoplay',title:t('tab'),referrerPolicy:'no-referrer'}) :
              party==='practice' ? report() : state && !error && !pending ? chooser() :
                h('div',{className:'sp-message'},error?t(error):t('loading'),error && button(t('retry'),relaunch,{className:'sp-action'}))),
            reading ? h(Journal,{request,show,backLabel:t(key?'backGame':'return'),locale:ctx.locale.getLocale().active}) :
              sheet==='pack' && doc ? h(Assets,{pack,current:true,active:notice.active,close:closeMedia}) :
              sheet==='stop' ? stopPanel : sheet==='budget' ? budgetPanel : sheet==='practice' ? practicePanel : null),
          doc && !wide && state.round == null && h('div',{className:'sp-dim',style:{padding:'5px 12px'}},t(party==='solo'?'soloHint':'hint')));
      }
      // A Session change is a hard boundary: no paint with another Session's
      // capability, outstanding action or game frame, even for a single render.
      function View({sessionId}) { return sessionId ? h(Game,{id:sessionId,key:sessionId}) : null; }
      ctx.slots.inject('conversation.view',()=>ctx.slots.register({
        name:'conversation.view',id:NS+':game',order:14,locale:NS,label:()=>t('tab'),
      },View));
    }};
  },
});
