// Projects being built now. No result yet, so each shows its name, one line and "In progress": no number, no dataset,
// no link. They are not systems: no case study, no résumé line, never counted. A project moves to src/content/quests/
// when it has a public repo and a result.
// A line ships only once cleared for the public site: `cleared: true`. Until then it prints a visible marker and the
// HTML check fails, so a new line can't go out unread.
export const building: { name: string; line: string; cleared?: true }[] = [
  { name: 'Forecasting', line: 'Whether a pretrained forecasting model earns a place next to a tuned LightGBM on a real shop’s daily demand, judged by a rule written down before any test score.', cleared: true },
  { name: 'Churn', line: 'A small local model explains why a customer may leave, and a script checks its claims against the scorer.', cleared: true },
  { name: 'Recommendations', line: 'Ask for “more cooking, no pranks”: a small local model turns it into a rule, and we measure whether the list obeys and what it costs.', cleared: true },
]
