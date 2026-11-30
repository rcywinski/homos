# Step 6.12: S and N on the frozen test set

First run on the frozen set. Qwen with the served preset on the committed lists (runner path of 6.11), two runs
each; the guest path (Sonnet, the server's guest request on masked chunks) one run each, reported only. Judged
with the step 3.2 judge, `--no-retry`, concurrency 1. Produced by `npx tsx ai/eval/compare-612.ts`.

## Retrieval

Produced by `npx tsx ai/eval/retrieval-diag.ts lists` from the cache filled by `fetch`. Corpus `8d7f9a3437b43594`, 30 questions (22 answerable). The lists file `ai/eval/results/2026-11-27-chunk-lists-k10-6-12-heldout-v1-0.json` holds S and N; "N without B2" is the check of 6.8, reported only.

| configuration | recall@5 | recall@10 | MRR@10 | facts covered | required spans covered | all spans covered |
|---|---|---|---|---|---|---|
| S served (local index, rerank top 30) | 68% (15/22) | 82% (18/22) | 0.441 | 71% (60/85) | 53% (39/74) | 46% (49/106) |
| N context index, no reranker, with B2 | 77% (17/22) | 91% (20/22) | 0.597 | 69% (59/85) | 51% (38/74) | 46% (49/106) |
| N without B2 (check of 6.8, not run) | 73% (16/22) | 91% (20/22) | 0.578 | 69% (59/85) | 49% (36/74) | 44% (47/106) |

B2 changes the top 10 of 4 questions: ho-id-01, ho-why-04, ho-id-02, ho-id-06.

## Qwen (decides)

| configuration | run | correct | partly | incorrect | unsupported | no verdict | median per answer | cost |
|---|---|---|---|---|---|---|---|---|
| S served | s612r1 | 21 | 4 | 5 | 0 | 0 | 9.7 s | 0.0000 |
| S served | s612r2 | 17 | 9 | 4 | 0 | 0 | 10.4 s | 0.0000 |
| N 6.10 without the reranker, with B2 | n612r1 | 18 | 8 | 4 | 0 | 0 | 7.1 s | 0.0000 |
| N 6.10 without the reranker, with B2 | n612r2 | 19 | 5 | 6 | 0 | 0 | 7.4 s | 0.0000 |

Guard (6.11 margins: correct not lower by more than 3, incorrect and unsupported not higher by more than 2; a clear regression only): N **passes**.

**N is confirmed** for the 6.13 proposal: it passes the guard on the frozen set. Deployment is the owner's separate decision.

No tuning follows from this set, whatever the result.

## Guest path (Sonnet, reported, gates nothing)

| configuration | run | correct | partly | incorrect | unsupported | no verdict | median per answer | cost |
|---|---|---|---|---|---|---|---|---|
| S served, guest | gs612 | 20 | 9 | 1 | 0 | 0 | 4.6 s | 0.9119 |
| N, guest | gn612 | 21 | 7 | 2 | 0 | 0 | 4.2 s | 0.6478 |

## Verdict per question (C correct, P partly, I incorrect)

| id | s612r1 | s612r2 | n612r1 | n612r2 | gs612 | gn612 |
|---|---|---|---|---|---|---|
| ho-dated-01 | C | C | C | C | C | C |
| ho-dated-02 | C | P | C | C | C | C |
| ho-id-01 | C | P | C | C | C | C |
| ho-na-01 | C | C | C | C | C | C |
| ho-why-02 | I | I | P | I | P | P |
| ho-na-02 | I | I | I | I | P | P |
| ho-why-03 | I | I | I | I | I | I |
| ho-why-04 | C | C | C | C | C | C |
| ho-why-05 | C | C | C | C | C | C |
| ho-dated-03 | C | C | C | C | C | C |
| ho-dated-04 | C | C | P | C | C | C |
| ho-id-02 | C | C | C | C | C | C |
| ho-id-03 | C | C | C | C | C | C |
| ho-na-03 | P | C | P | P | P | P |
| ho-na-04 | C | P | P | I | C | C |
| ho-why-07 | C | C | P | P | P | P |
| ho-why-06 | I | I | P | P | P | I |
| ho-dated-05 | C | C | C | C | C | C |
| ho-dated-06 | C | C | C | I | C | C |
| ho-dated-07 | C | C | C | C | C | C |
| ho-why-08 | C | P | C | C | P | C |
| ho-id-05 | C | C | C | C | C | C |
| ho-id-06 | C | C | C | C | C | C |
| ho-na-05 | P | P | I | I | P | P |
| ho-na-06 | C | C | C | C | C | C |
| ho-why-10 | I | P | P | P | P | P |
| ho-why-11 | P | P | C | C | C | P |
| ho-why-09 | C | P | C | C | P | C |
| ho-na-07 | P | P | I | P | C | C |
| ho-na-08 | C | C | P | C | C | C |
