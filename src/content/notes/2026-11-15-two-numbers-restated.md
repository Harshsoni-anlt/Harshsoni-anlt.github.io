---
title: "Two numbers restated: 66% is pooled, 68% is messages"
workDate: 2026-11-15
writtenDate: 2026-11-15
type: revision
status: settled
summary: "The video filter’s 66% is pooled across clips (the per-clip mean is 62%), and the gate’s 68% counts messages kept local, not cloud calls saved."
---

Two numbers on this site now say exactly what was counted.

**The video filter's 66%** is pooled: 17 of the 50 sampled frames across all four clips were sent, so 66% were removed. I had called it an average. The mean of the four per-clip figures is 62%.

**The decision gate's 68%** is the share of messages that would be answered locally. I had described it as cloud calls saved. The cloud baseline sends 25 messages per call, so calls saved depend on batching. Messages kept local are what was measured.

Nothing was re-run; both corrections come from re-reading the counts. The 0.8 threshold behind the 68% was also chosen on the same 300 messages, so the claim stays parity, not a win.
