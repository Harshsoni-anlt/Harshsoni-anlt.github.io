// Projects being built now. No result yet, so each shows its name, one line and "In progress": no number, no dataset,
// no link. They are not systems: no case study, no résumé line, never counted. A project moves to src/content/quests/
// when it has a public repo and a result.
// `placeholder: true` prints a visible marker beside a line not yet cleared for the public site; none may ship.
export const building: { name: string; line: string; placeholder?: boolean }[] = [
  { name: 'Forecasting', line: 'Whether a pretrained forecasting model earns a place next to a tuned LightGBM on a real shop’s daily demand, judged by a rule written down before any test score.', placeholder: true },
  { name: 'Churn', line: 'A small local model explains why a customer may leave, and a script checks every claim against the scorer.', placeholder: true },
  { name: 'Recommendations', line: 'Ask for “more cooking, no pranks”: a small local model turns it into a rule, and we measure whether the list obeys and what it costs.', placeholder: true },
]
