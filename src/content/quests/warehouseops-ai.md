---
order: 4
title: WarehouseOps AI
status: shipped
date: 2026-07-26
kicker: Agents
tagline: answers from your own warehouse data
ask: Ask about stock, equipment, safety or demand in plain language, or upload your own CSVs and it answers about your warehouse. Stock figures come from SQL rows, not from the model.
found: "Stock answers come from your SQL rows; a scanned PDF it can’t read is flagged, not reported as a success."
number:
  value: "29"
  what: routing regression tests pin the traps a substring router fell into.
  n: A count, not a measurement; 45 tests in all.
  measured: false
limit: There is no OCR in this stack. Scanned PDFs don’t extract, and the app says so instead of reporting success.
stack: [LangGraph, MCP, Groq or Ollama, ChromaDB, SQLite, FastAPI, React]
repo: Harshsoni-anlt/warehouseops-ai
featured: true
media: { w: 1280, h: 670, small: true, alt: "WarehouseOps AI: the assistant answering which items are below reorder point, from the inventory agent, with the source data one click away" }
problem: Most AI demos die the moment they meet a customer’s data. A warehouse team needs inventory, equipment, safety and forecasting answers that come from its own records, not from what a model guesses.
measured:
  - This was the first project, built before I started measuring first. The intent router matched keywords as substrings, so “Acme Steel Bolts” matched `bol` (bill of lading) and stock questions were answered by the document agent. I replaced it with whole-word weighted scoring, and 29 regression tests pin the traps.
decisions:
  - It is built on an Apache-2.0 reference architecture, credited in the repo. That assumed a GPU cluster and paid services, so I removed roughly 200 files and replaced the infrastructure layer. It now runs on Groq’s free tier, or offline with Ollama.
  - A LangGraph planner routes each question to one of six agents (inventory, equipment, operations, safety, forecasting, documents). The matched terms show in the UI, so you can see why a question went where it did.
  - Upload a CSV of inventory, stock movements or equipment, and every page and the assistant switch to your operation.
  - 19 agent actions are exposed as MCP tools. The registry had grown to 90 duplicate entries, because it keyed tools on a fresh ID on every discovery pass.
bug:
  title: The read that wrote
  story: “Show me recent safety incidents” matched the word “incident”, fell into the reporting branch, and filed a new incident describing the question. Recording the demo caught it; no test did. Fixed with a read intent and a read-only incident tool.
limits:
  - No OCR. Scanned or image-only PDFs don’t extract; the app detects it and says so.
  - SQLite is single-writer, fine on a laptop and wrong for concurrent production load.
  - The forecast is a trend-and-seasonality baseline, and it isn’t scored against a naive baseline yet.
  - Guardrails are configured but lightly tested. The first chat after startup is slow while the embedding model loads.
open:
  - A Tesseract fallback for scanned PDFs, and a naive baseline that every forecast has to beat.
resumeLine: Multi-agent warehouse assistant (LangGraph, 6 agents, 19 MCP tools) answering from SQL, with bring-your-own-CSV import. Rebuilt an Apache-2.0 reference architecture to run on free tiers or offline, with 45 tests.
---
