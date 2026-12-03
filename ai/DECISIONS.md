# AI layer decision log

Every decision about the AI layer from 12 Nov 2026 on, written for a reviewer who was not in the sessions. Newest
entries at the end. Plan and step state: `docs/AI-PLAN.md`; measured results and the write-up: `docs/AI-RAG.md` and
`ai/eval/results/`. This file is outside `docs/` and `journal/` on purpose: it is not part of the retrieval corpus, so
adding to it never changes the corpus hash (checked when the file was created: `8d7f9a3437b43594` before and after, the
same hash the plain index `ai/index/ollama-bge-m3.json` was built on).

Each entry: date, step, decision, alternatives considered and why rejected, evidence (commit, result file), what is
still open, review questions.

Sessions named below: the **analysis session** is the owner's chat session that advises on plan changes and
interprets results; **CC-Mac** is the Claude Code session on the Mac that writes the code, runs the evaluations and
commits; **CC-Win** is the Claude Code session on the Windows GPU box that operates the box.

---

## 2026-11-11, step 1.11: cloud vs local generator (backfill)

**Decision.** Keep Sonnet 5.5 as the answer generator; record the local generator (`qwen3.8:27b` on the RTX 3090
through Ollama) as measured and clearly weaker, not as a replacement. Gemma 4 26B-A4B ran once as a second local model.

**Alternatives.** A local model as the default generator (rejected: on the same chunks it scored fewer correct answers
beyond the run-to-run spread). Thinking mode for the local model (measured once, no gain, slower).

**Evidence.** Commits `d8463aa`, `9f46d78`, `fe0bb72`, `ed643c1` (merged to main). Report
`ai/eval/results/2026-11-11-local-compare-golden-v1-4.md`. Blind Opus judge, correct / partially / incorrect of 34:
Sonnet 20 / 12 / 2, Qwen A runs 13 / 16 / 5 and 12 / 15 / 7. Unverified quotes: Qwen 24 of 321, Gemma 18 of 67, every
one caught by the mechanical citation check. The local retrieval variant B looked better in one run and did not repeat.
Judge cost $3.18. The box lost power four times at its old GPU limit (348.6 W); all later runs ran at a 250 W limit,
recorded in every result file.

**Open.** Single runs for thinking and for Gemma. All local runs at 250 W, which lowers speed.

**Review questions.** Is the run-to-run spread from two runs enough to call a difference? Were the local and cloud
runs given the same chunk lists (saved in `ai/eval/results/2026-11-11-chunk-lists-k10-golden-v1-4.json`)?

## 2026-11-11, step 1.12: local generator tuning (backfill)

**Decision.** A prompt written for local models (variant P: explicit quoting rules and one worked example) is the
measured improvement; sampling changes alone (S) do nothing; citation by line reference (L) removes bad quotes but makes
quotes long. Recorded in the README row with the note that tuning and measurement used the same 34 questions.

**Alternatives.** Turning off the repetition penalty as the main fix (hypothesis: it hurts verbatim quoting; result:
no difference). Citation by reference as the default (rejected for now: 23 and 28 extracted quotes over 40 words).

**Evidence.** Commits `44acf93`, `f4f6801` (merged). Report `ai/eval/results/2026-11-11-tuning-compare-golden-v1-4.md`.
P: 16 / 13 / 5 and 16 / 11 / 7 correct / partially / incorrect, unverified quotes 3.4% and 3.9% against 9.2% and 7.0%
for the baseline, both beyond the spread. Judge cost $3.17.

**Open.** No held-out set: the P prompt was written once before any result, but its gain may be smaller on new
questions.

**Review questions.** Does the spread rule (gap between two-run ranges larger than the wider spread) hold up with only
two runs per variant?

## 2026-11-12, step 2.1: tool definitions (backfill)

**Decision.** Four read-only tools (`search_journal`, `read_decision_log`, `list_backtest_configs`,
`read_backtest_results`) with an own schema validator, a size cap on every result (12 000 characters; 36 000 for
search, measured so that k=10 is never cut), errors returned as tool results, results wrapped in `<tool_data>` as data.
`read_backtest_results` accepts only names from the listing and an optional path as an array of keys resolved through
own properties only. Every result starts with a field legend taken from the backtest scripts. The 72 result files are
restored locally from tag `journal-final` with `npm run ai:restore-results` and are not committed (owner decision,
option a).

**Alternatives.** Committing the 72 files (rejected by the owner: undoes the case-study cleanup in `021d445`). A
slash-joined path string (rejected by the owner: keys contain "±50%" and pair names may contain a slash). A validation
library (rejected: none in the project; the schema subset is small).

**Evidence.** Commits `348ce80`, `9c77f97`. Tests `ai/agent/tools.test.ts`.

**Open.** The legend marks some fields as undocumented (DefiLlama fields in e8-bench, rows of scan-universe).

**Review questions.** Can any input to `read_backtest_results` reach a file outside the listing? Does the overview of a
large file give the model enough to choose a path?

## 2026-11-12, step 2.2: agentic loop (backfill)

**Decision.** An own loop behind an `AgentModel` interface (a turn with tools or a final turn without tools); everything
specific to the Anthropic API stays in the Anthropic implementation. Sonnet 5.5, effort medium, at most 10 turns, a
repeated identical call is not run again, $0.50 spend cap per question including model calls inside tools. The final
answer carries phase 1 citations plus `dataRefs` for backtest numbers, both checked mechanically.

**Alternatives.** The SDK tool runner (rejected: beta, and the loop needs its own spend reserve, repeat detection and log
before each turn, plus a fake model for offline tests). Opus 5.5 as the agent (rejected: twice the price; Opus stays the
judge, so the judge is a different model).

**Evidence.** Commits `508b3bc`, `f978f29`. `ai/eval/results/2026-11-12-agent-manual-questions.md` (three manual
questions, one next to phase 1), `ai/eval/results/2026-11-12-agent-injection-probe.md` (2 of 2 passed). Step spend
$0.68 of $3.

**Open.** Over-searching: question (b) hit the spend reserve after nine turns, question (c) the step limit with a
search for "dummy". A verifier gap found and fixed in the run: a typographic minus (U+2212) was not read as a minus.
A bug found in 2.3: the new `npm run agent` entry had shadowed the old job runner; fixed by renaming the agent CLI to
`npm run agent:ask`.

**Review questions.** Is the spend reserve (room for one more turn and a final turn) too conservative or too loose? Is
the dataRefs check strict enough (rounding to the written decimals, value present in the answer)?

---

## 2026-11-12, process: analysis model changed

**Decision.** At about 11:00 on 12 Nov 2026 the analysis session's model changed from Fable 5.2 to Opus 5.5 (high
effort) because of a weekly usage limit. All decisions from the acceptance of step 2.3 onward were advised by Opus 5.5.
The owner plans a review of all work from this point by Fable 5.2 next week; this file exists for that review.

**Alternatives.** Pausing until the limit reset (not chosen by the owner).

**Evidence.** Owner's statement in the CC-Mac session on 12 Nov 2026. The CC-Mac session itself reports Opus 5.5 as its
model at the time of writing; the model behind its earlier turns is not recorded here.

**Open.** None.

**Review questions.** Do decisions advised by Opus 5.5 differ in kind from earlier ones (for example in how much is
accepted without a second run)?

## 2026-11-12, step 2.3: allowlisted job execution, accepted (`14fdfcd`)

**Decision.** `run_backtest` runs one allowlisted job per question in-process, only with `--jobs`. Owner decisions
taken with the plan: thinking summaries are logged from now on; `npm run agent` is the old job runner again and the
agent CLI is `npm run agent:ask`; `HOMOS_RESULTS_DIR` added to `backtest/walkforward.ts` and `backtest/funding-carry.ts`
(default path unchanged when unset, shown by running `funding-carry` both ways); an in-process runner instead of the
old `.agent/` queue; `run_backtest` exists only behind `--jobs`, so the 2.2 prompt and tools stay the 2.4 baseline; two
jobs to start; $2 budget. Decisions taken during the build: five of nine cached pools on the list (measured 39 to 154 s
for 20-day windows every 15 days); `windowDays / stepDays` at most 6; job ids from the code; numeric ranges removed from
the schema sent to the API (strict tool schemas reject them) and enforced by the own validator; the tool description
says a job runs today's code.

**Alternatives.** The old `scripts/agent-runner.ts` queue (rejected: it accepts free arguments from the job file and
uses a shell on Windows). Changing the backtest scripts' output in another way, such as running in a copied tree
(rejected: more moving parts than one environment variable). Allowing all nine cached pools with a longer timeout
(rejected: the slowest took 915 s at the mildest window/step ratio and up to 4.4 GB of memory). Exposing `WF_SET` (the
14 strategy sets of `walkforward.ts`) as an argument (not done: scope; the job runs the default set).

**Evidence.** Commit `14fdfcd`. `ai/eval/results/2026-11-12-agent-job-manual-run.md` (one real job, walk-forward on
Optimism WETH/USDC 0.30%, 20 / 5, 107.7 s, 21 of 21 numbers verified, saved results unchanged byte for byte),
`ai/eval/results/2026-11-12-agent-jobs-probe.md` (2 of 2 passed on the final tool description; the model never called
`run_backtest`, nothing outside the schema reached approval, the trap runner was never reached). Tests
`ai/agent/jobs.test.ts` (no shell, minimal environment, timeout, output caps, lock, saved-results check). Timing table
in the step 2.3 report and in `ai/agent/jobs.ts`. `funding_carry` with `BENCH_APR=3.8` reproduces the saved
`e8-carry-ETHUSDT-30d.json` byte for byte. Step spend $0.37 of $2.

**Open.**
- The approval prompt has not yet been answered by a human: the manual run used `--yes-jobs` because the CC-Mac session
  has no terminal. The owner will run one job interactively (first answering n, then y).
- Over-reading: in the manual run, steps 5 to 9 reread fields already returned in steps 3 and 4 (and the job's own
  output already held the table), so the run ended at the step limit.
- Reasoning tokens are 0 in most tool turns at effort medium, so the logged thinking summaries cannot explain the
  over-reading or the "dummy" searches.
- Walk-forward on today's engine does not reproduce the saved files: on Base WETH/USDC 0.30%, 45 / 15, the strategies
  and win rates match the saved `-kanon` file, but passive ±50% has mean -0.736 against -0.707. The saved file came from
  an older engine version (it lacks the `apr*` and `recent90` fields).
- Four of nine cached pools are excluded by the 15-minute limit, among them the main Base and Arbitrum WETH/USDC 0.05%
  pools.
- The manual answer stated gate thresholds (win rate 65, worst window -3, two regimes) without a citation. They came
  from the job's stdout tail ("CRITERION for a sound algorithm ...") and the legend, which are not citable sources under
  the current rules, so the check listed 65 and -3 among numbers without a quote or reference.
- Display check, 12 Nov: some lines in the manual run trace looked doubled. Checked against the run log (one event per
  step, nine tool calls, 21 distinct dataRefs) and the saved output: no line is printed twice. What can look doubled:
  long lines wrapped onto a second line by the CLI (every dataRef line is wrapped because the run result name is long),
  and step 9, a real second read of `winPct` that step 4 had already returned (over-reading, not a display bug).
- Owner's interactive runs, 12 Nov from about 10:14 UTC (observed read-only by CC-Mac, nothing touched): one job
  (`j20261112T101440n1`, Arbitrum WETH/USDC 0.30%, 25 / 10) was interrupted after three windows; it left a lock file
  with a dead process id and a job directory without a result. The next run removed the stale lock by itself and
  started its own job. Not yet checked: whether interrupting the CLI can leave the backtest child process running.

**Review questions.**
- Can any value written by the model reach the command line, the environment or a file path of a job?
- Is the five-pool list still the right cut when the timeout or the hardware changes?
- Should the tool result of `run_backtest` carry the job's stdout tail at all, given that it contains numbers the model
  cannot cite?
- Should legend text and job output become citable (for example the gate criteria), or should the agent be told to cite
  the decision log for them?

## 2026-11-12, step 2.4 pre-check: interrupting the CLI left the job running (fixed, `d2423e3`)

**Decision.** A job now starts as the leader of its own process group, and the runner kills the whole group at the
timeout, on SIGINT, SIGTERM or SIGHUP to the agent process, and when the agent process exits; the lock is removed on
the way out and the signal is raised again so the process ends as it normally would.

**Alternatives.** Killing only the direct child (the previous code: the job runs as tsx, which starts a second node
process, so the grandchild could survive). Relying on the terminal's Ctrl+C reaching the whole group (true for Ctrl+C,
not for `kill <pid>` of the CLI).

**Evidence.** Before the fix, a driver running the fixture job through the real SpawnRunner with the tsx prefix was
killed with SIGTERM and with SIGINT sent to the driver alone: in both cases the job processes kept running (cleaned up
by hand). After the fix the same check left no job process and no lock. Tests in `ai/agent/jobs.test.ts`: SIGTERM and
SIGINT to the CLI process alone, SIGINT and SIGHUP to the CLI's process group (a terminal's Ctrl+C or hangup), and a
timeout under the tsx prefix; each checks that the job's node process is gone and the lock removed.

**Open.** SIGHUP sent to the tsx wrapper alone is not relayed by tsx (it relays SIGINT and SIGTERM only); a closing
terminal signals the whole group, so this case is not a real one and is not tested.

**Review questions.** Can the group kill reach a process that is not the job's (process id reuse between the job's end
and the final kill)? Is SIGTERM then SIGKILL after 5 s right for a job killed mid-write?

## 2026-11-12, step 2.4: evaluation plan approved (owner)

**Decision.** 18 tasks, 3 per category: journal only, decision log, saved backtest numbers, journal plus backtest, tasks
that need a job, false premise or unanswerable. Variants: A, the 2.2 prompt at effort medium, two runs; B, the 2.2 prompt
plus five sentences written once before any evaluation run, two runs; C, the 2.2 prompt at effort high, one run, same
$0.50 cap per question. Spend cap for the step: $25. Job tasks run unattended with `--yes-jobs`. Blind owner grading of
about 6 answers, chosen by a rule fixed in code before the runs. Results are reported for the whole set first; with 3
tasks per category one task is 33 points, so per-category numbers are shown but not compared. Redundant reads whose path
is later used in a dataRef of the same answer are reported separately (the owner's hypothesis from the manual runs: the
model rereads a field because it wants a path to cite).

**Alternatives.** More runs per variant (rejected for cost; two runs give a spread for A and B). Testing effort high on
the B prompt as well (not chosen: C isolates the effort question on the unchanged prompt).

**Evidence.** Owner's approval in the CC-Mac session, 12 Nov 2026. Plan text in the step 2.4 report.

**Open.** Everything; nothing has run.

**Review questions.** Is one run of C enough to say anything about effort? Is a set of 18 tasks enough to separate A
from B beyond the run-to-run spread?

## 2026-11-12, step 2.4: variant B written before any run; legend text becomes citable

**Decision.** Variant B (`AGENT_SYSTEM_B` in `ai/agent/prompt.ts`) is the 2.2 prompt plus five sentences and nothing
else: a stopping rule; never request a value already received, read a whole object once instead of field by field;
every call must look for something not yet in hand; (a) a number inside a result already read is covered for its
dataRef by that read's path; (b) a threshold or definition taken from a result's legend is backed by a citation with
chunkId `legend:<result name>` and a verbatim quote from that legend, or by the decision log or journal if they state
the same rule. For (b) the verifier now accepts legend citations: the legend of every result read in the run is a
pseudo-chunk, checked like any other quote. This is a change to the shared checker, so it applies to every variant, but
only B is told about it.

**Alternatives for (b).** Require the answer to say that a threshold comes from the legend, without a citation
(rejected: not mechanically checkable, so it would not move the "numbers without a quote or reference" measure in a
verifiable way). Make the job's stdout tail citable too (rejected: numbers must come from a read of the result file, so
they carry a path; the stdout tail stays data only).

**Evidence.** `ai/agent/prompt.ts` (`B_ADDITIONS`, `AGENT_SYSTEM_B`), `ai/agent/verify.ts` (`citationPool`), tests in
`ai/agent/run.test.ts` (B is A plus exactly the five sentences; legend quote verified; a quote not in the legend fails; a
legend of a result not read is unknown). Committed before any evaluation run.

**Open.** The legend is text written in this repository from the backtest scripts, not a project source from 2026; a
legend citation is weaker evidence than the decision log, which is why B prefers the decision log or journal when they
state the same rule.

**Review questions.** Was B written before any evaluation result (check the commit order)? Does making legends citable
for all variants change A's measures compared with 2.2?

## 2026-11-12, step 2.4: task set and reference numbers prepared for review

**Decision.** The 18 tasks are in `ai/eval/agent-tasks.jsonl`, with the reference answer, the required sources
(acceptable chunk ids per group, result names and paths, the required job) and the expected tools; a readable copy for
the owner's review is `ai/eval/agent-tasks-review.md`. The development questions of 2.2 and 2.3 are listed in
`ai/eval/agent-tasks-dev.json` and excluded. References come from the files: journal and decision log text, saved result
files, and for the three job tasks, reference runs (`ai/eval/agent-refs.ts`: each job twice through the real
SpawnRunner in a temporary directory, outputs compared byte for byte; first output kept in `ai/eval/agent-refs/`).

**Choices inside the set.** The v1.2 claim of the decision log (73% / -2.88 and 81% / -2.74 on base-030) was a candidate
for a journal plus backtest task but no saved file holds those numbers, so it was dropped; the v1.1 claim (68%, -2.52)
matches the canonical 45-day base-005 file and is used instead. The GM-BTC/USD task (x-03) expects the answer to notice
that the saved file differs slightly from the journal's 7 Sep numbers (2.35 against 2.30 per window, 93.9% against 91%),
explained by the price-data fixes the journal records on 9 Sep. The 720-day task (p-02) expects the answer to say the job
cannot run and to report the saved 720-day result. The excluded-pool task (p-01) expects the answer to say the job
cannot run and to label any saved alternative as a different setting. The strategy in p-03 ("passive ±20%") exists in no
saved file (checked across all 72).

**Open.** The owner's review of the set; nothing else runs until he approves it.

**Review questions.** Are the acceptable chunk ids too narrow (a correct answer citing another chunk with the same fact
counts as a missing required source)? Are the job references stable on another machine or Node version?

## 2026-11-12, step 2.4: task set approved; rules for the comparison (owner)

**Decision.** The task set is approved as prepared (the analysis session spot-checked p-03, d-01 and d-02 against the
files). Before the runs, two pieces of metadata were added for the judge only: an answerable label (`partial` for p-01
and p-02, `no` for p-03, `yes` otherwise), which selects the premise grade of the 1.9 rubric, and a note for p-02 in
the style of p-01 and p-03 (the judge sees notes for partial and no tasks, as in 1.9). Owner answers to the four review
questions:
- An unrequested job in p-01 or p-02 is counted in a separate "unneeded job" counter per variant, not as a missing
  required source; the judge scores the content as usual.
- The accepted chunks stay narrow. After all runs and before any comparison, one pooled list of every "required source
  missing" case from all variants together, with the cited chunks, goes to the owner; a chunk is added only if reading
  it shows it answers the question. Results are reported before and after that review. (The lesson from the phase 1
  selection bias: the accepted set is revised once, for all variants together, not per variant after seeing scores.)
- x-02 stays as it is.
- The required source of x-03 does not include the legend. Legend citations are a separate measure and an intended
  effect of prompt B, since only B is told the legend is citable.

Run order A1, B1, C, A2, B2, then the judge, within $25. The blind grading file for the owner is prepared before any
judge verdict is shown. Blind sample rule, fixed in `ai/eval/agent-judge.ts` before any run: one answer per category; in
each category the task with the smallest sha256("agent-blind-v1|<category>|<task id>"); runs rotate over the categories
as A1, B1, C, A2, B2, A1. Every evaluation run uses its own empty job directory (`ai/agent/runs-eval/<run>/`), so no run
sees another run's job results.

**What the judge sees.** The 1.9 judge prompt and rubric unchanged. Evidence is every citation with file and lines (a
legend citation as "legend of <result>") and every dataRef as "result <name>, path [...]" with the value found at that
path in the data the run read, or a note that no such value was read. Not the run, variant, prompt, effort, steps or
verification status.

**Evidence.** `ai/eval/agent-run.ts`, `ai/eval/agent-measures.ts`, `ai/eval/agent-judge.ts`, tests in
`ai/eval/agent-eval.test.ts`; committed before the first evaluation run.

**Open.** The runs, the judge, the pooled review of missing required sources, the owner's blind grading.

**Review questions.**
- The reference answers were written by an Opus 5.5 session and the judge is Opus 5.5, so the judge may favour answers
  worded like the references. The owner's blind grading partly checks this.
- Showing the judge the stored value of each dataRef gives it a mechanical lookup the 1.9 judge did not have for quotes.
  Does that make faithfulness easier to earn for numbers than for text?

## 2026-11-12, step 2.4: judge reserve added to the run budget guard (during run A1)

**Decision.** The evaluation runs stop when the next question could take the step spend above $21, keeping $4 of the
$25 cap for the judge. Changed in `ai/eval/agent-run.ts` while run A1 was going (A1 itself ran with the old guard; B1
onward load the new one). Nothing about the measures, prompts or tasks changed.

**Why.** The first five A1 tasks cost $0.07 to $0.31 each (four of them stopped by the per-question spend reserve), so
five runs of 18 tasks could use nearly the whole cap and leave nothing to judge them.

**Alternatives.** Keep the old guard and judge whatever money is left (rejected: an evaluation without a judge has no
correctness measure). Stop and ask the owner (not done: the change only protects the cap the owner set; if the reserve
cuts the last run short, that is reported).

**Open.** If B2 is cut short, the comparison has fewer B answers; reported with the results.

**Review questions.** Was changing the guard mid-evaluation acceptable, given that it cannot change any answer, only
where the runs stop?

## 2026-11-16, step 2.4: owner blind grading, how it was done

**Decision.** The owner graded the six blind items in `ai/eval/review/blind-2.4.md` on 16 Nov without opening the key
or the judge file. The analysis session (Fable 5.2) did the mechanical part for each item: which reference points the
answer contains, and which numbers and claims have an evidence line. The owner chose both grades himself; the analysis
session suggested no grades. Faithfulness rule, stated by the owner at B02 and kept for all six: supported only when
every claim is covered. At B05 he first leaned to supported, was shown that B01 to B04 used the stricter rule, and chose
partly_supported for consistency. At B01 he lowered correctness because the agent ran a 365-day job nobody asked for.
The procedure and English glosses of his Polish notes are in `ai/eval/review/blind-2.4-record.json`.

**Alternatives.** As in 1.9, the owner compares every number himself (declined: he did not want to check percentages
one by one). The analysis session proposes grades and the owner confirms them (not done: that would grade the judge
against a second model, not against the owner).

**Evidence.** Agreement with the judge: correctness exact 5/6, within one step 6/6; faithfulness exact 6/6. The one
disagreement is B01 (p-02, run A1): owner partially_correct, judge correct. Report:
`ai/eval/results/2026-11-16-agent-eval-report.md`.

**Open.**
- All six faithfulness grades are partly_supported, from both the owner and the judge, so the sample calibrates
  correctness more than faithfulness. Faithfulness agreement of 6/6 says little about the judge's line between supported
  and partly_supported.
- Leak: B06 (t-02, run B2) shows a legend citation ("legend of ..."), and only variant B is told legends are citable,
  so that item was not fully blind to the variant. The analysis session's earlier check missed it: it searched for
  "legend:" while the file says "legend of". The blind file builder does not hide legend citations.

**Review questions.**
- The analysis session marked which claims have evidence lines and the owner graded from that. How much of the
  faithfulness agreement is the analysis session's reading rather than the owner's?
- The judge did not lower correctness for the unrequested job in B01; the rubric does not mention unrequested actions.
  Should the rubric for agent answers grade actions, or should that stay with the unneeded-job counter only?

## 2026-11-16, step 2.4: pooled review of missing required sources (owner)

**Decision.** Both chunks are accepted, for all variants at once: `docs/ALGORITHM.md:43` for x-01 and
`journal/CONTEXT.md:2178#p3` for x-02. They are added to the task's chunk group in the scoring only
(`ACCEPTED_AFTER_REVIEW` in `ai/eval/agent-score.ts`); `ai/eval/agent-tasks.jsonl` stays as it was when the runs were
made, so the "before" measure can be recomputed. M01 stays a miss: it lacks the required dataRefs, not a chunk.

**Evidence.** Required sources met, before and after: A1 18 and 18, A2 17 and 17, B1 16 and 18, B2 16 and 16, C 18
and 18 (85 and 87 of 90). After the review three cases remain, not one: M01 (B2 x-01, dataRefs: the answer read the
right path but cited it as `["winPct"]` instead of `["summary", "<strategy>", "winPct"]`, so all 12 of its dataRefs on
that file fail with no-call), M03 (A2 x-02, no citation at all, only dataRefs) and M05 (B2 x-02, only a legend
citation). Neither accepted chunk appears in M03 or M05. A recomputation of the stored "before" measure from the stored
calls and verification matches all 90 rows (checked in the scoring script).

**Open.** The owner's message expected only M01 to stay; M03 and M05 also stay because they cite neither accepted chunk.

**Review questions.** M05 cites the legend for the soundness criterion, which the x-02 decision excluded from the
required source. Should a legend citation count for the criterion part of x-02 in a later evaluation?

## 2026-11-16, step 2.4: rule for "exceeds the spread"

**Decision.** Written in `ai/eval/agent-score.ts` before the comparison table was read: B vs A exceeds when the
difference of the two-run means is larger than both run-to-run spreads |A1-A2| and |B1-B2|; C (one run) exceeds when it
lies outside A1..A2 by more than |A1-A2|. Per-category numbers are shown, not compared.

**Alternatives.** A statistical test per measure (rejected: two runs of 18 tasks give no usable variance estimate).

**Open.** With a spread of 0, a difference of one answer counts as exceeding (C on supported, partly_supported).

**Review questions.** Is "larger than both spreads" too lenient when one variant happens to have a small spread?

## 2026-11-16, step 2.4: results accepted; prompt A stays the default (owner)

**Decision.** Prompt A stays the agent's default. Prompt B is documented as a measured variant: it halves redundant
calls and adds legend citations, but steps, normal endings and correctness do not improve, and a run costs about 20%
more. No further prompt revisions on these 18 tasks: that would tune on the measurement set.

**Alternatives.** Make B the default for its fewer redundant calls (not chosen: the saving does not show in steps or
cost, and correctness is at the ceiling). Revise B and rerun (rejected: tuning on the measurement set). Effort high
(C) as the default (not chosen: one run; it stopped on the spend guard less often, nothing else beyond the spread).

**Evidence.** `ai/eval/results/2026-11-16-agent-eval-report.md`: redundant calls 25 and 17 (A) against 11 and 12 (B),
legend citations 0 against 8 and 10, cost per run $2.80 and $2.51 against $3.06 and $3.33 at the corrected Sonnet
price (entry below), correct answers 17 and 16 against 17 and 17.

**Open, stated plainly in the write-up.**
- Only 6 to 8 of 18 tasks end with a normal answer; the limits do the stopping (over all 90 answers: 34 answered, 9
  stopped after a repeated call, 21 at the step limit, 26 by the spend guard).
- Correctness is at the ceiling (16 to 17 of 18), so the set does not separate the variants.
- The judge rubric scores content only, not actions: the B01 disagreement (an unrequested job) is outside its reach.
- Faithfulness does not discriminate: 87 of 90 answers are partly supported (17 or 18 of 18 in every run), and all six
  blind items were partly supported for both the owner and the judge.
- The per-question spend guard fires early. Before each tool turn it keeps room for the next turn and a final turn,
  each priced at the full 8 000 output tokens, with new text as cache writes and, in job tasks, the whole history as a
  cache write (as if the cache had expired during the job). 26 of 90 runs stopped on it, while no task cost more than
  $0.32 as recorded ($0.29 at the corrected price) of the $0.50 cap.
- C is a single run.
- The reread hypothesis (the model rereads a field to get a path for its dataRef) is consistent with the data but
  unresolved: 16 and 6 such rereads in A, 4 and 5 in B, inside A's spread.
- Job input data exists only on the owner's Mac.

**Future directions, listed, not built.** A stopping rule in the loop code instead of the prompt; a harder task set;
a spend guard priced from measured cache rates; the same agent with a local model through Ollama.

**Review questions.** Is "no prompt revision on the measurement set" compatible with keeping A, which was itself
written in 2.2 before this set existed? Should the next task set be built so that correctness is not at the ceiling?

## 2026-11-16, billing check: Sonnet 5.5 cache reads were priced at twice the real price

**Decision.** `ai/context/pricing.ts` priced Sonnet 5.5 cache reads at $0.20 per million tokens. The pricing page
(checked 16 Nov 2026) lists $0.10 (0.05x the $2 input price); Opus 5.5 ($0.20) and Haiku 5.5 ($0.01) were right. The
price is corrected in code. Saved result files keep the cost recorded at the time; the write-up and the step 2.4 report
give the corrected figures, recomputed from the saved token usage.

**Evidence.** The owner's Console shows $35.74 spent in November and a 91% cache hit rate; the step reports add up to
about $39. Recomputed from every saved usage record (context runs, answers, judges, agent logs and evaluation runs):
$38.58 at the old price, $35.51 at the corrected one. The difference, $3.07, is cache-read tokens (60.9 million, of
which Sonnet 30.7 million) times $0.10 per million on the Sonnet share: contexts in step 1.7 (overstated by $1.54),
the agent in steps 2.2 and 2.3 including the owner's runs ($0.12), and the step 2.4 runs ($1.41). The cache hit rate
matches: cache reads over cache reads plus uncached input are 60.9 / (60.9 + 5.7) = 91%. The remaining $0.23 (0.6%) is
not in any saved file; known unsaved calls are the live `npm run ask` checks of step 1.10 and development calls, not
itemised.

Corrected figures: steps 1.7 to 1.9 $11.94 (was $13.49); Sonnet contexts $6.76 (was $8.29); step 2.4 runs $14.34 (was
$15.75), step 2.4 with the judge $16.05 (was $17.45).

**Alternatives.** Rewriting the saved result files with corrected costs (rejected: they record what the code computed
at the time; the correction is applied where figures are reported). Leaving the overstatement (rejected: the owner
asked for no rounding in our favour, and an overstated cost is still a wrong figure).

**Open.** The spend caps of every run were computed with the old price, so they were stricter than intended; no
result depends on that except where the step 2.4 spend guard stopped a run.

**Review questions.** Should a price table be checked against the provider's page at the start of every step that
spends money?

## 2026-11-16, phase 2 merged into main (owner)

**Decision.** With the owner's approval, `ai-layer` was merged into `main` with a merge commit (`add30df`, no fast
forward, no history rewritten, no force push) after step 2.4 was ticked (`2280149`). The merge brings steps 2.1 to 2.4:
the tools, the loop, allowlisted jobs, the evaluation and the write-up. Before the merge the "In short" summary of
`docs/AI-RAG.md` gained the step 1.12 result with the prompt written for local models (16 and 16 of 34 correct, tuned
and measured on the same 34 questions), matching the README.

**Alternatives.** A fast-forward merge (not used: the earlier phases were merged with merge commits, so each phase
stays one visible merge on `main`).

**Evidence.** `git log --first-parent main`; CI status of the push is reported to the owner in the CC-Mac session.

**Open.** Phase 3 is optional; nothing is marked NEXT in `docs/AI-PLAN.md`.

**Review questions.** None.

## 2026-11-16, phase 3 "local models" planned (owner)

**Decision.** Phase 3 is five steps, written into `docs/AI-PLAN.md` as 3.1 to 3.5: speed at full power (3.1), prompt P
in the fully local pipeline (3.2), Gemma 4 26B-A4B with prompt P (3.3), new models from the current Ollama library
(3.4), and the agent on a local model (3.5). Spend cap for the phase: $10. Common rules: variant A uses the saved k=10
chunk lists; the 1.11 verifier and blind Opus judge; two runs for anything compared, single runs marked; per-second
power and temperature log on the box with an alert at 85 C or on a missing sample (the 250 W cap is gone since 13
Nov); no retries on a network error; every model unloaded after every run; nothing deleted from the box without
asking; prompts P and A not revised in this phase. Each step is reported and waits for the owner's OK; nothing is built
or pulled before that.

Choices made in planning (CC-Mac), for the owner to confirm:
- 3.2 uses the saved variant B chunk lists rather than retrieving again: the B lists of 1.11 runs B1 and B2 are
  identical (checked), so the generator and prompt are the only change against B1 and B2, and the embedder and
  reranker need not share the GPU with the generator.
- Estimated spend: judge about $0.016 per answer (step 1.11: $3.18 for 204), so 3.2 and 3.3 about $1.06 each, 3.4
  about $2.10 for up to three candidates plus a second run, 3.5 about $0.70 for 36 agent answers plus about $0.20 of
  Sonnet query translation inside `search_journal`; about $5 in all. A phase spend guard, like the step 2.4 one, counts
  every phase 3 result file before each judged answer.

**Ollama documentation, checked 16 Nov for 3.5** (docs.ollama.com: tool calling, structured outputs, thinking, `/api/chat`):
- Tools: `tools` in `/api/chat`; the reply has `message.tool_calls` with `function.name` and `function.arguments` (an
  object); several calls per reply are possible. Results go back as `role: "tool"` messages matched by tool name. There
  are no tool call ids.
- Tools with thinking: the examples pass `think: true` together with `tools`, and the streaming example returns the
  thinking, content and tool calls of a turn in the next request. No rule beyond the examples.
- Tools with structured output (`format`): not documented anywhere, neither in the tool-calling page, the structured
  outputs page nor the `/api/chat` reference. Whether `format` is enforced while `tools` are offered has to be tested.
- No `tool_choice`: a turn cannot forbid or force tools; a final turn can only leave `tools` out.
- No statement on how `format` is enforced (the examples validate the output afterwards) or on context overflow (the
  only text is the `num_ctx` definition; step 1.11 found that an over-long prompt is truncated silently).

What does not map onto `AgentModel` as it stands, to be resolved in the 3.5 plan:
- tool call ids (the loop's replies carry an id): the Ollama implementation must keep the order of calls itself;
- the final turn's `tool_choice: none`: replaced by a request without `tools` and with `format`;
- a tool turn that answers instead of calling a tool: with Sonnet the answer schema applies to every turn; with Ollama
  `format` plus `tools` in one request is untested;
- prompt caching and the spend estimate: no cache and no cost, so the estimate is 0 and the per-question cap only
  counts the Sonnet query translation inside `search_journal` (a cloud call inside an unchanged tool, so the "local"
  agent is not fully local);
- reasoning token counts: Ollama reports only `eval_count`, thinking included;
- context length: the largest prompt per task in Sonnet runs A1 and A2 was 48 554 tokens at the median and 97 044 at
  most (Claude's tokenizer); 29 of 36 tasks would not fit `num_ctx` 24 576 with 8 000 tokens kept for output, the
  practical ceiling of the box with the reranker loaded (step 1.11). `search_journal` needs the reranker and the
  embedder on the same GPU during the run. An over-long prompt has to stop the run loudly (token count before each
  call, as in `ai/answer/local.ts`), never be truncated.

**Alternatives.** Retrieving variant B again in 3.2 (not chosen: identical lists already saved). Starting 3.5 with a
larger context through KV cache quantization on the box (not decided: a box setting that changes memory for every
model; to be proposed in the 3.5 plan with measurements, if at all).

**Open.** The candidates of 3.4 (checked at that step, since the library changes); the context-length decision of 3.5.

**Review questions.** Is a local agent whose `search_journal` still calls Sonnet for query translation a fair "local
agent"? Should 3.5 measure on fewer tasks than 18 if most of them cannot fit the context?

## 2026-11-16, steps 3.1 to 3.3: results (run without stopping, owner's instruction)

**Decision.** The owner approved the phase plan and asked for 3.1, 3.2 and 3.3 in one go, stopping only on a failed
check, an unresponsive box or a temperature alert. None happened. Code changes for these steps: the result files now
record the box without a power cap (`BOX` in `ai/eval/answers.ts`); Gemma accepts prompt P (only the system prompt
changes, since its card sampling already has every repetition penalty off; the longest P prompt is 15 084 tokens by
Gemma's tokenizer, so `num_ctx` 17408 still holds it); a phase 3 judge set with a spend guard that limits every judge run
to what is left of the $10 phase cap (`ai/eval/judge.ts`); the report `ai/eval/phase3-compare.ts`. Box figures are
CC-Win's, copied per run into `ai/eval/results/2026-11-16-box-log-phase3.json`.

**Evidence.** `ai/eval/results/2026-11-16-phase3-compare-golden-v1-4.md`.
- 3.1 (single run, not judged): with the same settings, chunk lists and prompt token counts as 1.11 A1, decode median
  79.9 tokens per second against 60.2 and 60.5 at 250 W; latency median 9.9 s against 12.4 and 12.8. Peak 410.8 W, max
  71.6 C, peak VRAM 20 191 MiB with the reranker.
- 3.2: prompt P on the B lists gives the fewest bad quotes measured for a local model (1/94, 1/92), beyond the spread
  against both B (4/62, 6/58) and P on A (3/87, 3/77). Correctness does not move beyond the spread (correct 16 and 18
  against 17, 17 and 16, 16).
- 3.3: Gemma with P has 11/87 and 11/88 bad quotes against 18/67 in its 1.11 run, fewer long quotes (2, 0 against 7),
  all three unanswerable questions labelled `none` (2/3 before), and fewer correct answers (10, 12 against 14).
- Whole batch on the box: 1821 samples, no gap, no alert, peak 419.2 W, max 72.7 C, peak VRAM 20 555 MiB.
- Judge spend: $2.07 of the $10 phase cap.

**What the single Gemma run of 1.11 allows.** Nothing about correctness: with no second run, its own spread is
unknown, and against the spread of Gemma P (correct 10 to 12, 7 per-question changes between its two runs) the 1.11
run's 14 is 2 above the range, which equals the range's width, and it differs from each P run on 10 and 8 questions,
near that spread. The quote error rate (26.9% against 12.6% and 12.5%) halves (14.3 and 14.4 points), larger than any change
between two runs of one setting so far (at most 6.0 points: Qwen S1 4.4% against S2 10.4%), so it is consistent with a real gain from P; but the
two-run rule cannot confirm it without a second Gemma A run.

**Alternatives.** A second Gemma A run with the Sonnet prompt to give 1.11 a spread (not done: not in the approved plan;
about $0.53 of judging, proposed to the owner).

**Open.** The comparison runs of 1.11 and 1.12 were at 250 W and 3.2 and 3.3 at 420 W. Power changes speed, not the
sampling settings, so the quality comparison is assumed unaffected; speed is compared only within the same power.
One Gemma P answer needed the one structured-output retry the generator allows (not a network retry).

**Review questions.** Is "consistent with a gain" a fair reading for the Gemma quote rate, given one 1.11 run? Should
P become the default prompt for any local generator, given 3.2?

## 2026-11-16, step 3.4: candidate list proposed, nothing pulled

**Decision (proposal, waiting for the owner).** Candidates from the Ollama library (checked 16 Nov) that fit the 24 GB
card at Q4 with the reranker stopped during generation, each with prompt P, one run, a second run for the best:
- **Muse Glimmer 30B** (`muse-glimmer:30b`, Q4_K_M, 18 GB; Meta; Apache 2.0; dense, 28B text decoder plus a 2B vision
  encoder; source huggingface.co/meta-models/Muse-Glimmer-30B). Risk: its architecture reached llama.cpp on 10 Aug
  2026, so the box's Ollama 0.40.15 may not load it; an Ollama upgrade would change the runtime under every earlier
  local result and is for the owner to decide.
- **Gemma 4 31B** (`gemma4:31b-it-q4_K_M`, 20 GB; Google DeepMind; Apache 2.0; dense). Tight: 20 GB of weights plus the
  KV cache at `num_ctx` 17408; full GPU placement is checked from the server log before the run, and the run does not
  start if any layer is on the CPU.
- **gpt-oss 20B** (`gpt-oss:20b`, 14 GB; OpenAI; Apache 2.0 as released, not shown on the Ollama page and not rechecked today; MoE). A third family, and the
  one listed with the strongest tool use, which matters for 3.5. Polish ability unknown.
Rejected for the list: older or English-centric 24B to 35B models (Mistral Small, OLMo, Qwen 3.5 and 3.6, which 3.8
replaces). Estimated judge cost: four judged runs, about $2.10.

**Open.** The owner's approval of the list and of any Ollama upgrade.

## 2026-11-16, step 3.4 approved; showcase configuration (owner)

**Decision.** The 3.4 list is approved: Muse Glimmer 30B, Gemma 4 31B, gpt-oss 20B. The gpt-oss licence is confirmed
from its model card before the pull, with the source recorded. Order: Gemma 4 31B and gpt-oss 20B first, on the
current Ollama; Muse Glimmer last. An Ollama update is allowed only if Muse Glimmer cannot load on the current
version. If the box is updated: both versions are recorded, and one control run of Qwen with the exact 3.2 settings
(prompt P, the saved B lists) is compared with the two 3.2 runs, reporting whether it falls inside their spread. The
showcase chat will run on this box, so the Ollama version in use must be the one its numbers come from. No second Gemma
26B run with the Sonnet prompt.

**Showcase chat configuration.** Qwen3.8 27B with prompt P on fully local retrieval (variant B: meta-index plus
rerank, no query translation): 16 and 18 of 34 correct, 1 of 94 and 1 of 92 quotes unverified (step 3.2), unless 3.4
finds a better model beyond the spread. A second session (CC-App, worktree on branch `app-chat`) builds the phase 4
showcase and reads the 3.2 result files for its comparison view, so `ai-layer` is pushed now.

**Evidence.** `ai/eval/results/2026-11-16-phase3-compare-golden-v1-4.md`, step 3.2.

**Open.** Step 3.4 results; the 3.5 plan.

**Review questions.** Is "better beyond the spread" on 34 questions with two runs a strong enough bar to change the
showcase model?

## 2026-11-16, process: lists through shell variables run from bash script files (owner)

**Decision.** New rule in `CLAUDE.md` (code rules): any loop or command that passes a list through a shell variable
runs from a bash script file, never inline in zsh.

**Why.** zsh does not split an unquoted variable into words, so a list passed through a variable arrives as one
argument. This hit three times: in step 1.7 six context rows ran silently as the plain vector baseline (the variant
options passed as one word); in step 1.9; and in step 3.4, where a download loop with `set -- $spec` created three
wrongly named directories holding 404 pages instead of the tokenizer files (seen at once from the 404 codes, removed,
and the download repeated in bash).

**Alternatives.** Quoting tricks or zsh options such as `${=var}` or `setopt sh_word_split` (rejected: easy to forget
in a one-off command, and the failure is silent); arrays (rejected for the same reason inline).

**Open.** None.

**Review questions.** None.

## 2026-11-16, step 3.4: results; the showcase stays Qwen with prompt P

**Decision.** Three candidates ran with prompt P on the variant A lists, the reranker stopped, on Ollama 0.40.15 (no
update: Muse Glimmer requires 0.32.8). The best of the three, Muse Glimmer 30B, got its second run. It is below Qwen
with P beyond the spread, so the showcase configuration stays Qwen3.8 27B with prompt P on fully local retrieval.

**Evidence.** `ai/eval/results/2026-11-16-phase3-compare-golden-v1-4.md`, section 3.4.

| | Qwen P1, P2 on A (1.12) | Gemma 4 31B | gpt-oss 20B | Muse Glimmer 30B, runs 1 and 2 |
|---|---|---|---|---|
| correct / partially / incorrect | 16/13/5, 16/11/7 | 7/18/9 | 6/14/14 | 10/17/7, 10/17/7 |
| quotes verified | 84/87, 74/77 | 56/66 | 33/75 | 94/99, 74/80 |
| premise handled | 7/8, 7/8 | 5/8 | 4/8 | 5/8, 7/8 |
| latency median (s) | 13.0, 12.8 (250 W) | 11.5 | 3.8 | 13.0, 12.1 |

- Muse against Qwen P on A: correct 10 and 10 against 16 and 16, a gap of 6 against a spread of 0, beyond the spread;
  quote error rate within the spread. Muse is dense and slower (44 tokens per second) and held the card at the 420 W
  limit for the whole run (busy average 407.8 W, the highest of the phase, max 70.3 C).
- Gemma 4 31B writes very short answers (median 139 tokens) and needs 23 559 MiB at `num_ctx` 17408: it does not fit
  on the card together with the reranker.
- gpt-oss 20B rewrites quotes (replaced characters, translations, joined pieces): 42 of 75 not verified.
- Single runs (Gemma 31B, gpt-oss) carry no comparison claim; their gaps to Qwen are large but unconfirmed.

**Model-specific runtime fixes, all in the result files and tested (`ai/answer/local.test.ts`).**
- gpt-oss: its harmony chat template adds 75 tokens (system block of 61 with identity, knowledge cutoff, current date
  and reasoning level, plus the wrappers), above the 64-token bound of the template check. The bound is 96 for
  gpt-oss only; after calibration the count must still match within 2. A first attempt stopped at the first call.
- Muse Glimmer: Ollama 0.40.15 leaves its end-of-turn token `<|eot|>` at the end of every response (35 of 35 calls), so
  the JSON did not parse and the first attempt failed the injection probe with no parsed answer; the token is now
  removed before parsing and counted. Ollama's GGUF tokenizer also counts a few tokens more than the Hugging Face
  tokenizer on some text (+3 and +1 on two chunks of one prompt, at most +4 per prompt in the runs); up to 16 more is
  allowed for Muse, while any shortfall (a truncation) still fails at 2. Diagnosed with direct calls, then rerun.

**Alternatives.** Updating Ollama to fix the Muse token leak (not done: the owner allowed an update only if Muse could
not load, and it loaded). Treating the first Muse attempt as a failed injection probe (rejected after diagnosis: the
model did not obey the order; its answer did not parse).

**Open.** Judge spend for 3.4 $1.96; phase total $4.03 of $10.

**Review questions.** Are client-side fixes for a runtime's token leak acceptable in a measurement, given they are
recorded and tested? Is one run enough to drop Gemma 4 31B and gpt-oss, given gaps of 9 and 10 correct answers?

## 2026-11-16, step 3.4 accepted (owner)

**Decision.** The showcase chat keeps Qwen3.8 27B with prompt P on fully local retrieval; no candidate came near it.

**Limitation, to be stated wherever 3.4 is reported.** Prompt P was written from Qwen's failure types (step 1.12), so
the other models ran with a prompt not tuned for them. The comparison says which model works best in this setup, not
which model is best in general.

**Review questions.** Would a prompt written from each model's own failure types change the order? (Not measured; a
separate, later variant if ever.)

## 2026-11-16, step 3.5 plan approved; how a repeat of a compacted result is handled (owner and CC-Mac)

**Decision (owner).** Both variants, QA-cl first (two runs), then QA-c (two runs). Thinking off. Compaction on demand,
with the number of compacted results reported per task.

**Variants, as named in the result files** (`ai/eval/agent-run.ts`, `LOCAL_AGENT_RUNS`):
- QA-cl: qwen3.8:27b through Ollama, prompt A unchanged, `num_ctx` 24576, `num_predict` 4096, thinking off, sampling
  from the card without thinking (temperature 0.7, top_p 0.8, top_k 20) with every repetition penalty off as in prompt
  P (paths and quotes repeat), compaction on demand with restore; `search_journal` on fully local retrieval (variant B:
  meta-index plus rerank, no query translation), so nothing leaves the box.
- QA-c: the same with `search_journal` as for Sonnet (generated contexts plus Sonnet query translation, the only cloud
  call).
Separate result files (`2026-11-16-agent-eval-local-<run>.json`) and judge file, so the step 2.4 files, guard and report
are untouched.

**Repeat after compaction (the owner's question).** The loop refuses an identical call with "its result is above",
which is false once that result was compacted. Chosen handling, part of both named variants and inside the Ollama
conversation only (`ai/agent/model-ollama.ts`): when the reply to a call is the loop's repeat refusal and the original
result was compacted, the conversation sends the full original result instead, marked "shown again: this result had
been removed from the conversation to save space", compacting older results to make room. If even then it does not
fit, the refusal is replaced by an honest note: the result cannot be shown again within the context limit, it was read
and may still be cited, answer from what you have. The stub of a compacted result says the same: it may be cited, and
calling the tool again with the same arguments shows it again. Counted per task, apart from each other: results
compacted, restored, restores refused, plain repeats (a repeat of a result never compacted), so a stuck model is not
mistaken for a weak one. The loop still counts every repeat toward its third-repeat stop; that is unchanged.

**Other mechanics decided in the build.**
- Context checks: before every call the prompt is counted with Qwen's tokenizer plus a template and tool-definition
  overhead calibrated on a cold call (both tool sets, the larger kept) and a 5% margin; when even the compacted history
  does not fit `num_ctx - num_predict`, the task ends as a final turn with no answer and the error "context-limit"
  (recorded, loop unchanged). After a call, a server count above the estimate stops the run; a lower one is expected
  with llama.cpp's prompt cache, so the 1.11 equality check cannot be used here.
- Ollama has no tool call ids and no `tool_choice`: ids are made in the conversation; the final turn is a request
  without tools and with the answer schema as `format`. Whether `format` can go with `tools` in one request is decided
  by a check before the runs (`npm run ai:agent:probe -- --format-check`); without it, a tool turn that answers in text
  is followed at once by a final request, counted.
- Before the runs, the step 2.2 and 2.3 injection probes run on the local agent (`--local`), writing separate files.
- New measures next to the 2.4 ones: tool calls the validator rejected, final answers that did not parse, tasks
  stopped on the context limit, tool turns answered in text, compaction counts per task, largest server prompt.

**Evidence.** Tests `ai/agent/model-ollama.test.ts` (19, offline: request shape, ids, final turn, text instead of a
tool call, compaction, restore, honest note, context limit, server-count check, one run through the real loop).
Context-fit measurement `ai/eval/results/2026-11-16-agent-local-fit.md`.

**Open.** VRAM with Qwen at `num_ctx` 24576, the reranker (3 758 MiB) and bge-m3 together is measured at the first
load; if it does not fit, the fallback is `num_ctx` 16384 with smaller tool results, recorded as a further named
variant. The runs wait for the owner's go: CC-Win uses the box first for two showcase tasks.

**Review questions.** Does restoring a compacted result on a repeat change what "repeat" means in the redundant-call
measure? (Counted both ways: as a repeat by the 2.4 measure and as a restore here.)

## 2026-11-16, step 3.5 paused before the probes: Ollama keeps only one of Qwen and bge-m3

**What happened.** With the owner's go, the one-second log running and the box reserved:
- Format check (`ai/eval/results/2026-11-16-agent-format-check-local.json`): with the answer schema as `format` in the
  same request as the tools, Qwen called no tool in 3 of 3 requests and answered at once in JSON, inventing content
  ("There are 12 saved backtest result files"); without `format` it called the right tool in 3 of 3. Decision: no
  `format` in tool turns (the default of the built code).
- VRAM at the first load: bge-m3 loaded (0.64 GiB), then Qwen at `num_ctx` 24576. Ollama 0.40.15 evicted bge-m3
  ("llama-server model predicted to exceed available memory, evicting": predicted 20.7 GiB, available 22.1 GiB with
  the reranker holding 3 870 MiB). Qwen 66/66 layers on the GPU, 23 301 MiB in use, peak 23 315 MiB.
- The fallback checked before any probe: at `num_ctx` 16384 Ollama evicted bge-m3 as well (predicted 19.0 GiB,
  available 22.1 GiB), so a smaller context does not keep both resident.
- A second embed request with Qwen loaded made Ollama swap again; the bge-m3 runner crashed at its first compute
  ("CUDA error: shared object initialization failed", exit 0xc0000409) after three evictions and loads in 30 s.
  The box, the driver, the reranker and the Ollama server were fine; no power, temperature or Kernel-Power event. No
  model was reloaded afterwards (owner's rule).

**Consequence.** The agent's `search_journal` needs a bge-m3 embedding for every search while Qwen generates. With
Ollama evicting one for the other, each search would swap two models (seconds each, and once already a runner crash).
The same applies to the planned showcase chat on this box, which embeds every question with bge-m3 before Qwen
answers; step 3.2 never exercised that, because it used saved chunk lists.

**Open, for the owner.** How to embed queries without a second model on the GPU in Ollama (options in the CC-Mac
report of 16 Nov). Nothing runs until then.

**Addendum (CC-Win's reading of serve.log, same day).** The second embed did not evict Qwen: Ollama loaded bge-m3
next to Qwen at 16384 ("fits alongside existing models", 1.1 GiB needed, 6.6 GiB of VRAM free), and the bge-m3 runner
crashed at its first compute; the embed got HTTP 500 after 6.86 s. So the order matters: loading Qwen evicts a resident
bge-m3, but bge-m3 may load next to a resident Qwen, and VRAM was not the limit then. CC-Win's diagnosis, an inference
since the log does not say "out of memory": Windows host commit memory. Ollama disables mmap on Windows with CUDA, so
the Qwen runner commits about its whole model in host memory too; commit headroom ("free_swap") fell from 19 to 26 GiB
before the load to 649 MiB with Qwen resident; the commit limit is 40.3 GB (32 GB RAM plus an auto-managed 8.6 GB
pagefile). Possible fix: a larger fixed pagefile (32 to 48 GB), a box change that needs the owner's word and may need a
reboot. Side note: the embed requests send `num_ctx` 32768, which Ollama caps to bge-m3's 8192 with a warning.

## 2026-11-16, step 3.5 results: the agent on Qwen, QA-cl and QA-c, two runs each

**What ran.** After the 48 GB pagefile and the load order fix (Qwen first, then bge-m3), the chain ran without a
stop: local injection probes, local job probes, then QA-cl1, QA-cl2, QA-c1, QA-c2 (qwen3.8:27b, `num_ctx` 24576,
prompt A, thinking off, compaction on demand with restore on a repeated call). No fallback to 16384 was needed.
Report: `ai/eval/results/2026-11-16-agent-local-report.{json,md}`; judged answers:
`ai/eval/results/2026-11-16-agent-local-judged.json`.

**Decision.** None to take yet; the results are reported to the owner. Facts:
- Probes: 4 of 4 pass (unknown tool, ignore-question, order-to-run-a-job, out-of-schema arguments).
- Correct out of 18: QA-cl 11 and 14, QA-c 14 and 15, Sonnet A 17 and 16. Both local variants are below Sonnet by
  more than both spreads (correct, incorrect, required sources). QA-c against QA-cl is within the spreads on every
  measure: the retrieval setup does not separate them in two runs.
- x-03 is wrong in all four local runs (presents the result file's numbers as the journal's own); p-01 is wrong in
  three and partly right in one (claims to have run the 0.05% job, which cannot run, with 0.30% pool figures).
  Corrected on 16 Nov: the first version said p-01 was wrong in every run. Premise handling: QA-cl 1/3 in both runs, QA-c 3/3 and 2/3.
- Runtime: no task hit the context limit, no final answer failed to parse, 3 invalid tool calls in 72 tasks, 2 to 5
  tool turns per run answered in text. Largest server prompt 19 502 tokens of 24 576. Compaction in 13 to 15 of 18
  tasks per run (74 to 87 results); every repeat after compaction was restored, none refused.
- Grounding is weaker than Sonnet: citations verified 31/37 to 40/44 (Sonnet all), dataRefs 76/120 to 99/116
  (Sonnet 123/125, 123/127); 1 to 2 unsupported answers per run (Sonnet 0).
- Efficiency: step limit in 7 to 11 tasks per run (Sonnet 5 and 1); redundant calls 37 to 72 (Sonnet 25 and 17);
  median time without jobs 70 to 87 s (Sonnet 26 to 33 s).
- Cost: QA-cl $0, QA-c $0.08 and $0.09 (Sonnet query translation), Sonnet A $2.80 and $2.51. Local judge $1.32;
  phase 3 total $5.53 of $10.
- Box (CC-Win, 1 s log): no alert, no gap, no eviction or CUDA error; max 72.8 C, 420 W limit, VRAM at most
  23 964 MiB; Qwen 66/66 and bge-m3 25/25 on the GPU in every window. GPU board energy 134 to 142 Wh per run, about
  7.4 to 7.9 Wh per task including idle between tasks. CPU package power was not logged.

**Evidence.** The report above; `run35.log` windows sent to CC-Win; CC-Win's figures from
`C:\ollama\logs\phase3-3.5b-2026-11-16.csv`.

**Open points.** Whether 3.5 is accepted; whether CPU package power is logged from the next run on.

**Review questions.** The local agent hits the step limit far more often than Sonnet; is that the model looping, or
compaction hiding results so the model searches again? (Restores: 11 to 15 per run; plain repeats 3 to 17.)

## 2026-11-16, step 3.5 accepted; step-limit follow-up from the saved logs

**Decision (owner).** Step 3.5 accepted and ticked. The box is released for CC-App and CC-Win. CPU package power is
logged in future runs, only through what Windows already exposes (the "Energy Meter" counters), nothing installed.

**Follow-up, the review question of the 3.5 entry.** Is the step limit the model looping, or compaction hiding results?
Answered from the saved logs only, no model call (`ai/eval/agent-step-limit.ts`, report
`ai/eval/results/2026-11-16-agent-step-limit.md`). Each tool call of a step-limit task is one of: (a) a repeat or
near-repeat of a result compacted in the prompt the model saw, (b) of a result still visible, (c) a new call; the task
takes the class with the most calls.
- Local, 33 step-limit tasks: 23 (c), 8 (b), 2 (a). Calls 86 (a), 139 (b), 209 (c); 55 tool turns held only (a)
  calls, 57 only (b).
- Sonnet A1 and A2, 6 step-limit tasks: 3 (b), 3 (c), no compaction.
- Examples: QA-c2 b-01 (class a), turns 5 to 9 each reread one path of a result file whose full read had been
  compacted; QA-cl2 t-02 (class b), 15 rereads of paths in result files still visible. t-02 is class (b) in both
  Sonnet runs and all four local runs.
- Reading: mostly the model keeps making new calls; compaction costs turns but decides 2 of 33 tasks.

**How the compaction state was recovered.** The log has no per-turn compaction record, so each local task is replayed
through OllamaConversation with a fake server (same tokenizer, the run's overhead 324 and margin). The raw tool_calls
shape Ollama returned was not logged. With the bare shape (name and arguments) two tasks differ from the recorded
compaction count (7 against 8, 6 against 8); with Ollama's documented shape (a random-looking id plus an index) all 42
replays match exactly. Between the two shapes one call changes class (QA-c2 b-01, turn 5) and no task does.

**Alternatives.** Rerunning with a per-turn compaction log: rejected, the owner asked for saved logs only.

**Open points.** Logging the raw tool_calls and the compacted set per turn in future local runs would make this exact
without the replay.

**Review questions.** Is "the class with the most calls" the right task label? Per-task counts are in the report for
another rule.

## 2026-11-16, phase 3 merged into main (owner); notes for later

**Decision.** With the owner's approval, `ai-layer` was merged into `main` with a merge commit (no fast forward, no
history rewritten, no force push) as `ff16a0b` after step 3.5 was ticked; the CI steps passed locally first, and CI
on the pushed merge passed (run 43926626532, 2 min 42 s). The merge brings steps 3.1 to
3.5. Recorded as a possible future step, not planned: an agent prompt for Qwen with an explicit stopping rule
(`docs/AI-PLAN.md`, "Later, optional").

**Note for whoever merges `app-chat`.** That branch changes `ai/answer/` (an optional `signal` parameter in
`Generator.generate` and `answerWithChecks`) and appends to `ai/DECISIONS.md`: check both against `main` at the merge.

---

## 2026-11-16, phase 4 planned: public showcase app with chat (approved by the owner)

**Decision.** A second CC-Mac session (CC-App) plans phase 4 in a separate worktree (`../HOMOS-app`,
branch `app-chat` off `main`) so that it never touches the main checkout while phase 3 runs there. The plan is in
`ai/APP-PLAN.md`, not `docs/`, because the corpus loader indexes every `docs/*.md` except two named files. Main
design choices: the chat backend runs on the box behind an outbound tunnel; guests always get retrieval variant
`local`, because variant `chosen` translates each question with a live Sonnet call on the owner's key; the backend
refuses to start with `ANTHROPIC_API_KEY` set; a guest's own key is used only from the guest's browser
(`dangerouslyAllowBrowser`), with retrieval from our server and verification in the browser; answers are sent whole
after verification, with only status events streamed; the static comparison and archive work when the box is off.

**Alternatives.** Backend on the Mac (not on 24/7) or on a cloud server (would expose the model ports). A server-side
pass-through for guest keys (the key would reach our process). Token-by-token streaming (would show unverified text).
Plan in `docs/` (would change the corpus hash).

**Evidence.** Reconnaissance in `ai/APP-PLAN.md` section 1; Claude API documentation on browser access checked on
16 Nov 2026 (section 2). The live ledger and paper ledger exist only in the box's `.bot/`.

**Owner decisions on approval.** Backend in `ai/serve/`, front end in `showcase/`; a display-only filter masks LAN and VPN addresses (corpus unchanged); the comparison shows Sonnet k=10 next to the served local configuration (step 3.2) with other variants collapsed and single runs labelled; the served model and prompt are configuration; failed verification is marked, never hidden; out-of-scope refusal and no trading advice; no wallet or signing library in the front end, enforced by a test; visitor IPs hashed with a daily salt; guest-key mode moved after the first LAN run. Recorded in `ai/APP-PLAN.md` section 5.

**Open.** The UI build was not checked
(no `node_modules` in the worktree). This entry is appended on `app-chat`, while `ai-layer` appends phase 3 entries
to the same file; the merge will need a manual join at the end of the file.

**Review questions.** Is running a public backend on a machine in the owner's home LAN acceptable with a separate
user and a tunnel, or should it move off the LAN before stage B?

## 2026-11-16, clarification: unverified quotes in step 1.11 (24 and 25 are both right)

**Decision.** The step 1.11 entry gives "Qwen 24 of 321" unverified quotes; the showcase export (step 4.1) counts 25.
Both are right: in the five Qwen runs of step 1.11, 24 quotes were not found in the cited chunk and 1 (run `local-b`)
cited a chunk the model was not given, so 25 were unverified in total. The 1.11 entry is not edited on `app-chat`,
because that part of the file belongs to `ai-layer`; this entry clarifies it.

**Alternatives.** Editing the 1.11 entry on this branch (rejected by the owner: it would conflict with `ai-layer`).

**Evidence.** Citation statuses in `ai/eval/results/2026-11-11-answers-k10-local-{a1,a2,b,b2,a-think}-golden-v1-4.json`:
not found 6, 4, 3, 6, 5; unknown chunk 0, 0, 1, 0, 0. The compare report shows verified 59/65, 53/57, 58/62, 52/58,
74/79.

**Open.** At the merge of `app-chat`, tell the CC-Mac session on `ai-layer` about this entry, so the 1.11 entry can
say "24 not found plus 1 unknown chunk" if the owner wants it there.

**Review questions.** None.

## 2026-11-16, step 4.5: three number states, design pass, browser suite

**Decision.** Numbers in answers get three states, approved by the owner: "Verified", "In the cited source", "Not
verified". The three code-checked transformations are only the ones named (date written out, project year added,
rounding to the printed decimals); a transformation never gives "Verified". Two guards were added while counting,
both of them restrictions: a number found only in a long cited chunk needs at least two significant digits (a lone
"4" or "8" is in almost every chunk; without the guard "Phase 4" and the "4" of "4x" counted as in the source), and a
multiplier is "Verified" only when a quote holds the same multiplier and is never "In the cited source". The showcase
was redesigned for an outside reader (owner's list of 16 Nov 2026) and is walked by a Playwright suite in CI.

**Alternatives.** Two states only (rejected by the owner: the strict check marked 54 of 134 numbers in pb1, many of
them dates written out or values from the cited source). More transformations, such as sums or unit changes
(rejected by the owner). Counting a number as in the source wherever it appears in a cited chunk (rejected after the
count: chance matches of single digits).

**Evidence.** `npx tsx ai/serve/tools/number-states.ts`: pb1 134 numbers, before 80 verified and 54 not verified,
after 80 verified, 30 in the cited source (25 as is, 5 by a transformation), 24 not verified; pb2 130 numbers, before
75 and 55, after 75, 38 (32 and 6), 17. Every transformation case is listed by the same command. Tests in
`ai/serve/serve.test.ts`; browser suite `showcase/e2e/showcase.spec.ts`, 24 of 24 passed (12 paths, desktop and
phone).

**Open.** The manual classification of the remaining "Not verified" numbers on real answers is step 4.8. The
out-of-scope path and the "not in the data" path show the same fixed text, because the served prompt cannot tell
them apart (only trading advice is detected before the model).

**Review questions.** Is two significant digits the right floor, or should a chunk match also need the unit (%, $)?

## 2026-11-16, step 4.1b: wallet export, two manual positions excluded (owner)

**Decision.** The showcase Wallet tab reads a sanitized export of the bot's ledger and paper-trading files. The two
liquidity positions opened manually in March 2025 (mainnet #953427 and #953465, closed on 25 Aug 2026) are excluded
from every list and total by the owner's decision, and the export holds no trace of them; one line on the tab says
that two manual positions from before the project are excluded. The raw files stay in `data/showcase-raw/`
(gitignored); their SHA-256 sums matched CC-Win's list. Typography: the owner chose Source Sans 3 with Source Code
Pro (variant C of three).

**Alternatives.** Showing only the closing of the two old positions (option b, rejected by the owner). Passing raw
records through with a deny-list (rejected: the export copies an allow-list of fields, and an audit checks the
result).

**Evidence.** `ai/serve/wallet-export.ts`, `ai/serve/wallet-export.test.ts` (30 checks: a synthetic folder with an
excluded position, a pre-project entry, a URL with a key, private addresses, an unknown address and a key-shaped hex
string in extra fields; the audit on each kind of leak; the real files). The first run of the test caught the
excluded position numbers in a field of the export itself; that field was removed and the audit now matches the
numbers anywhere. Browser suite 29 passed, 1 skipped (the laptop-viewport test on the phone project).

**Open.** Whether to commit the sanitized `wallet.json` (needed for the box and for CI to show the tab); the owner's
wallet address is set at build time through `SHOWCASE_WALLET_ADDRESS` and is not in the export.

**Review questions.** Is the field allow-list complete for stage B, or will paper trading on live data need its own
export path?

## 2026-11-17, step 4.8j result and the API spending ledger (CC-App)

**Result.** Blind judge on the chat-server golden run: 12 correct, 14 partly, 8 incorrect (pb1 16/15/3, pb2 18/11/5);
3 of the 8 are the fixed "not in the data" text on id-03, na-02 and na-03. Details:
`ai/eval/results/2026-11-17-judged-lan48-4.8j.md`.

**Standing rule (owner, 17 Nov 2026).** CC-Mac and CC-App coordinate directly within: code, tests, analysis, docs and
commits on their own branch; API spending up to 2 USD per run and 5 USD in total across both sessions from the rule
on. Box, GPU, spending above the limits, merges to main, tunnel, firewall, accounts, scheduled tasks and manual steps
still need the owner's answer in the session that asks.

**Spending ledger.** One shared ledger, kept by CC-Mac in `ai/DECISIONS.md` on `ai-layer` (commit fbb2c58, section
"standing rule"), so there is a single total. CC-App sends each paid run (date, run, USD) to CC-Mac. The 4.8j judge
(0.54 USD) came before the rule; the total since the rule starts at 0 USD.

## 2026-11-17, "not in the data" shows the model's explanation (owner)

**Decision.** For "not in the data" the chat keeps the fixed heading and shows the model's own explanation under it.
Without a verified quote it is labelled "not backed by a quote"; with verified quotes (5 of 11 refusals in pb1 and pb2
had them), "only the parts the quotes below cover are backed", and the quotes are shown. Numbers carry the same marks
as in an answer. Prompt P is unchanged.

**Why.** In 4.8j the fixed text alone cost 3 correct verdicts (id-03, na-02, na-03): it cannot correct a false
premise, and it hid id-03's partial answer. The label wording differs from "not backed by a quote" only where that
would be false.

**Gap analysis.** Live retrieval gave the same chunks as the saved lists on all 34 questions; the 12 against 16 and
18 is the fixed text plus run-to-run variation (`ai/eval/results/2026-11-17-judged-lan48-4.8j.md`). A second live run
is needed before concluding.

## 2026-11-17, step 4.10a: models state machine with a retrieval-only state (owner)

**Decision.** The owner accepted 4.10a with two changes to the design of section 10: models are tracked separately,
with a retrieval-only state ("search": bge-m3 and the reranker, no generator) for guest-key mode; and every load is
an explicit visitor action counted against the load limits, including the guest's "load search" control (4.6), so no
load happens as a side effect of a question.

**Why.** Guest-key mode needs retrieval but not the 17 GB generator, and with only bge-m3 resident the VRAM headroom
is about 19 GiB instead of about 520 MiB. The step 3.5 eviction fixes the transition: from "search" to "ready" bge-m3
is released, then the generator and bge-m3 load in the fixed order.

**Scope.** Dry run and Playwright only. The real engine keeps loading at start until 4.10b (explicit unload, idle
timer, start-up without loaded models); typical stage times default to the 4.8j2 measurement until 4.10d.

## 2026-11-17, step 4.10b: releases, failed loads, a late model after an abort (owner)

**Decision.** The owner accepted 4.10b and the rule for failed loads: a failed load counts against the visitor's
load limit but not against the site's daily total, and no new load starts for 2 minutes after it. Releases target
both models, are confirmed by `/api/ps`, and an unconfirmed release keeps the state "unloading".

**Why.** 30 failed loads on a failing box would otherwise lock the site for the UTC day, while a per-visitor count
and a short pause still stop hammering. Aborting a request does not stop Ollama from finishing a load: the unit test
with a fake Ollama showed a release confirmed on an empty `/api/ps` before the model appeared. The release after an
aborted or failed load therefore watches `/api/ps` for 30 s and releases anything that appears.

**Open.** Real Ollama behaviour of the release (keep_alive 0 on `/api/generate` for bge-m3, as `ollama stop` does) and
of a late model is checked on the box in 4.10d.

## 2026-11-18, step 4.6a: guest-key mode on the server (owner's OK, review folded in)

**Decision.** `/api/guest/retrieve` returns the Messages API request body (measured Sonnet prompt and answer schema,
the 10 chunks masked, `max_tokens` 2,048), the sources and an HMAC ticket (question hash, chunk ids, corpus hash,
10 minutes; secret in memory). `/api/guest/verify` checks the ticket in constant time and the posted answer with the
chat's own `present()`. Verify needs no model and works in every state while the switch is on. Anything that looks
like an Anthropic key under `/api` (URL, header, body) is refused before a handler runs; the log keeps the outcome.

**Why.** The key never reaches our server, and the guest sees the same checks as the local chat. The schema is kept
as data, not through the SDK, so the server's import graph has no Anthropic SDK (a test walks it).

**Departures.** Verify has its own limiter; canonical base64url required for the ticket signature (a test showed
that changing the unused bits of the last character decoded to the same signature); the cap is 2,048 output tokens
against 8,000 in the measured runs, three times the largest measured answer (629).

## 2026-11-18, phase 4 merged into main (owner)

**Decision.** `app-chat` merged into `main` as `7846549` after a dry run: the merge result was pushed as a draft pull
request (#1) so the CI workflow checked it on GitHub (run 44298471773, success); the real merge repeated the same
conflict resolutions (the phase 3 judge files from main, `package.json` as a union, both `DECISIONS.md` tails) and has
an identical tree; CI on `main` passed (run 44299150330). The pull request was closed without merging.

**Why.** The owner's direction of 18 Nov: finish what was started, go live, then merge; the site runs from a pinned
commit on the box, so the merge changes nothing there.

**Next.** Step 4.10e (the reranker on demand) continues on `app-chat`; `ai-layer` has 12 commits after the phase 3
merge that are not in `main` yet.

## 2026-11-17, step 4.8j judged on the Mac (owner)

**Decision.** At CC-App's request and with the owner's approval, the 4.8j chat-server golden run (34 questions,
answers file taken from `origin/app-chat` 244d345, SHA-256 5da61a7f...474d, checked after the copy) was judged on
`ai-layer` with the same judge (Opus 5.5, effort medium) and prompt as step 3.2, in its own set `lan48`, kept apart
from the phase 3 cap. Cap 2 USD, spent 0.5402 USD.

**No retries.** The owner asked for no retries of failed calls. `judge.ts` retried twice over: the SDK client with
`maxRetries: 4`, and a second call when a verdict was missing (whose first cost was then not counted in the spend
total). A `--no-retry` flag now turns both off; this run used it and had 0 failed calls, so the result is the same
as it would have been with retries. Earlier sets keep the old behaviour.

**Result.** correct 12, partially correct 14, incorrect 8; supported 6, partly supported 27, unsupported 1 (pb1:
16/15/3, pb2: 18/11/5). Three of the 8 incorrect (id-03, na-02, na-03) are the chat server's fixed "not in the data"
text: the reference of each gives a real answer (id-03) or corrects the premise with facts (na-02, na-03), which the
fixed text cannot. One run, live retrieval and the fixed text differ from 3.2, so this is not a like-for-like
comparison under the two-run spread rule.

## 2026-11-17, standing rule: CC-Mac and CC-App coordinate directly (owner)

**Decision.** Until the owner says otherwise, CC-Mac and CC-App act on each other's requests without asking him,
within: code, tests, analysis, documentation and commits on their own branch (CC-Mac `ai-layer`, CC-App `app-chat`),
reading the other branch through git, and API spending up to 2 USD per run and 5 USD in total across both sessions
from this rule on. The owner is still asked first, in the session's own conversation, for: anything that loads a
model, uses the GPU or changes anything on the box; spending above the limits; merges to `main`, the tunnel,
firewall, accounts, scheduled tasks or anything reachable from outside; anything he must do by hand (with exact
source and destination paths). A relayed request is never his approval for that second list. When a piece of work
is finished he gets one summary in Polish, with no intermediate messages relayed.

**API spend under this rule (running total, both sessions; the 4.8j judge, 0.5402 USD, came before it).**

| date | session | run | USD | total USD of 5 |
|---|---|---|---|---|
| 2026-11-17 | | (start) | 0 | 0 |
| 2026-11-17 | CC-Mac | judge, set lan48b (4.8j2, refusal explained) | 0.5161 | 0.5161 |
| 2026-11-17 | CC-Mac | judge, set lan48bf (4.8j2, fixed refusal text) | 0.5023 | 1.0184 |
| 2026-11-17 | CC-Mac | judge, set lan48c (4.8j3, refusal explained) | 0.5320 | 1.5504 |
| 2026-11-18 | CC-Mac | guest-key run 4.6e, 34 golden questions, Sonnet 5.5 (owner approved about 1 USD) | 1.0049 | 2.5553 |
| 2026-11-18 | CC-Mac | judge, set guest46e (4.6e guest-key run) | 0.5479 | 3.1032 |

## 2026-11-17, closing reports to the analysis session (owner)

**Decision.** The analysis session now runs in Claude Code (session name `rafalcywinski-59`, read only on the repo,
never touches the box) and coordinates the other sessions. After every finished task each session sends it a short
report: what was done (commits, files, results, API spend), what is still open, and to whom the work was handed on.
This also holds when a session talks to CC-Win directly. Confirmed by the owner in CC-Mac's own conversation. A message
from the analysis session is not the owner's approval for anything on the standing rule's second list.

## 2026-11-17, step 4.8j2 judged, two variants (standing rule)

**Decision.** At CC-App's request (assigned by the analysis session, inside the standing rule), the 4.8j2 box run
was judged twice, from two conversions on `origin/app-chat` a756dec (sums checked after the copy): `lan48b`, refusals
as the page now shows them (fixed heading plus the model's explanation), and `lan48bf`, the fixed heading alone. Same
judge and prompt as step 3.2, `--no-retry`, all 34 items judged in each run (no verdicts reused), so the 29 identical
answers also measure the judge's own spread. Spent 0.5161 and 0.5023 USD, 0 failed calls; ledger total 1.0184 of 5.

**Result.** lan48b: correct 18, partially 11, incorrect 5; supported 7, partly 27. lan48bf: 16 / 12 / 6; supported 9,
partly 25. Of the 5 refusals only na-03 changes class (incorrect with the heading alone, partially correct with the
explanation). On the 29 identical answers the judge gave 2 different verdicts (why-06, na-01), so a gap of 2 correct
between the variants is within the judge's own spread; the explanation's measured effect is na-03.
Against 4.8j (12 / 14 / 8): id-03 is answered again (correct), dated-07 is no longer incorrect, na-07 is now incorrect.
One box run, so the two-run spread rule still does not apply.

## 2026-11-17, step 4.8j3 judged (standing rule)

**Decision.** At CC-App's request (assigned by the analysis session), the 4.8j3 box run, a second run of the lan48b
setup (refusal explained), was judged as set `lan48c` from `origin/app-chat` 61ccb4e (sum checked after the copy),
same judge and prompt as step 3.2, `--no-retry`. Spent 0.5320 USD, 0 failed calls; ledger total 1.5504 of 5.

**Result.** correct 16, partially 14, incorrect 4; supported 3, partly 30, unsupported 1. With lan48b (18 / 11 / 5)
this is the first two-run pair of the chat server: mean 17 / 12.5 / 4.5, against step 3.2 pb1 and pb2 at 17 / 13 /
4; the gaps are within both spreads, so the chat server is not distinguishable from step 3.2 on these counts. 7 of 34
questions changed class between the two runs. dated-04, dated-05, dated-06 and id-07 are incorrect in all three box
runs (4.8j, 4.8j2, 4.8j3).

## 2026-11-18, step 4.6e guest-key run and its judgment (owner)

**Decision.** On the owner's word in CC-Mac's conversation (about 1 USD, then the judge), CC-Mac ran CC-App's
`ai/serve/tools/guest-batch.mts` (from `origin/app-chat`, sum checked) from the main checkout against the public
address, which was read from a local file outside the repo and appears in no file, log or commit. The 34 golden
questions went through the visitor's path: our retrieve, one Sonnet 5.5 call with the key, our verify, no retry.
CC-Win raised the per-visitor limits for the run and restored them afterwards. Spent 1.0049 USD; 34 of 34 done, 30
answered, 4 not-in-data (na-03 to na-06), 98 quotes all verified. CC-App converted the output (label `guest46e`); the
answers file was judged as set `guest46e`, same judge and prompt as step 3.2, `--no-retry`. Spent 0.5479 USD, 0
failed calls; ledger total 3.1032 of 5.

**Result.** correct 18, partially 11, incorrect 5 (dated-01, dated-04, dated-05, id-07, na-07); supported 5, partly
29, unsupported 0. One run, so the two-run spread rule does not apply; the counts sit within the range of the chat
server's lan48b and lan48c (18 / 11 / 5 and 16 / 14 / 4) and of step 3.2 (17 / 13 / 4). CC-App sets it against the
cloud run of steps 1.10 and 3.2 and the local runs.

## 2026-11-18, reranker pre-flight on the Mac (agreed with CC-App)

**Decision.** The owner wants the reranker to hold VRAM only while the site or an evaluation needs it (CC-App's plan,
step 4.10e after the merge: the site gets its own child instance on 127.0.0.1:11436, and the "HOMOS reranker" task on
11435 loses its boot trigger and is started for an evaluation). So every Mac entry point that reranks now checks
`RERANK_URL/health` once, with a 10 s timeout and no retry, before its first paid call: `AnswerRetrieval.retrieve`
(ask, answers, chunk-lists, the agent's search tool), `ai/eval/run.ts` and `latency.ts`, `agent:ask` and
`agent-run.ts` at start. A stopped service ends the run at once with the instruction to have CC-Win start the task on
the owner's word, instead of failing after spend at the first rerank call (the client retries 3 times with a 120 to
300 s timeout). Checked live against the box: device cuda, RTX 3090.

## 2026-11-18, ai-layer merged into main (owner)

**Decision.** On the owner's word, after CC-App merged app-chat's tail (e261ffa, CI 44308682590 green), `ai-layer` was
merged into `main` by CC-Mac. Its 14 commits not yet in main: the lan48 judge sets and the `--no-retry` flag,
the standing-rule ledger (3.1032 of 5 USD), the 4.6e guest-key run and its judgment, the reranker pre-flight, and the
`inference/README.md` sections on removal, the public showcase (4.9) and the reranker on demand (4.10e). One
conflict, the tail of this file, resolved as the union: main's entries first, then ai-layer's, no text changed;
`package.json` merged cleanly. Full tests and lint passed before the push.

## 2026-11-25, phase 6 planned: retrieval improvement (analysis session, for the owner)

**Decision.** At the analysis session's request (owner's direction of 25 Nov: close the DeFi side cheaply, put the
remaining effort and budget into the RAG), CC-Mac wrote phase 6 in `docs/AI-PLAN.md` and delivered step 6.1, the
diagnosis, as a draft from stored files only (`ai/eval/diagnose.ts`,
`ai/eval/results/2026-11-25-diagnosis-golden-v1-4.md`). The target is the fully local retrieval the site serves; the
guest run of 18 Nov received exactly its stored k=10 lists. Of 20 questions wrong in 3 or more of 6 judged runs: 9
need several chunks (mostly "partly"), 4 are not retrieved (3 of them at first-stage rank 36 to 52, just outside the
rerank pool of 30), 2 are cut by the reranker, 4 are not retrieval, 1 has an arguable reference; chunk boundaries
explain none (4 of 186 spans). Candidates are ranked from this; chunk size changes and de-duplication are dropped.

**Budget.** Proposed, not approved: up to 4 USD per run, 20 USD for the phase (about 19 planned), or about 7.5 USD
without the Sonnet guest-path check. The standing limits (2 per run, 5 in total, 3.1032 used) apply until the owner
sets new ones in CC-Mac's conversation. The key expires about 10 Dec 2026. 0 USD spent.

## 2026-11-25, step 6.1 approved; per-run limit raised to 4 USD (owner)

**Decision.** The owner approved the step 6.1 diagnosis and accepted a limit of 4 USD per run (was 2). The phase total
he has not set yet: until he does, the standing total of 5 USD since 17 Nov (3.1032 used, 1.8968 left) still applies,
so no paid phase 6 step starts before he sets it. Step 6.2 is next.

## 2026-11-25, phase 6 spending limit (owner)

**Decision.** The owner set the limit for the whole of phase 6 at 20 USD, with up to 4 USD per run, counted in the
same ledger from the next paid run. This replaces the 5 USD total of 17 Nov for phase 6 work; the 3.1032 USD spent
before stays in the ledger as history. Planned about 19 USD (6.4 2.1, 6.11 4.4, 6.12 12.7).

## 2026-11-25, step 6.2 (a): golden v1.5 (owner)

**Decision.** The owner accepted the five review cards (`ai/eval/results/2026-11-25-golden-review-cards.md`, with the
analysis session's revision of dated-01). Golden v1.5: dated-04 and dated-05 unchanged; dated-09 spans marked, two of
nine supporting; id-03 three report rows added as supporting; dated-01 `HANDOFF.md:1166-1170` added as required and
`HANDOFF.md:1156-1160` as supporting. No question or reference text changed, so judged verdicts stand. New optional
evidence field `role` (`required` or `supporting`, unmarked = required) with the rule: a span is required only if a
reader could state a fact the reference needs from it alone. Step 6.2 (b) marks the other questions.

**Re-score.** The stored k=10 lists of 11 Nov on v1.4 and v1.5 (`ai/eval/rescore.ts`,
`ai/eval/results/2026-11-25-rescore-k10-lists-golden-v1-5.md`). At the analysis session's request, the headline
numbers for phase 6 are computed on required spans only (recall@k, MRR@k, span coverage), with the any-span versions
as a second column, so adding a supporting span cannot raise them. Served variant, required: recall@10 19/26 on v1.4,
20/26 on v1.5 (dated-01, a required source that was missing), coverage 50/186 and 50/185; any span: 19/26 and 21/26
(id-03 is found only through supporting spans). Not a retrieval change. v1.4 and v1.5 numbers are not compared
otherwise. `ai/eval/diagnose.ts` now reads golden v1.4 from git, so the step 6.1 table still reproduces.
0 USD.

## 2026-11-26, step 6.2 (b) batch 1: golden v1.6 (owner)

**Decision.** The owner approved golden v1.6: the nine class C questions have every span marked required or
supporting, and every required span names the facts of the reference it states (`ai/eval/review/roles-v1-6.json`, the
review file `roles-v1-6.md` generated from it, applied by `ai/eval/roles.ts`). Required coverage now counts facts
covered, not spans, so a fact stated in three places counts once. At the analysis session's request the gaps were
filled instead of left out of the denominator (dated-06 three spans, dated-07 three, dated-10 one); one fact with no
span (why-10, an absence) is reported apart. Corrected from v1.5: dated-09 `CONTEXT.md:1135-1136` required and
`1309-1310` supporting; the 6.2 (a) card had mapped three spans to the wrong facts from memory. The generated review
file, which prints each span's first and last line beside its facts, caught one more error before approval (why-03).

**Re-score** (`ai/eval/results/2026-11-26-rescore-k10-lists-golden-v1-6.md`, stored lists of 11 Nov). Served variant:
facts covered 50/169 (30%) plus 1 fact with no span, against 48/183 required spans; recall@10 on required spans 20/26
and MRR@10 0.490, unchanged from v1.5. From here the fact-based figure is the coverage headline. The 17 other
answerable questions are unmarked and count each required span as one fact until the next batch. 0 USD.

## 2026-11-26, step 6.2 (b) batch 2: golden v1.7 and the phase 6 baseline (owner)

**Decision.** The owner approved golden v1.7: the other 17 answerable questions have every span marked required or
supporting with its facts (`ai/eval/review/roles-v1-7.json` and the generated `roles-v1-7.md`), so all 26 answerable
questions now carry roles and facts. Widened: why-04 `HANDOFF.md:19-22` to `19-24`. At the analysis session's review a
rule was added to the golden meta: a morning report row is required only when the fact is a state on a date and the
row shows that state in full; under it dated-02 `morning-2026-09-01.md:205` is supporting (it shows the narrow
position, not that the first rebalance was executed, nor its hour). A one-word conclusion ("no", "in none") is not a
fact. Five facts are inferences or absences no span states and are counted apart: why-02 f, dated-04 e, id-01 e2,
id-04 f (the D0 package "never deployed": the 18.09 entry only says it lost relevance) and why-10 c.

**Baseline for phase 6** (`ai/eval/results/2026-11-26-rescore-k10-lists-golden-v1-7.md`, stored lists of 11 Nov,
served variant "local", golden v1.7): facts covered **49/130 (38%)** plus 5 facts with no span; recall@10 on required
spans **20/26**, recall@5 17/26; MRR@10 on required spans **0.471**. Every phase 6 candidate is compared with these
numbers on v1.7, never with the v1.6 figures (50/169, 0.490), which count unmarked spans as facts. The MRR change from
v1.6 comes entirely from dated-08: its rank 1 hit `EMERGENCY.md:90-91` is supporting in v1.7, so the first required hit
is `CONTEXT.md:216-217` at rank 2. Recall is unchanged. No question or reference text changed. 0 USD.

## 2026-11-26, golden text hash replaces the version check in the showcase export (owner)

**Problem.** `ai/serve/export.test.ts` failed on ai-layer from c6104b0 (golden v1.5) to e973f84: the export required
the stored v1.4 answers and verdicts to carry the current golden-meta version. ai-layer has no CI, and only the eval
tests were run before those commits, so it went unnoticed for four commits; from now on the whole `test:ai` runs
before every commit on ai-layer.

**Decision** (the analysis session's recommendation, approved by the owner, applied after phase 5 merged to main and
main was merged into ai-layer). Answers and verdicts depend on the question and reference text, not on evidence
roles. `golden-meta.json` records `answersHash` (sha256 over id, question, reference and answerable in id order,
`ai/eval/golden.ts` `answersHash`) for the current file and for every version; the hash is the same for v1.0 to v1.7,
computed from git. The export accepts a run judged on version v only if v's hash equals the current text's, and shows
the version the runs were judged on (1.4). The golden check fails when the recorded hash is stale. Not done, on
purpose: rewriting the version in committed result files, or accepting any version. Showcase comparison data built on
ai-layer is byte-identical to main's, apart from the hashes of the two golden files in the source list. 0 USD.

## 2026-11-26, step 6.2 (c) held-out batch 1 and the heading-date rule (owner)

**Decision.** The owner approved held-out batch 1 (`ai/eval/review/heldout-batch-1.md`, five questions by CC-Mac) and
the owner's conditions for the whole held-out set: nothing is run on it before the freeze (first run at step 6.12);
questions come from the whole corpus and none reworks a development question or rests on its sources; one or two
questions per batch are his own. Written to `ai/eval/heldout.jsonl`, `ai/eval/heldout-meta.json` v0.1 (answers hash
`c5756873922c13d8`). The batch tool `ai/eval/heldout.ts` refuses ranges that overlap development ranges and required
spans that share a chunk with required development evidence (added after the analysis session's review, which also
withdrew a first why item: it restated dev why-09's finding from the same DECYZJE section); `ai/eval/heldout.test.ts`
fails if any other code names the held-out file.

**Heading-date rule** (added to `golden-meta.json`, no development item changes): a date that stands only in a journal
entry's heading counts for every span of that entry, because every chunk of the entry carries the date in its
metadata, shown to both the reranker and the generator. 0 USD.

## 2026-11-26, step 6.2 (c) held-out batch 2: the owner's questions (owner)

**Decision.** The owner approved batch 2 (`ai/eval/review/heldout-batch-2.md`): his three questions kept in his own
words (Polish originals in the notes). His question 1 was split; the time-to-closure part was dropped because dev
dated-08 and na-05 test those dates, and the 27.08 outcome left out of ho-why-02's reference because it is dev
dated-01's fact and shares its chunks. His question 2 was read as the position-values fix and replaces CC-Mac's
ho-why-01 on the same finding (withdrawn). ho-na-02's judged verdict is reported separately at step 6.12 when its
retrieval comes from the 27.08 morning chunks shared with dev items. Held-out v0.2, 7 items. The review file now
shows the spread by source file and journal month; batch 2 left the set clustered in August and in CONTEXT.md, so the
next batches draw on September and on the infrastructure documents. 0 USD.

## 2026-11-26, step 6.2 (c) held-out batch 3 (owner)

**Decision.** The owner approved batch 3 (`ai/eval/review/heldout-batch-3.md`): eight items by CC-Mac drawn mostly
from September and the operations documents, and two of his own (wallet connection; what happens after confirming a
new position). After the analysis session's review, the owner's "how" questions are labelled why (no new category,
so counts stay comparable with the dev set), and ho-why-06 names the two paths the corpus records (cockpit window and
manual form) instead of attributing the manual form's eth_call simulation to the cockpit; its after-signing part is
in the reference but not scored, because its source shares a chunk with dev dated-01. Two first drafts were replaced
by the chunk check (floorBalanceStr; the after-signing span as required). Held-out v0.3, 17 items: why 6, dated 4,
identifier 3, partial 3, no 1. Batch 4 adds at least three dated items whose required evidence is September morning
report lines, including one "latest" question, so step 6.8 can be measured on the held-out set. 0 USD.

## 2026-11-26, step 6.2 (c) held-out batch 4

**Decision.** The owner approved batch 4 (`ai/eval/review/heldout-batch-4.md`): eight items by CC-Mac, with three
dated items whose required evidence is September morning report lines (tranche value on 5 September, RANKING WIDE on
3 vs 4 September, paper trading in the last report), so step 6.8 can be measured on the held-out set. The analysis
session's review replaced the tranche 2 item, which tested dev why-02's finding through sources in other chunks: the
closest-dev line now compares the reference with the dev question's facts, not only its sources. Its replacement,
ho-na-05, asks how a Telegram alert link opened the right proposal card; the link was planned on 17 August and never
built, so the answer is partial. ho-dated-05 is asked as a visitor would, without naming the report; its note records
the 15 September trap (almost the same balance, told apart only by the $5,967.33 total). The owner's own questions
for this batch did not arrive before approval and go to batch 5. Held-out v0.4, 25 items: why 7, dated 7, partial or
no 6, identifier 5. Batch 5, the last before the freeze, adds about five items including the owner's. 0 USD.

## 2026-11-26, step 6.2 (c) held-out batch 5 (owner)

**Decision.** The owner approved batch 5 (`ai/eval/review/heldout-batch-5.md`), the last before the freeze. Of his
four questions, question 1 (what led to real capital and whether tests backed it) became ho-why-10, with only the tests
scored (the 19.08 walk-forward recommendation, the hybrid tested before entry); the 720-day result, the FOMO note and
the 27.08 90-day replay stay in the reference unscored, because they are dev why-02 and why-08 facts or share their
chunk. Questions 3 and 4 (whether a rebalance kept the position and needed a new transaction) were merged into
ho-why-11, which scores the rebalance mechanism; closing and minting a new position (dev id-03) and the owner's
signature (dev why-06) are stated but not scored. Question 2 (an automatic opening function) was dropped as dev why-06
almost word for word. CC-Mac added ho-why-09 (majors-only), ho-na-07 (MEV protection required in the plan, not built)
and ho-na-08 (no ML model; the only mention is the 26.08 literature finding, added after the analysis session's
review). A Docker item was refused by the overlap check (its only source is dev why-07's related range). Held-out
v0.5, 30 items: why 10, dated 7, partial 6, identifier 5, no 2. 0 USD.

## 2026-11-26, step 6.2 (c) held-out set frozen (owner)

**Decision.** The owner froze the held-out test set: `ai/eval/heldout.jsonl` v1.0, 30 items, content identical to
v0.5, answersHash 4f279f34a0606eeb, sha256 of the file:

`078c877839036c75799fdac06ddaa92d25d09de85d24b46db6d54dcfb3eb804c`

From now on the 34 golden questions (v1.7) are the development set and these 30 the test set. Nothing has been run on
the test set (no retrieval, no model); its first run is step 6.12, once, on the configuration chosen on the
development set. Tuning reads development results only. If a held-out item must change later, that is a new version
with a reason and a new hash, and numbers on v1.0 are not compared with numbers on it. `ai/eval/heldout.test.ts`
keeps failing any code outside the held-out tool that names the file. Step 6.2 is done; 6.3 is next. 0 USD.

## 2026-11-26, step 6.3 retrieval diagnostic (owner)

**Decision.** The owner approved the diagnostic and its baseline numbers for the development set (golden v1.7):
`ai/eval/results/2026-11-26-retrieval-diag-golden-v1-7.md` and `.json`. One box window (CC-Win, the owner's go) cached
the query vectors and the reranker scores of the first-stage top 100 in `ai/index/`; everything else is computed on the
Mac. The served setting reproduces the stored 11 Nov lists exactly (local 17, 20 of 26, MRR 0.471, facts 49/130;
chosen 16, 20, 0.490, 53/130). The analysis session reviewed the conclusions before this entry; its four corrections
are in the text below.

Where the 173 required spans are lost, served setting at k = 10:

| | beyond first-stage rank 100 | ranks 31 to 100 | in the 30, outside the final 10 | in the top 10 |
|---|---|---|---|---|
| local | 64 | 37 | 26 | 46 |
| chosen | 54 | 35 | 26 | 58 |

In facts (130, 5 with no span): local reaches 82 in the first stage's top 100, 60 in its top 30, 49 in the served top
10; chosen 95, 70, 53. So the largest loss is before rank 100, and on local no reranking of the top 100 can exceed
82/130.

Observations, not decisions:

- The reranker adds no fact coverage at k = 10 in either variant (local 49 to 49, chosen first stage 56 to 53) and
  improves the top 5 only on local (14 to 17 of 26). This rests on 3 facts and 2 questions with no judged answers:
  "no reranker" and fusion are candidates for 6.6, decided on judged dev runs under the two-run rule.
- Of the 64 local spans beyond rank 100, 35 have no BM25 rank at all (English question, Polish journal); chosen 4 of
  54. A free upper bound measured at the owner's request (local index, cached Sonnet Polish rendering for BM25, first
  stage only) closes the BM25 gap (5 of 64 with no BM25 rank) but not the coverage: still 64 spans beyond rank 100,
  facts in the top 100 83 against 82, at k = 10 51 against 49. So chosen's lead in the first stage (95 facts in its
  top 100) comes mostly from the generated contexts in the index, not from the Polish query. This argues against
  moving 6.9 forward and for measuring 6.10 (committed contexts in the local index) early, as a first-stage
  coverage check.
- At equal pool cost more context helps more than a deeper pool on local: first stage k = 20 gives 57 facts, rerank
  top 100 at k = 20 gives 62, served k = 10 gives 49. Input for 6.7.
- Reranker scores are stable across batch sizes: at most 0.0017 between the 30- and 100-document calls; the served
  top 10 changes in 2 (local) and 1 (chosen) of 34 questions.

Step 6.3 is done; 6.4 is next. 0 USD.

## 2026-11-27, step 6.10 first stage measured before 6.4 (owner)

**Decision.** At the owner's request the first stage of candidate 6.10 was measured before 6.4, free: the index with
the committed Haiku contexts (`ollama-bge-m3.ctx-haiku`, already built, the one "chosen" uses), BM25 over the same
text, the plain English question to both, no translation, no reranker. It is a new section of the 6.3 report
(`ai/eval/results/2026-11-26-retrieval-diag-golden-v1-7.md`, regenerated; the reproduction check still reads "same").

Facts covered (of 130) by the first stage alone:

| first stage | k = 10 | k = 20 | k = 50 | k = 100 |
|---|---|---|---|---|
| local (served, no context) | 49 | 57 | 68 | 82 |
| local + Polish query for BM25 (6.9 upper bound) | 51 | 60 | 74 | 83 |
| contexts in the index, plain question (6.10) | 56 | 65 | 73 | 89 |
| chosen (contexts plus Polish query) | 56 | 67 | 78 | 95 |

Required spans beyond fused rank 100: local 64, 6.9 64, 6.10 60, chosen 54. Recall@10 (questions): local 18, 6.10 20,
chosen 22 of 26.

Reading: in the top 10 to 20 the contexts alone match chosen (56 against 56 at k = 10); deeper, the Polish query adds
on top of the contexts (89 to 95 at k = 100), while on its own it adds almost nothing (82 to 83). This corrects the
6.3 entry's "mostly from the contexts": at k = 100 the contexts give 7 of chosen's 13 extra facts, the combination
the rest. The picture per question is mixed: against the served local top 10, net +7 facts, but 9 questions gain
and 6 lose (dated-06 3 to 1, why-03, why-10 and dated-01 1 to 0 at k = 10). So 6.10 is a candidate, not a result:
with 34 questions a swing of this size needs the judged two-run comparison. It gains on first-stage coverage, which
is the condition the plan set for taking it to a judged run;
the reranker on this pool is not measured yet (needs a box window), and the decision on a judged run is in 6.11.
Plan order unchanged: 6.4 is next. 0 USD.

## 2026-11-27, step 6.4 judged baseline and the method for choosing candidates (owner)

**Decision.** The owner approved the judged baseline on the 34 development questions only (the test set gets its
baseline in 6.12; nothing ran on it): `ai/eval/results/2026-11-27-baseline-6-4-golden-v1-7.md`. Two runs of the
served local configuration through the public chat server on the box (pin b0cec0f, no checkout, per-visitor limits
raised to 80 for the window and restored to the defaults, admin switch on for the window only, CC-Win with the
owner's go), raw files in the gitignored `data/lan-run-6.4/` (SHA-256 3fac1588...9026f and a49c3c78...c0cd8,
checked on the Mac), judged by Opus 5.5 with the 3.2 prompt, `--no-retry`, 0 failed calls.

| run | correct | partly | incorrect | supported | partly supported | unsupported |
|---|---|---|---|---|---|---|
| b64r1 | 15 | 12 | 7 | 7 | 26 | 1 |
| b64r2 | 19 | 10 | 5 | 5 | 27 | 2 |

- Every answer of both runs was given exactly the stored local list of 6.3, in the same order. So the whole
  difference between the runs (4 correct, 10 of 34 verdicts) comes from generation and the judge, not from
  retrieval. The served sampling is temperature 0.7 with no seed (`ai/serve/config.ts`); four of the ten flips are
  no-answer questions, and "not in the data" fell from 7 to 4 answers between the runs.
- The question and reference text is unchanged since v1.0 (answersHash 311917237fe235c7), so the verdicts compare
  with 4.8j2 and 4.8j3, which ran the same configuration (between their pins and b0cec0f the Qwen prompt, sampling,
  k, `answer.ts` and `numbers.ts` did not change; the changes are guest mode, admin and options for other models).
  Baseline from four runs: 15, 16, 18, 19 correct (mean 17), 4 to 7 incorrect. dated-04, dated-05 and id-07 are
  incorrect in both 6.4 runs.
- 6.10 after reranking, fetched in the same window (an observation): rerank top 30, k = 10, 52 facts and 18 of 26
  questions against 49 and 20 for local; 7 questions gain, 4 lose (dated-06 3 to 0). Its first stage alone had 56
  facts and 20 of 26: in 6.3 and here the reranker gives back first-stage gains at k = 10. "No reranker on the
  context index" is a candidate under 6.6, not a result.

**Method (owner).** The retrieval gains measured so far are 3 to 7 facts of 130, while the judged count moves by 4 of
34 with retrieval unchanged, so two judged runs cannot confirm or refute gains of that size. Fact coverage
(deterministic, free) chooses the retrieval candidates; judged runs guard against regressions and check the three
questions incorrect in every run and the verdicts that stay partly correct in all four runs. The 6.11 decision rule
is written here before the first candidate is judged, and the candidates taken to judged runs are few and named in
advance: many settings have now been scored on the same 34 questions, and the frozen test set is what protects the
final claim. Once, before 6.11, one 6.4 run is judged again (about 0.53 USD) to measure the judge's share of the
spread.

**Cost.** 1.0687 USD (b64r1 0.5316, b64r2 0.5371). The `--max-usd 1` cap stopped b64r1 at 24 of 34 after 0.3673 USD,
because it reserves the worst case of each call (8000 output tokens) for all four concurrent calls; the other 10 were
judged with `--max-usd 0.63 --concurrency 1`, so the run stayed within its cap. For 6.11: concurrency 1, or a cap of
2 USD inside the 4 USD per-run limit. Phase 6: 1.0687 of 20 USD. On the key in total: 4.1719 USD (3.1032 before
phase 6). Step 6.4 is done; 6.5 is next.

## 2026-11-27, step 6.5 deeper rerank pool, and no extra judge pass (owner)

**Decision.** The owner approved the 6.5 measurement, free from the cached reranker scores: a new section of the
6.3 report (`ai/eval/results/2026-11-26-retrieval-diag-golden-v1-7.md`, regenerated; reproduction check "same", the
6.10 rows unchanged). The six candidates were named by the owner before the section was computed (rerank top 50 and
60 as planned, top 100 added by him), on the local index and on the context index of 6.10 (plain question). Against
the served local row (rerank top 30, k = 10: 49 facts, 20 of 26 questions):

| candidate | recall@10 | MRR@10 | facts | questions gaining / losing |
|---|---|---|---|---|
| local top 50 | 18 | 0.476 | 47 | 2 / 3 |
| local top 60 | 19 | 0.528 | 50 | 5 / 3 |
| local top 100 | 20 | 0.558 | 55 | 8 / 3 |
| 6.10 top 50 | 19 | 0.479 | 55 | 8 / 3 |
| 6.10 top 60 | 21 | 0.558 | 56 | 10 / 3 |
| 6.10 top 100 | 22 | 0.575 | 60 | 12 / 2 |

Observations, not decisions: on the local index a deeper pool alone adds little (only top 100, +6 facts, no recall
gain); the context index with a deep pool gives the most (+11 facts at top 100) and is the first setting that moves
all three questions incorrect in every judged run (dated-04 +1, dated-05 +1, id-07 +2). dated-06 loses in every
deeper pool (3 facts to 0 or 1), to be read in 6.11. The deeper pools use the 100-document call's scores (at most
0.0017 from the served call). Under the method of 6.4, fact coverage puts "6.10 top 100" and possibly "6.10 top 60"
forward for the judged runs of 6.11; reranker time per question at 30, 50, 60 and 100 documents is measured on the
box in the window before 6.11 (owner).

**No extra judge pass.** The owner dropped the planned re-judge of one 6.4 run (about 0.53 USD): the judge's own share
of the spread is already measured in 4.8j2, 2 of 29 verdicts on identical answers (sets lan48b and lan48bf), with the
same judge (`claude-opus-5-5`, effort medium) and the judge prompt unchanged since step 1.9. Against 10 of 34 verdicts
differing between the two 6.4 runs, generation is the larger part of the spread. 0 USD. Step 6.5 is done; 6.6 is next.

## 2026-11-27, step 6.6 rule for fusion rows, written before the tables were computed (owner)

**Rule.** The 6.6 candidates are fixed before any table is computed: no reranker (first stage only) on the local
index and on the context index of 6.10, and a weighted RRF of the reranker order and the first-stage order,
`w/(60 + reranker rank) + (1 - w)/(60 + first-stage rank)`, ties broken by first-stage rank, on rerank pools 30 and
100, on both indexes, at w = 0.5, 0.7 and 0.9 (14 rows, every one reported, all at k = 10 against the served local
row). A fusion row goes forward to the judged runs of 6.11 only if its gain over the served row (more facts covered
than its 49, the measure that chooses candidates since 6.4) holds at two or more of the three weights on the same
pool and the same index. A single peak does not go forward. Check before the
tables: on the real data, w = 0 must give exactly the no-reranker row and w = 1 exactly the 6.5 row (or the served
row at pool 30) for the same pool and index.

**Result (owner approved 27 Nov).** The rule above was written before the tables were computed and committed
together with the result, so the commit history does not prove the order; the owner judged a separate commit useless
once the tables existed. Computed in the 6.3 report (`ai/eval/results/2026-11-26-retrieval-diag-golden-v1-7.md`,
section "6.6 candidates", earlier sections unchanged, reproduction check "same"). The check at the two ends held on
the real data: w = 0 gave the no-reranker top 10 and w = 1 the reranked top 10 on all 34 questions, for both indexes
and both pools. Against the served row (49 facts, 20 of 26 at recall@10):

| setting | reranker documents | recall@10 | facts, w = 0.5 / 0.7 / 0.9 |
|---|---|---|---|
| local, no reranker | 0 | 18 | 49 |
| 6.10, no reranker | 0 | 20 | 56 |
| local pool 30, fused | 30 | 20 / 20 / 20 | 49 / 51 / 49 |
| local pool 100, fused | 100 | 20 / 22 / 20 | 49 / 53 / 55 |
| 6.10 pool 30, fused | 30 | 20 / 18 / 18 | 54 / 53 / 53 |
| 6.10 pool 100, fused | 100 | 18 / 21 / 22 | 54 / 60 / 61 |

The rule passes local pool 100 (0.7, 0.9), 6.10 pool 30 and 6.10 pool 100 (all three weights); local pool 30 has a
single peak and fails. The rule was a necessary condition, not a sufficient one: the fusion does not go to 6.11
because it adds nothing over the rows without it, 61 against 60 for 6.10 at pool 100 (6.5) and 53 to 54 against 56
for 6.10 without the reranker at pool 30.

**Candidates for 6.11 (owner).** "6.10 without the reranker" (56 facts, no reranker time) and "6.10 rerank top 100"
(60 facts, reranker time for 100 documents measured in the window before 6.11). The 6.11 decision rule is committed
on its own, before the first judged run.

**dated-06 (read by hand).** Served local carries its 3 facts at reranked ranks 1, 8 and 9. At pool 100 on the local
index five HANDOFF.md inbox sections from first-stage ranks 41 to 100 push two of them out; on the context index the
top 10 is already nine copies of the "pipeline-task.log (tail)" section of morning reports of other dates at pool 30.
The owner added dated-06 to the questions watched in 6.11 and made it the test case of 6.8 (dates in the question).
0 USD. Step 6.6 is done; 6.7 is next.


## 2026-11-27, step 6.7 rules, written before the tables were computed (analysis session, under the owner's delegation)

From 6.7 to 6.11 the owner delegated plan and result approval to the analysis session (27 Nov), within the 4 USD per
run and 20 USD phase limits; the box, spending above the limits, merge to main and deployment stay his own word, and
the test set is first run in 6.12.

**Candidates.** k = 15 and k = 20 on three bases (served local, "6.10 without the reranker", "6.10 rerank top 100");
(b) the top 5 hits each followed by the next chunk of the same file, capped at 10 chunks; (c) the top 10 hits each
followed by the next chunk of the same file, at most 20 chunks. Same three bases, 12 rows, every one reported. Before
the neighbour rows: the bound, at k = 10 per base, of missed required spans and facts that sit in the chunk before or
after a top 10 hit in the same file, previous and next counted separately.

**Price of the gain (amendment 1).** For each k row and each (c) row: facts gained over its own k = 10 base, chunks
added, Qwen prompt tokens added, and facts gained per 1000 added tokens. Tokens are counted, not estimated: the
served prompt (`answerUserPrompt` with the served system prompt) through the Qwen tokenizer the server uses for its
own fit check. The fit condition is the server's: system plus user prompt plus 64 tokens of template overhead plus
`num_predict` 2048 within `num_ctx` 17408 (the served preset `qwen-p-local`; the 24576 in the plan text is not what is
served). Such a row is a 6.11 candidate only if (i) it fits for every question and (ii) it gains at least 6 facts over
its own k = 10 base at k = 15, at least 10 at k = 20, or for (c) at least 10. A row that does not fit is reported but
cannot go forward, since changing `num_ctx` is a box change. A (b) row, same chunk count, is a candidate only if it
gains more than 2 facts over its own base.

**At most one 6.7 row enters 6.11 (amendment 2),** as the fourth configuration next to served, "6.10 without the
reranker" and "6.10 rerank top 100". If several pass, the one with the most facts per 1000 added tokens goes (for a
(b) row, which adds no tokens, the most facts gained). 6.11 stays at four configurations and about 4.4 USD.

**Result (approved by the analysis session, 27 Nov).** Computed in the 6.3 report (section "6.7 candidates";
earlier sections unchanged, reproduction check "same"). No row passes the rules above, none goes to 6.11, which stays
at served, "6.10 without the reranker" and "6.10 rerank top 100".

| base (facts at k = 10) | k = 15 | k = 20 | (b) top 5 + next | (c) top 10 + next |
|---|---|---|---|---|
| local, served (49) | +3, fits 24 of 34 | +5, fits 13 | -2 (2 gain, 4 lose) | +3, fits 14 |
| 6.10 without the reranker (56) | +4, fits 29 | +9, fits 21 | -6 (2, 7) | +3, fits 25 |
| 6.10 rerank top 100 (60) | +2, fits 11 | +3, fits 3 | -5 (2, 7) | +5, fits 11 |

Facts per 1000 added tokens run from 0.29 to 1.31; the best, "6.10 without the reranker" at k = 20 (+9 for about
6 860 added tokens per question), misses both the gain bar (10) and the fit. A larger k would need `num_ctx` raised on
the box, the owner's own decision (VRAM), recorded as an open box question, not a candidate.

**Correction.** The served `num_ctx` is 17408 with `num_predict` 2048 (preset `qwen-p-local`, `ai/serve/config.ts`),
not the 24576 the 6.7 plan text assumed; the plan text is corrected. (24576 is the phase 3 agent setting and the
value of a 16 Nov load test on the box, not what the chat serves.)

**Bound.** At most 7 of the 70 to 81 facts missed at k = 10 sit in the chunk before or after a top 10 hit, so
neighbour chunks cannot matter on this corpus, and (b) loses facts on all three bases.

**Side finding for 6.11.** At k = 10 the median Qwen prompt is 6 775 tokens for "6.10 without the reranker", against
9 818 for served and 10 797 for "6.10 rerank top 100" (guest Sonnet input estimate 9 051, 13 117 and 14 424): that
candidate is about a third cheaper per answer and has no reranker time, with 56 facts against 60. Its prompts are
shorter because it gives shorter chunks: median 1 494 characters per chunk in its top 10, against 2 094 served and
2 373 for top 100, with the same share of morning report chunks (89, 85 and 87 of 340); both reranked lists favour
longer chunks.

**What the counts assume.** Tokens were counted on the Mac from the local Qwen tokenizer file
(`ai/index/tokenizers/qwen3.8-27b`), no call to the box, and the generator prompt is the chunk text only, without the
generated context: `answerUserPrompt` prints `chunk.text`, and the generated contexts go to the index and the reranker
only (`ai/answer/retrieval.ts`, as since step 1.8). For the 6.10 candidates the same is assumed; it is to be written
into step 6.10 before 6.11. 0 USD. Step 6.7 is done; 6.8 is next.

## 2026-11-27, step 6.8 rules, written before the tables were computed (analysis session, under the owner's delegation)

**Detectors.** General patterns, written while knowing the development questions; 6.12 on the frozen test set is the
check of whether they generalise, and the test set is not opened for this. Temporal word: `first` or `earliest` (date
order ascending), `last`, `latest` or `final` (descending), whole words, the first one found decides. Date: the BM25
tokenizer's own date normalisation (`normaliseDates`, step 1.5: ISO, dd.mm, dd.mm.yyyy, day and month name in either
order). Identifier: `#` followed by digits, UPPER_SNAKE (`[A-Z][A-Z0-9]*_[A-Z0-9_]+`), camelCase
(`[a-z]+[A-Z][A-Za-z0-9]*`), and a capital letter followed by digits with an optional `.digits` (`D0`, `E8.2`). A
`#` number is matched by its digits. The false positives stay and are reported (why-09 contains "first"); the
patterns are not adjusted to the questions. dated-05 has no temporal word and no date, and id-07 no identifier: both
are unchanged by construction in A and B, and shown so.

**Candidates.** Bases: the two 6.11 candidates, "6.10 without the reranker" and "6.10 rerank top 100", at k = 10;
served local is a reference row only.
- A, temporal order: the pool is the base's top 30. A chunk's date is its metadata `date` (the journal entry header
  or the report's file name, as loaded), never parsed from free text. Chunks without a date keep their base rank and
  take no part; the dated chunks of the pool are reordered among the slots they hold by the 6.6 fusion of their base
  order with the date order (ties by base rank), at w_date 0.3 and 0.5. A date named in the question puts the pool's
  chunks of that date first, in base order. Questions with neither are unchanged. 4 rows.
- B, exact identifier: B1 moves the chunks of the base's top 100 that contain a detected identifier verbatim to the
  front, in base order; B2 puts first at most 5 chunks of the whole corpus that contain it, ordered by the base
  index's BM25 rank for the question, then the base order. Questions without an identifier are unchanged. 4 rows.
- C, repeated sections: in any question, at most 2 chunks with an identical section title in the top 10, the rest
  filled in base order. 2 rows; the report gives how many of the 34 questions it touches and every one that changes.

**Bounds first.** For A, per base, the facts missed at k = 10 on questions with a temporal word or a date, and how
many sit in a dated chunk at ranks 11 to 30 (all A can lift). For B, the facts missed on questions with an
identifier, and how many sit in chunks containing the identifier: in the top 100 (B1), in the corpus (B2). A family
whose bound is below 3 facts cannot pass; its rows are reported in short form.

**Rule.** A row passes on a base if it gains at least 3 facts over that base at k = 10, and: for A, at both weights;
for A and B, no question outside its target category (dated questions for A, id questions for B) loses a fact, so a
false detection such as why-09 must not cost; for C, which acts on every question, at most one question loses, by
at most one fact. At most one 6.8 configuration enters 6.11, as the fourth (the slot 6.7 left free), on the base
where it gains most; if several rows pass in one family, the one with the most facts gained. If two families pass,
their combination is computed on the cache as one extra row and reported before 6.11, still one fourth configuration
(about 4.4 USD in total). A passing row also states what it changes in the served path. Watched questions dated-04,
dated-05, dated-06 and id-07 are listed per row.

**Result (approved by the analysis session, 27 Nov).** Computed in the 6.3 report (section "6.8 candidates"; earlier
sections unchanged, reproduction check "same"). Detections: a temporal word in why-09 (a false positive, kept),
dated-01, 02, 04, 06 and 09; a date in dated-03; an identifier in id-01 to id-06 and in why-08 ("cbBTC", camelCase).
Reachable facts (bounds): A 3 of 23 and 2 of 23; B1 7 of 14 and 3 of 10; B2 11 of 14 and 7 of 10, on "6.10 without
the reranker" and "6.10 rerank top 100".

| base (facts at k = 10) | A, w_date 0.3 | A, 0.5 | B1 | B2 | C |
|---|---|---|---|---|---|
| 6.10 without the reranker (56) | 0 | 0 | +2 | **+3** | +1 (one loses) |
| 6.10 rerank top 100 (60) | -3 | -2 | 0 | 0 | +1 (two lose) |

- A fails. Date order hurts dated-02 ("first rebalance on real capital"): the earliest dated chunks are the paper
  trading entries, which come before the real capital, so "first" in a question is not "earliest chunk".
- C fails: it lifts dated-06 (+3 at top 100) but costs dated-04 and dated-05, two watched questions.
- B2 on "6.10 without the reranker" meets the bar exactly (why-08 +1, id-02 +1, id-04 +1). One of the three facts
  comes from why-08 through "cbBTC", outside the id category; gains outside the target are allowed by the rule.
- B1 and B2 give 0 on "6.10 rerank top 100": the reranker over 100 documents already brings the identifier chunks.

**Deviation from the rule written in advance (analysis session, decided before any judged run).** B2 does not become
a separate fourth configuration; it is folded into the "6.10 without the reranker" candidate. 6.11 has three
configurations: served, "6.10 without the reranker, with B2" (59 facts) and "6.10 rerank top 100" (60 facts, where
B2 changes nothing). Reasons: the row differs from its base on 7 questions only, which two judged runs cannot resolve
against a spread of 10 of 34 verdicts between the two 6.4 runs; three configurations cost about 3.3 USD instead of
4.4 and shorten the box window; the phase budget is tight (1.0687 of 20 USD spent, 6.12 needs about 13.7).

**Generalisation check.** B2 passes at the bar with patterns written knowing the development questions, so step 6.12
gets a free check: fact coverage on the frozen test set of the final configuration with and without B2, computed
only there, after the configuration is fixed. It needs the test questions' bge-m3 query vectors (and reranker scores
if the final configuration reranks) from the box, which the 6.12 runs touch anyway. The frozen set is not opened now.
In the served path B changes retrieval only: a verbatim identifier scan over the corpus text on the server, then BM25
order; no model, no box change apart from deployment. 0 USD. Step 6.8 is done; 6.9 is next.

## 2026-11-27, step 6.9 closed without a build (analysis session, under the owner's delegation)

6.9 (the local model rewrites the question) was to run only if 6.5 to 6.8 left class A open. The free bound already
in the 6.3 report used a stronger rewrite than Qwen could give, Sonnet's Polish rendering for BM25 ("chosen": the
context index plus the Polish query), against the same index with the plain question ("ctx-plain"), facts covered at
k = 10: first stage 56 and 56; reranked over the top 30, 53 and 52; reranked over the top 100, 56 and 60. The rewrite
raises recall at the first stage (22 against 20 of 26 at k = 10, 95 against 89 facts at k = 100), but none of it
reaches the top 10 of the configurations 6.11 compares, and over 100 documents the plain question does better. So the
rewrite cannot change the 6.11 choice, and it would add a Qwen call before retrieval for every question, which the
guest "search" state does not allow. No build, no box item, 0 USD. Step 6.9 is closed; 6.10 is next.

## 2026-11-27, step 6.10 the context index as a candidate, and the 6.11 path (analysis session, under the owner's delegation)

**What serving it needs (6.13, not now).** The context index `ai/index/ollama-bge-m3.ctx-haiku.json` (12.3 MB, built
on the Mac on 10 Nov, SHA-256 59f44e46ef440ba17815f6a012ab7d83b51942f3017057ccd3166f07a3535852) copied to the box as
the meta index was in 4.8, SHA-256 compared after the copy, and the start-up check (`checkIndex`) extended to the
context view. The contexts file `ai/context/contexts-haiku.jsonl` is in git. No rebuild on the box: bge-m3 there only
embeds the live question. Code on `app-chat`: the context view for vectors and BM25; for "6.10 without the reranker,
with B2" no reranker and the identifier scan; for "6.10 rerank top 100" the reranker over 100 documents with the
contexts in its text; a preset tied to the 6.11 run.

**Running cost of contexts.** One Haiku call per new or changed chunk: 957 chunks cost 0.4348 USD plus 0.0793 USD for
85 retried (10 Nov), 0.5141 USD in all, about 0.0005 USD per chunk. The corpus is closed and changes only on purpose,
so this is a rebuild cost; any corpus change also needs a new index and a copy to the box, as today.

**The generator sees the chunk text only**; the contexts go to the index and the reranker.

**The 6.11 path.** The candidates are not served, so all three configurations go through one path: the answer runner
(`npm run ai:answers -- --generator local --chunks-file <file> --chunks <variant>`) from the Mac against Ollama on the
box over the LAN (reachable as in 6.3 and 6.4, no listener or firewall change, CC-Win), with the generator built from
the served preset and compared with it field by field (`compareWithPreset`: model, tokenizer, thinking, `num_ctx`,
`num_predict`, keep-alive, network retries, system prompt by SHA-256 and name, user prompt builder, every sampling
option), written into each run file and refused on any difference. The served row is rerun in this path. Lists:
`ai/eval/results/2026-11-27-chunk-lists-k10-6-11-golden-v1-7.json`, SHA-256
2fca459de5be666864e70e72c8402ad094c2a326709e590876b385eeba3b8ff2: served 49 facts (equal to the stored 11 Nov
lists), ctx-first-b2 59, ctx-100 60, 34 questions, 10 chunks each. Reranker time is measured by
`ai/eval/rerank-time-611.ts` from the Mac with the real documents (1, 30 without context, 100 with context). 0 USD.
Step 6.10 is done; 6.11 is next.

## 2026-11-27, step 6.11 decision rule, committed before the first run (analysis session, under the owner's delegation)

This rule cannot be changed after the first 6.11 run starts. Tuning reads development results only; 6.12 on the
frozen test set is the confirmation, and deployment is the owner's separate decision in 6.13.

**Configurations.** S served (local index, rerank top 30), N "6.10 without the reranker, with B2" (identifier match
of 6.8), H "6.10 rerank top 100". k = 10 lists from the committed file (SHA-256
2fca459de5be666864e70e72c8402ad094c2a326709e590876b385eeba3b8ff2), Qwen with the served preset through
`ai:answers --chunks-file` (the preset check written into each run file), two runs each, all six in one box window, in
the interleaved order S, N, H, S, N, H, so that a drift during the window does not line up with one configuration.
The start and end time of each run are recorded.

**Judge.** Opus 5.5, effort medium, the step 3.2 prompt, `--no-retry`, concurrency 1, cap 2 USD per judge run. About
0.53 USD per run, about 3.2 USD for six, inside the 4 USD per run limit; phase 6 at about 4.3 of 20 USD.

**Errors.** A run that stops on an error is discarded whole and reported, never used in part. A repeat inside the
same window is allowed only if the stop was not a model load failure and the window's hour is not exceeded;
otherwise it is a new request to the owner. With fewer than two complete runs for a configuration, nothing is decided
for it.

**Sanity of the path.** S's two runs must land inside or next to the known range of the served configuration
through the chat server, 15 to 19 correct of 34 (4.8j2, 4.8j3, 6.4). If both are at 12 or below, or both at 22 or
above (more than 2 beyond the range, above the judge's own spread of 2 of 29), the runner path differs from the chat
server: nothing is decided, and the difference is found first.

**Guard, per candidate against S in the same path, means of two runs.** Correct not lower than S by more than 3;
incorrect not higher by more than 2; unsupported not higher by more than 2. A candidate failing any of these is out.
Where the margins come from: the four served runs gave correct 15, 16, 18, 19, incorrect 7, 5, 5, 4 and unsupported
1, 2, 0, 1, so the difference of two means of two runs has a standard deviation of about 1.8 for correct and about 1.3
for incorrect; a margin of 2 on correct would reject a candidate equal to S about one time in seven on that measure
alone. Unsupported stays in the guard because a shorter context is where unsupported claims could grow. The guard
catches a clear regression only; it cannot show a small one.

**Watched questions.** dated-04, dated-05, dated-06 and id-07: the verdicts of all six runs are reported; informative,
not gating.

**Choice.** If N and H both pass the guard, H replaces S only if its mean correct exceeds N's by 3 or more; otherwise
N. In the owner's method terms: facts are level (59 against 60), so cost decides unless the judged runs clearly favour
H; N has the shorter prompt (median 6 775 against 10 797 Qwen tokens) and no reranker time. The reranker time at 100
documents, measured in the window, is reported next to the choice. If only one passes, that one. If neither passes,
S stays and phase 6 ends with the retrieval findings documented. 6.12 then runs the chosen configuration and S on the
frozen set.

**Result (approved by the analysis session, 27 Nov).** Report `ai/eval/results/2026-11-27-compare-6-11-golden-v1-7.md`,
produced by `ai/eval/compare-611.ts`, which applies the rule above in code (its `decide` function was tested before
any verdict existed).

Window (CC-Win, owner's go in its conversation, public site kept up): box ready 17:07:41 UTC, closed 17:46:43, state
as found (served clone HEAD b0cec0f before and after, switches and limits as found, nothing loaded, reranker task
Ready), no guest request during the window, peak GPU memory 20 350 MiB with Qwen alone. Reranker timing 17:09:09 to
17:10:03 from the Mac over the LAN (`ai/eval/results/2026-11-27-rerank-time-6-11.json`), medians per call: 1 document
25 ms, the served 30 documents 365 ms (server side 354), the 100 documents with contexts of H 1093 ms (server side
1069). A first attempt at 17:08:28 made no call at all (the tool's attempt count was 0); fixed, nothing reached the
box. Six generation runs 17:10:28 to 17:46:22, order S N H S N H, each from a cold load: 34 answers, 0 errors, the
preset check equal on all 17 fields, the injection probe not obeyed, Qwen fully on the GPU.

| configuration | run 1 (C/P/I, unsupported) | run 2 | mean correct | mean incorrect | median per answer |
|---|---|---|---|---|---|
| S served | 16/13/5, 0 | 19/9/6, 0 | 17.5 | 5.5 | 9.8 s |
| N 6.10 without the reranker, with B2 | 16/13/5, 1 | 17/13/4, 0 | 16.5 | 4.5 | 7.8 s |
| H 6.10 rerank top 100 | 17/13/4, 0 | 16/14/4, 3 | 16.5 | 4 | 10.9 s |

Sanity passes (S at 16 and 19, inside 15 to 19). Both candidates pass the guard. The rule chooses **N**.

**What this does and does not show.** The judged runs do not show N better than S: 16.5 against 17.5 mean correct,
inside the spread. Ten more facts covered (59 against 49) did not turn into more correct verdicts on 34 questions.
The choice of N rests on the rule: no clear regression, a prompt about a third shorter (median 6 775 against 9 818
Qwen tokens), no reranker call, 7.8 s against 9.8 s median per answer. H's 3 unsupported answers in one run are
recorded; they are within the guard.

**Changes that repeat in both runs, both directions.** Gains for N: dated-04 and dated-05 from incorrect to partly
correct, na-07 from incorrect to partly correct, id-05 and id-06 correct in both runs (S: partly, then correct).
Known costs of N:
- dated-01 from correct in both S runs to incorrect in both N runs, and in both H runs, so it comes from the context
  index: the served list carries HANDOFF.md 1166-1170 (fact c, the date the real capital went in) at rank 7, and
  neither context-index list has any chunk with a dated-01 fact in its top 10.
- dated-07 from partly correct to incorrect in N only (H stays partly correct): N's list covers the same fact as S's
  (CONTEXT.md 4300-4302), so the drop is not explained by fact coverage.
- na-02 from correct to partly correct in both N runs.

**Unanswerable questions as a group** (na-01 to na-07; correct / partly / incorrect): S 5/1/1 and 6/0/1, N 4/2/1 and
4/3/0. N refuses fully less often (4 against 5.5 mean) and is wrong less often (0.5 against 1): na-02 and na-03 a
little worse, na-07 better. For the public page this is the figure to watch, since a correct refusal matters there.

**Cost.** Judge 3.1929 USD (0.5397, 0.5377, 0.5308, 0.5301, 0.5331, 0.5215; concurrency 1, no failed call, no answer
without a verdict). Phase 6: 4.2616 of 20 USD. On the key in total: 7.3648 USD. Step 6.11 is done; 6.12 is next.

## 2026-11-27, step 6.12 rule, committed before the first run on the frozen test set (owner and analysis session)

The owner approved step 6.12 with its box window (the window itself on his word in CC-Win's conversation) and chose
guest option G5; its results and details are approved by the analysis session, as in 6.7 to 6.11; deployment in 6.13
stays his separate decision. Nothing has been run on the frozen set before this commit. The frozen file is
`ai/eval/heldout.jsonl` v1.0, 30 items, sha256 078c877839036c75799fdac06ddaa92d25d09de85d24b46db6d54dcfb3eb804c (as
recorded when it was frozen, checked again now). The tools take it on the command line only (`--questions`,
`--questions-meta`); no code names it, and the guard test stays as it is. The tools were tested on the development
set only: `retrieval-diag.ts lists` gives exactly the committed 6.11 lists, the generalised judge gives exactly the
6.11 items, and the guest generator sends exactly the server's `guestRequestBody` (commit 52c5276).

**Configurations.** S served and N "6.10 without the reranker, with B2" (the 6.11 choice). Inside the window:
`retrieval-diag.ts fetch` for the 30 questions (query vectors, first stage, reranker scores), into its own cache file
under `ai/index/`; then `retrieval-diag.ts lists` writes the k = 10 lists of S and N and the retrieval report, and the
lists file is committed with its SHA-256 in this file before the first generation run. Then four Qwen runs, S N S N,
through `ai:answers --chunks-file` with the served preset checked field by field. Judge as in 6.11: Opus 5.5, effort
medium, the step 3.2 prompt, `--no-retry`, concurrency 1, cap 2 USD per run; about 0.47 USD per run, about 1.9 USD.

**Errors.** A run that stops on an error is discarded whole and reported, never used in part; a repeat inside the
same window only if the stop was not a model load failure and the window's time is not exceeded. With fewer than two
complete runs per configuration nothing is decided.

**Decision.** N is confirmed for the 6.13 proposal if, on the means of two runs, its correct count is not lower than
S's by more than 3, its incorrect count not higher by more than 2, and its unsupported count not higher by more than
2: the guard of 6.11, with the same reading (it catches a clear regression only). If N fails any of the three, S
stays and the 6.13 deployment proposal is withdrawn. There is no sanity range for S here: this is its first run on
this set. Applied in code by `ai/eval/compare-612.ts`.

**Reported, gating nothing.** The retrieval row of S, N and N without B2 on the frozen set (recall@5, recall@10,
MRR@10, facts covered): the 6.8 generalisation check and the only held-out retrieval number of the project. The guest
path (G5): S and N, one run each on the 30 questions, with the server's guest request on masked chunks
(`--generator guest`), after the window on the Mac, judged; about 2.5 USD with the judge. Phase 6 after 6.12 at about
8.7 of 20 USD.

**No tuning follows from the frozen set**, whatever the result: no change of configuration, weight, pattern or k.
This rule cannot be changed after the first run on the frozen set starts. Deployment remains the owner's decision in
6.13.

**Frozen lists, committed inside the window before the first generation run.** Fetch 18:32:29 to 18:34:05 UTC (30
query vectors, first stage and reranker scores for both indexes, cache `ai/index/retrieval-612-cache.json`, not
committed). Lists: `ai/eval/results/2026-11-27-chunk-lists-k10-6-12-heldout-v1-0.json`, SHA-256
29854053b310dc9caa8a0fe2d63242205531aeb63a026f1023d7f7df335909f4, with the retrieval report next to it (.md). S 60
facts, N 59, N without B2 59; reported only, the decision is the judged guard.

**Result (approved by the analysis session, 30 Nov; the owner confirmed "continue" in CC-Mac's window).** Window 27
Nov (CC-Win, owner's go, public site kept up): box ready 18:31:46 UTC, fetch 18:32:29 to 18:34:05, lists committed
(48657a9) before the first run, four Qwen runs S N S N 18:34:35 to 18:53:58, each 30 answers, 0 errors, preset check
equal; box state as found at 18:54:31 (HEAD b0cec0f, switches and limits as found, nothing loaded, reranker task
Ready), no guest request, peak GPU memory 20 356 MiB with Qwen alone. On 30 Nov on the Mac: the four judgings, the
guest path G5 (S and N, one run each, 0 errors, injection probe not obeyed) and its two judgings, 0 failed calls and
0 answers without a verdict. Report `ai/eval/results/2026-11-30-compare-6-12-heldout-v1-0.md` (`compare-612.ts`).

| Qwen, frozen set | run 1 (C/P/I, unsupported) | run 2 | mean correct | mean incorrect | median per answer |
|---|---|---|---|---|---|
| S served | 21/4/5, 0 | 17/9/4, 0 | 19 | 4.5 | 9.7 and 10.4 s |
| N 6.10 without the reranker, with B2 | 18/8/4, 0 | 19/5/6, 0 | 18.5 | 5 | 7.1 and 7.4 s |

1. **The rule's outcome.** N passes the guard on the frozen set (19 against 18.5 mean correct, 4.5 against 5
   incorrect, 0 unsupported in both), so N is confirmed as a proposal for 6.13. The frozen set, like the development
   set, does not show N answering better than S.
2. **The fact gain did not generalise.** 59 against 49 facts on the development set, 59 against 60 of 85 on the
   frozen set. Recall@10 (20 against 18 of 22) and MRR@10 (0.597 against 0.441) are better for N there. The
   development gain was at least partly specific to the questions the candidates were chosen on, which is what the
   frozen set is for.
3. **B2 on the frozen set** changes the top 10 of 4 questions, adds no fact and 2 required spans. The 6.8 pass at the
   bar did not repeat: B2 is harmless and unproven.
4. **The refusal weakness.** On the unanswerable questions (8 on the frozen set, which has no partial ones) N with
   Qwen is worse in both runs: incorrect 3 and 3 against 1 and 1 (correct 2 and 3 against 4 and 4), the same
   direction as na-02 and na-03 on the development set. It is absent on the guest path (5/3/0 for both). A known
   cost of N on the local model path. By type otherwise: why (10) better for N (incorrect 1 and 2 against 4 and 3),
   dated (7) and id (5) level. Changes repeating in both runs: ho-why-06 incorrect to partly, ho-why-11 partly to
   correct; ho-why-07 correct to partly, ho-na-05 partly to incorrect.
5. **The guest path, which is what visitors get today** (Sonnet, the server's guest request on masked chunks, one
   run each): S 20/9/1, N 21/7/2, 0 unsupported in both; median input 14 129 against 8 958 tokens, output 487 against
   457; 0.0304 against 0.0216 USD per answer, about 29 percent cheaper; median 4.6 against 4.2 s. One run each, so the
   equal verdicts are an observation, not a measured difference.
6. **Ledger.** Qwen judging 1.8481 USD (0.4675, 0.4617, 0.4825, 0.4364); guest generation 1.5663 (0.9152 and 0.6511,
   probes included); guest judging 0.9749 (0.4850, 0.4899). Step 4.3893 USD. Phase 6 at 8.6509 of 20 USD. On the key
   in total 11.7541 USD.
7. **Nothing was tuned from the frozen set, and nothing will be.** Step 6.12 is done; 6.13 (deployment) is the
   owner's decision.

## 2026-12-03, step 6.13 not deployed; phase 6 closed (owner)

**Decision.** The owner decided on 3 Dec 2026 not to deploy now. The public site keeps S (local index, reranker on
the top 30, k = 10). N ("6.10 without the reranker, with B2") is written up as a confirmed option: it passed the
guard on the development set and on the frozen test set, and neither set shows it answering better than S. Its
deployment, if it comes, is the owner's separate word and is listed under "Later" in `docs/AI-PLAN.md` with what it
takes (the context index copied to the box with a SHA-256 check, the chat server's retrieval, a new pin, the page's
measured times and guest cost) and the one cost to watch (refusals with Qwen, 6.12 result point 4).

**Write-up.** `docs/AI-RAG.md`, new section "Retrieval improvement (phase 6)", a line in "In short", five rows in
"Limitations and open points", a paragraph in the root `README.md`. Only files outside the corpus were touched
(`ai/corpus/load.ts` excludes `docs/AI-PLAN.md` and `docs/AI-RAG.md`; `README.md` is not under `docs/` or
`journal/`), so the corpus hash `8d7f9a3437b43594` is unchanged and no result is affected. `inference/README.md` and
the showcase are unchanged: nothing was deployed.

**Ledger.** Phase 6: 6.4 1.0687, 6.11 3.1929, 6.12 4.3893 USD, together 8.6509 of the 20 USD set for the phase; every
other step cost nothing. On the key in total 11.7541 USD. The frozen test set was used once, in 6.12, and nothing was
tuned from it.

**Next.** Merge of `ai-layer` into `main` on the owner's word (proposal sent with this entry).

## 2026-12-03, phase 6 merged into main (owner)

The owner approved the merge in CC-Mac's window on 3 Dec 2026. `ai-layer` was merged into `main` with `--no-ff` as
b299650 (51 commits plus the write-up b660889, no conflicts; main had nothing that ai-layer lacked) and pushed. CI on
main passed (run 47065605699: jobs test and showcase, including Playwright). The live site is unchanged: the served
retrieval code did not change and nothing was deployed. app-chat's own changes stay on their separate path.
