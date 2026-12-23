# Stronghold Protocol · Co-op

**Setup:** Unzip the [plugin release](https://github.com/PeisongXiao/dsh-stronghold-protocol/releases/latest) on the DSH host. In DSH Web (target: `^0.3.0-rc.2`), open Plugins → Add plugin, select the local folder containing `package.json` and `cordis.patch.yml`, then enable it. Refresh the page and try **Stronghold → Just me**. No separate game server is needed.

**Optional assets:** Download [the upstream v0.4.2 full ZIP](https://github.com/sganggs/Stronghold-Protocol/releases/download/v0.4.2/Stronghold-Protocol-v0.4.2.zip) to your browser device only if you have permission to use it. Do not extract it. Import it from the seat chooser. Lite and source archives are not media packs.

Open Stronghold in this session. All three seat choices use Regulation, season 3 part 2, Alliance · Abyss (act3autochess@V3_1_1 / mode_multi_abyss). Alliance scaling uses the actual number of seats, never solo difficulty.

- Co-op: you and DSH make separate picks, purchases and placements. Switch to Chat to coordinate and return to reconnect.
- Just me: one human seat. No teammate or model calls.
- DSH practice: confirm one match for DSH alone. No open page required. You can ask to start, check progress or results, or stop in this session. Starting and stopping require confirmation. No automatic rematch.

Whenever DSH plays, decisions wake this session’s model and use quota. Only one game can run per session; practice cannot overwrite a human match.

Human decisions are untimed. DSH's cumulative decision time per round defaults to 10 minutes and can be set to 1–600 seconds. Changes apply next round. Finishing early readies the DSH seat immediately. The built-in bot covers a timed-out round only. Old replies are discarded and DSH returns next round. Stopping the game ends the match in that session. The game uses an authenticated same-origin DSH route to a loopback-only service. Matches reside in memory and end on service restart or plugin removal.

**Match logs** are available from seat selection and the game toolbar. New matches in all three modes are logged automatically. Review each seat’s shop, decisions, lineup, equipment, active bonds, enemies, leaks, LP and damage by round, or export one match as JSON. Logs are stored locally by session, separately from live play. Stopping keeps the log received so far; it is not a video or a resumable save. Ask DSH in the same session to review a match without uploading an export.

**Graphics and sound** default to original tactical icons and synthesized music and effects. Click or press a key inside the game to enable sound, then use the in-game volume controls. Original game art, recordings and voices are not bundled.

**Your full pack**: on the seat chooser, select a trusted 0.4.2 full ZIP you have permission to use. No extraction needed. Stay on this page until import completes, then start the game. Changes made from the in-game assets panel apply next time. Only supported media and data are stored in this browser. The ZIP is not uploaded and its code is not run. Allow about 1.5 GB of free space in a recent Chrome or Edge. An existing pack stays until replacement succeeds. Reimport after switching browsers or sites, or clearing site storage.

**Human roster**: skills, modules and custom squad choices are saved locally and backed up to this DSH instance. They load automatically across sessions, independently of DSH’s settings. Removing a pack keeps both roster and logs. Changes made after a match locks apply next time.

Adapted from [sganggs/Stronghold-Protocol](https://github.com/sganggs/Stronghold-Protocol) 0.4.2 frontend, server and base data (8c3c6696), licensed GPL-3.0-or-later. Source, license and notices are included.

Unofficial and non-commercial. Game data and media are not GPL-licensed. See [the installation guide](https://github.com/PeisongXiao/dsh-stronghold-protocol#readme).
