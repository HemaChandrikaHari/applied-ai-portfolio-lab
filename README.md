# Applied AI Portfolio Lab

A practical portfolio case study in building reliable AI-adjacent workflows: evidence retrieval, explicit approval gates, specialist routing, release triage, CSV analytics and multimodal evidence inspection. The browser demo runs locally without API keys or paid inference.

**Scope of the portfolio implementation:** the browser interface, shared deterministic retrieval and policy engine, fixture-based router, local MCP server, additional analytics and media workflows, and regression tests are separate adaptations. The six unmodified [Awesome LLM Apps](https://github.com/Shubhamsaboo/awesome-llm-apps) source tutorials are retained under `upstream/` with their original authorship, README files and tests. See [NOTICE](NOTICE) and [LICENSE](LICENSE).

[Open the interactive demo](https://hemachandrikahari.github.io/applied-ai-portfolio-lab/) · [Engineering scope and limitations](#provenance-and-limitations)

### What the portfolio demonstrates

| Engineering area | Demonstrated implementation |
| --- | --- |
| Evidence grounding | BM25 and TF-IDF cosine ranking, cited excerpts and abstention |
| Agent reliability | Role/tool allowlists, explicit confirmation and decision traces |
| Tool integration | Shared browser and local stdio MCP engine with bounded synthetic fixtures |
| Data workflows | Release risk flags, local CSV statistics and caption/metadata-based media evidence |
| Verification | 41 local synthetic regression tests following the December 28 reliability update |

These are deterministic engineering demonstrations rather than live LLM, production customer, or neural multimodal systems.

## Standalone portfolio extensions

Four new AI-assisted, properly credited projects extend the Lab's concepts into standalone applications. Each has its own source, explicit engineering boundaries, and automated test suite:

- [EvidenceDesk](https://github.com/HemaChandrikaHari/evidence-desk): local lexical retrieval, citations, abstention and synthetic benchmark.
- [PolicyGate Agent Runner](https://github.com/HemaChandrikaHari/policygate-agent-runner): fixture-only Python policy and typed local MCP requests with approval expiry and idempotency.
- [Release Risk Radar](https://github.com/HemaChandrikaHari/release-risk-radar): local dependency release triage, strict SemVer and reproducible reports.
- [CSV Decision Studio](https://github.com/HemaChandrikaHari/csv-decision-studio): local KPI workbench, explicit data-quality checks and JSON exports.

These are separate adaptations; the unmodified Awesome LLM Apps tutorials remain credited in this repository and are not claimed as original work.

## Run the demo

```sh
python -m http.server 8080
# http://localhost:8080
node --test tests/*.test.mjs
```

No install or API keys are required for the browser demo or Node tests. Default
records are synthetic; optional CSV and media sources stay in the browser and
are not uploaded. The browser adaptations:

- **Evidence Search**: BM25 plus TF-IDF cosine retrieval and query-synonym
  normalization, directly quoted evidence with citation IDs and abstention.
  This is a retrieval and extractive-answer prototype, NOT an LLM-generated
  RAG answer. The original RAGLite tutorial is included for separately running
  real local models; its heavyweight dependencies/model inference are not
  exercised by this browser demo.
- **Governance Sandbox**: a deterministic role/tool allowlist, fail-closed
  unknown tool behavior, strict explicit confirmation, and visible decision
  traces. This is a policy simulation, not an OS/network sandbox.
- **Specialist Router**: deterministic routing to researcher or engineer with
  synthetic tool fixtures. This doesn't call any live model or external tools.

## Local MCP server

Run `node mcp-server.mjs` using a stdio MCP client. Available tools:
`evidence_search` and `route_fixture`. Both return synthetic, bounded results.
The server uses JSON-RPC stdio and supports initialize, ping, tools/list,
tools/call, and initialized notification. No shell, user files, remote MCP
servers, or network calls. Client configuration example:

```json
{"mcpServers":{"applied-ai-lab":{"command":"node","args":["/absolute/path/to/applied-ai-portfolio-lab/mcp-server.mjs"]}}}
```

## Provenance and limitations

All six source tutorials were cloned from the upstream revision specified in NOTICE.
Their code remains unmodified in `upstream/`; the root browser UI, retrieval/policy
and routing engine, lightweight MCP interface, fixture data, and tests are
separate portfolio adaptations. Upstream optional model/API examples may cost
money or require downloads if enabled; this demo never enables them. Use only non-sensitive content in the demo. This is a learning
prototype, not a production-grade agent platform.

## Architecture

Browser -> shared pure JS engine -> fixture corpus and policy decision.
Local MCP client -> stdio JSON-RPC endpoint -> same shared engine.
No persistent data, network calls, or credentials. Test coverage includes
retrieval relevance/abstention, forbidden tools, explicit approval, routing,
and local MCP handshake, discovery and tool calls.

## Additional zero-key adaptations

Direct demo links: `?mode=search`, `?mode=policy`, `?mode=router`,
`?mode=release`, `?mode=data`, `?mode=multimodal`. These select the
corresponding demo in the public browser interface.

- **Release Radar**: fixture-based version comparison and ranked risk flags,
  including current-version withdrawal and routine-release filtering. Uses
  fictional package names. No live GitHub release polling or scheduler.
- **CSV Data Analysis**: quote-aware CSV parsing (including quoted commas and
  newlines), numeric-column inference, missing-value handling, mean/median/
  min/max/sum, and grouped totals with interactive bar charts. Real local CSV
  input works without external APIs; no generated SQL, code execution or LLM.
- **Multimodal Evidence**: seeded text, a real synthetic SVG chart and a
  generated non-musical WAV alert; optional local text/CSV, common image and
  audio files can be added. Images and audio use user-provided captions and
  decoded dimension/duration metadata. Retrieval is over text/captions and
  metadata, with ranked citation IDs and media previews. It does **not**
  interpret image contents, transcribe speech, generate answers or compute
  neural multimodal embeddings. Uploaded content stays in memory until reset
  or page exit. Limit 5 MB per file (20 KB text), maximum 15 sources.

Unmodified tutorials for these three projects also live in `upstream/` at
the exact revision in NOTICE. Running their actual Gemini/OpenAI/ADK models
and live integrations is not part of this free public demo. All browser
modes run on synthetic data or local user input, no credentials.

### Dec 28 reliability update
Local malformed MCP null requests now return JSON-RPC Invalid Request without ending the session. Media input processing is single-flight and clearing/switching a mode invalidates stale decode results, avoiding resurrected files. Three added regression checks and the full 41-test local suite passed using synthetic fixtures. This remains a local deterministic teaching demo, not a production multimodal inference service.
