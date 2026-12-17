"""Builds output/RUN_LOG.md: spend table from work/spend.jsonl + review rounds narrative from work/review_rounds.md."""
import json, pathlib, collections
W = pathlib.Path(__file__).resolve().parent
L = [json.loads(l) for l in (W / 'spend.jsonl').read_text(encoding='utf-8').splitlines() if l.strip()]
tot = sum((x.get('cost') or 0) for x in L)
by = collections.defaultdict(lambda: [0, 0.0])
for x in L:
    by[(x['kind'], x['model'])][0] += 1
    by[(x['kind'], x['model'])][1] += x.get('cost') or 0
rows = ['| # | Time | Kind | Model | Cost (USD) | What |', '|---|---|---|---|---:|---|']
for i, x in enumerate(L, 1):
    rows.append(f"| {i} | {x['t']} | {x['kind']} | `{x['model']}` | {x.get('cost') or 0:.4f} | {x.get('note', '')} |")
summ = ['| Kind | Model | Calls | Cost (USD) |', '|---|---|---:|---:|']
for (k, m), (n, c) in sorted(by.items(), key=lambda kv: -kv[1][1]):
    summ.append(f'| {k} | `{m}` | {n} | {c:.4f} |')
narr = (W / 'review_rounds.md').read_text(encoding='utf-8') if (W / 'review_rounds.md').exists() else ''
md = f"""# RUN LOG: Information Security Essentials

**Total cloud spend: ${tot:.2f}** across {len(L)} OpenRouter calls (cap: $10.00).

Costs are the per-call `usage.cost` reported by OpenRouter (or `/generation` lookup). The OpenAI image calls ran on a BYOK key, so OpenRouter reported $0; the upstream provider cost it reports (`cost_details.upstream_inference_cost`) is logged instead so the total reflects real spend. Claude subagent reviews ran inside this Claude Code session and aren't OpenRouter spend.

## Spend by model

{chr(10).join(summ)}

{narr}

## Every call

{chr(10).join(rows)}
"""
(W.parent / 'output' / 'RUN_LOG.md').write_text(md, encoding='utf-8')
print(f'RUN_LOG written, total ${tot:.4f}, {len(L)} calls')
