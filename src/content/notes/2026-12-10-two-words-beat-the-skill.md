---
title: "Two words used fewer billed tokens than a talk-less skill"
workDate: 2026-12-10
writtenDate: 2026-12-10
published: 2026-12-18
type: measured
n: "34 questions, three runs each, three ways"
status: settled
summary: "Ending a question with “Answer concisely.” used fewer billed output tokens than the Caveman skill on 32 of 34 questions; on the median question the skill cost 39.7% more."
---

Ending a question with “Answer concisely.” used fewer billed output tokens than Caveman (v5.1.0), a skill that exists to make a coding agent talk less. Caveman was shorter on 2 of 34 questions. On the median question it cost 39.7% more.

I asked 34 everyday engineering questions (debugging asks, code questions and short explanations), three times each, three ways: no instruction, “Answer concisely.” at the end, and the Caveman skill. Against no instruction, on the median question, Caveman cut billed output tokens by 27.8% and the two words by 46.3%. The skill does shorten answers. The plain sentence shortens them more.

**The bill grew faster than the screen.** Against the two words, Caveman’s billed tokens rose 39.7% and its visible words 19.7%. The skill may make the model reason more, which is billed but never shown. Its clipped style may cost more tokens per character. This run can’t separate the two.

What counts as a win was written down a minute into the full run, before I read its results, and after two small pilots had been seen.

**Limit.** One model at one effort setting, with tools off. Only the skill’s `/caveman` command was tested. One of the three repeats was graded against reference answers, and all 34 were correct each way, so no accuracy difference was detected. Either the questions were too easy to separate the three or the grader was lenient, or both, and the grader was the same model that answered.

The questions, answers and scripts: [caveman-vs-concise](https://github.com/Harshsoni-anlt/caveman-vs-concise).
