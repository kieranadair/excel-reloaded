# Choose invitations, lobby matching and computer opponents

Labels: wayfinder:grilling
Parent: [Public launch, anonymous results and battle mode](../map.md)
State: Open
Status: ready-for-human
Assignee: Unassigned
Blocked by: None
Completion: Not recorded

## Question

How should shared invitations and a public lobby coexist, when should a computer opponent fill a slot, how is that opponent presented, and how does a computer take over if a human disconnects? Define a minimal party-game flow without account systems, waits or promised nonexistent live players. Consider hard quota failures separately from ordinary opponent departure.

## Discussion so far — Q14

User accepts computer fill and takeover with explicit explanations. A public
lobby should first try pairing real people; computer fill need not be instant.
If someone leaves, a computer takes over their remaining health and play
continues; tell the remaining player why. Example intent: "Opponent has left
... a bot is now playing" / "No opponent found ... matched with bot"; final copy
is not fixed. Link invitations and public matching remain in exploration.
Wait duration, computer difficulty, reconnect grace and quota failure policies
remain open. No requirement to stream opponent keystroke progress.
