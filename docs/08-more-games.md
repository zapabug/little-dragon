# 08 — More games (napplets)

A napplet is one self-contained HTML game (NIP-5D). Little Dragon runs it in a sandbox: three of Zapa's own come
with the app, and a parent can find and add others from the public listings. Agreed with Zapa on 2026-12-29.

## Playing one

| ID | Rule |
| --- | --- |
| NAP-01 | A napplet runs in a frame that may only run scripts. It has no network, can't open or read the app around it and can't navigate away. The host (`@kehto/shell`) gives it one thing: `storage`, for its own saves. If it breaks the frame's rules the host removes it and the child goes back. |
| NAP-02 | It plays offline, always: its HTML is in the app or kept on the device. |
| NAP-03 | Built in: Number Pods (Thinking), Duck Duck Duel and Winnie Golf (Games). Their files are copies of `~/Work/napplets/*/dist/index.html` (`tools/napplets/copy.sh`). |
| NAP-04 | A fifth area on the home screen, "Jogos" / "Games", holds the napplets that aren't a learning game, and every game a parent added. It is hidden when it is empty (BEH-19). |
| NAP-05 | Napplets have their own rules: scores, losing and written menus are fine (MIS-01). They have no level, no sets and give no stars. |
| NAP-06 | Game switches (PAR-11), learn first (BEH-18) and time played (BEH-17) work for them. They never open the waiting games, because the app can't tell when a round ends. An added game starts as one that waits; the parent can change it. The time counts while the game is open and visible: the app can't see touches inside the sandbox. |
| NAP-07 | The sleepy dragon (BEH-10) covers a napplet when the time is up; there is no set to wait for. The game stays loaded underneath, hidden, and "A little longer" goes back to the same moment in it. |
| NAP-08 | Sound off (PAR-07) also silences napplets. |
| NAP-09 | A game's saves belong to the game (its author and name), not to a version, so an update keeps them. "Erase all data" erases them and every added game. |
| NAP-17 | Full screen (Zapa, 2026-12-29): a button in the bar above a napplet hides the bar, so the game gets the whole screen. The choice is kept per game. A small tab at the top brings the bar back, and Android's back still leaves the game. |
| NAP-18 | On Android a swipe in from the left or right edge goes back one screen, also from a game in full screen (Zapa, 2026-12-29: "swipe for back"). On the home screen this swipe does nothing, so a child doesn't leave the app by accident; Android's own back does leave it. |

## Finding more (Parent Zone)

| ID | Rule |
| --- | --- |
| NAP-10 | "Find more games" is in the Parent Zone only. It reads all napplet listings (kind 35129) from several relays and shows picture, title, description and author key. Entries labelled as games come first, then the ones that ask for nothing more than the app gives, then the newest. |
| NAP-11 | Searching happens on the device, in the title, description and labels: what a parent types is not sent anywhere. |
| NAP-12 | Only entries with a valid signature are shown. One that asks for more than storage can be added too, with a line saying which part won't work here: online play, Nostr, extra downloads or something else. Many such games still play without it (Zapa, 2026-12-30; of 9 tried, 4 did and 1 opened). The app never gives them the rest. |
| NAP-13 | Adding downloads the HTML from the entry's file servers. It is kept only if its SHA-256 is the one the author signed, and it is at most 20 MB. Pictures are checked the same way. |
| NAP-14 | When a parent opens the Parent Zone and there are added games, the app looks for newer versions by the same author. A new version waits for the parent's OK; until then the old one plays. |
| NAP-15 | A parent can remove an added game: its file and its saves go. |
| NAP-19 | After adding a game, a parent can try it right there and remove it again. That time doesn't count as the child's, and the sleepy dragon doesn't come. |
| NAP-16 | The app goes online only for NAP-10, NAP-13 and NAP-14. Nothing a child taps does. On Android the app has the internet permission for this, and the shell lets through only file downloads named by their SHA-256. |

The labels can't tell a parent who a game is for, and nobody reviews the listings. The parent's own look is the
gate, and the screen says so.

## Publishing (rule for when it is built)

| ID | Rule |
| --- | --- |
| NAP-20 | Publishing (a rating, later) is MIS-09: a parent, in the Parent Zone, per item. **The app never remembers a login** (Zapa, 2026-12-29: "that's the intended pattern"). Each publish asks Amber again, then the session is logged out and nothing is saved: no key, no connection, no account. So a child who gets into the Parent Zone still can't publish. |
| NAP-21 | The app tells the parent not to tick "always allow" in Amber, because that would undo NAP-20. |
