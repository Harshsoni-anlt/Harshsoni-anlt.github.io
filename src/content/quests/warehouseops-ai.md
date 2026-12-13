---
order: 4
title: WarehouseOps AI
status: shipped
date: 2026-07-26
kicker: Agents
tagline: answers from a local SQLite database
ask: Ask about stock, equipment, safety or demand in plain language. Upload your own inventory, demand or equipment CSVs, and the pages and answers that read them include your rows. Stock figures come from SQL rows, not from the model.
found: "Stock answers come from your SQL rows; a scanned PDF it can’t read is flagged, not reported as a success."
number:
  value: "29"
  what: routing tests, 4 of them the traps the old substring router fell into.
  n: A count, not a measurement; 54 tests in all (`pytest --collect-only -q`).
  measured: false
limit: There is no OCR in this stack. Scanned PDFs don’t extract, and the app says so instead of reporting success.
stack: [LangGraph, Groq or Ollama, SQLite, FastAPI, React]
repo: Harshsoni-anlt/warehouseops-ai
home:
  line: Upload stock, demand or equipment CSVs, then ask.
  fact: Stock figures come from SQL rows.
hold: true
featured: true
media: { w: 1280, h: 900, small: true, card: { src: "/demos/warehouseops-ai-answer.jpg", w: 552, h: 164, ground: "#FEFEFE" }, alt: "WarehouseOps AI on its synthetic sample data: the start page, the dashboard, equipment and telemetry, tasks, safety, analytics, the tools page, the documentation and the CSV import screen" }
demoCredit: Recorded in December 2026 with no model key, so the assistant and document extraction aren’t shown.
problem: Most AI demos die the moment they meet a customer’s data. A warehouse team needs inventory, equipment, safety and forecasting answers that come from its own records, not from what a model guesses.
measured:
  - This was the first project, built before I started measuring first. The intent router matched keywords as substrings, so “Acme Steel Bolts” matched `bol` (bill of lading) and stock questions were answered by the document agent. I replaced it with whole-word weighted scoring, and 29 routing tests pin it, 4 of them the substring traps.
decisions:
  - It is built on an Apache-2.0 reference architecture, credited in the repo. That assumed a GPU cluster and paid services, so I removed the parts that needed them and replaced the infrastructure layer. It now runs on Groq’s free tier, or with the assistant on a local Ollama model.
  - A LangGraph planner routes each question to one of six agents (inventory, equipment, operations, safety, forecasting, documents). The matched terms show in the UI, so you can see why a question went where it did.
  - Upload a CSV of inventory, stock movements or equipment. Your rows are added or updated by key, or the table is cleared first if you switch that on, and the assistant’s answers that read that table include them.
  - 19 agent actions are exposed as MCP-style tools, discovered and called in-process, and a test counts them. Before the fix, the 18 tools registered then had grown to 90 duplicate entries, because the registry keyed tools on a fresh ID on every discovery pass.
bug:
  title: The read that wrote
  story: “Show me recent safety incidents” matched the word “incident”, fell into the reporting branch, and filed a new incident describing the question. Recording the demo caught it; no test did. Fixed with a read intent and a read-only incident tool.
limits:
  - No OCR. Scanned or image-only PDFs don’t extract; the app detects it and says so.
  - SQLite is single-writer, fine on a laptop and wrong for concurrent production load.
  - "The forecast is a heuristic: the average of the last 30 days with outbound demand, times 1.2 if the latest day is in June to August or 0.8 if it is a weekend, flat across the horizon. The MAPE the app shows is for the four scikit-learn models the Train button fits, not for that forecast."
  - Guardrails are configured but lightly tested. The first chat after startup is slow while the embedding model loads.
open:
  - A Tesseract fallback for scanned PDFs, and a naive baseline that every model has to beat.
resumeLine: Multi-agent warehouse assistant (LangGraph, 6 agents, 19 MCP-style tools) answering from SQL, with bring-your-own-CSV import. Rebuilt an Apache-2.0 reference architecture to run on free tiers or a local Ollama model, with 54 tests.
---
