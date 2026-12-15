# Approved release-workflow improvements
Status: ready-for-agent
Completion: in progress

Owner approved all retro recommendations. Implement an opt-in bounded live
friend create/join/socket smoke, skip documentation-only deployment/artifact
pruning while retaining hygiene CI, and enforce the existing short-checkpoint
hygiene check before commits. No visual uplift or automatic live tests.
Keep source/code checks full. Documentation following an unshipped code commit
must not prevent that checked code from publishing. No secrets/key logs in output.
Use small offline tool tests and one explicitly opted-in smoke invocation.
