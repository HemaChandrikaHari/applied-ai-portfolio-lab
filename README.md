# Applied AI Portfolio Lab

A small, zero-inference-cost reference implementation adapted from three
[Awesome LLM Apps](https://github.com/Shubhamsaboo/awesome-llm-apps) tutorials.
Original upstream sources, including their READMEs and tests, are preserved
under `upstream/` (Apache-2.0; pinned revision in NOTICE).

## Run the demo

```sh
python -m http.server 8080
# http://localhost:8080
node --test tests/*.test.mjs
```

No install or API keys are required for the browser demo or Node tests. All
records are synthetic; no data leaves the browser. The browser adaptations:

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

The source tutorials were cloned from the upstream revision specified in NOTICE.
Their code remains unmodified in `upstream/`; the root browser UI, retrieval/policy
and routing engine, lightweight MCP interface, fixture data, and tests are
separate portfolio adaptations. Upstream optional model/API examples may cost
money or require downloads if enabled; this demo never enables them. Never
use sensitive or private content in the public example. This is a learning
prototype, not a production-grade agent platform.

## Architecture

Browser -> shared pure JS engine -> fixture corpus and policy decision.
Local MCP client -> stdio JSON-RPC endpoint -> same shared engine.
No persistent data, network calls, or credentials. Test coverage includes
retrieval relevance/abstention, forbidden tools, explicit approval, routing,
and local MCP handshake, discovery and tool calls.
