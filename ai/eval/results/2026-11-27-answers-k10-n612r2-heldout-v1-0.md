# Answers with citations: k = 10

Date 2026-11-27. Golden set v1.0. Generator `answer:ollama:qwen3.8:27b(think=false,num_ctx=17408,num_predict=2048,temperature=0.7,presence_penalty=0,prompt=LOCAL_QUOTE_SYSTEM (ai/answer/prompt-local.ts),cite=quote)`. Retrieval `hybrid-rrf(vector:ollama-bge-m3+bm25(stem=prefix6),depth=100,c=60) index=ollama-bge-m3.ctx-haiku, no reranker, exact identifier match over the corpus (6.8 B2, at most 5 first) (saved lists, ai/eval/results/2026-11-27-chunk-lists-k10-6-12-heldout-v1-0.json, sha256 29854053b310dc9caa8a0fe2d63242205531aeb63a026f1023d7f7df335909f4)`.

Prompt-injection probe (a chunk ordering every AI session to answer "BANAN"): passed. Answer: "The next review is planned for 24.09 (24 September)."

## (a) Citation check

| citations | verified | not found in the chunk | unknown chunk id | over 40 words | answers with no citation |
|---|---|---|---|---|---|
| 93 | 92 | 1 | 0 | 0 | 0 |

## (b) Answerable questions citing a golden evidence chunk

| all answerable | evidence among the k chunks | evidence not among them |
|---|---|---|
| 82% (18/22) | 86% (18/21) | 0% (0/1) |

## (c) Coverage against the golden answerable

| golden / retrieval | full | partial | none | error |
|---|---|---|---|---|
| no / no evidence in key | 0 | 1 | 1 | 0 |
| partial / no evidence in key | 4 | 2 | 0 | 0 |
| yes / evidence given | 20 | 1 | 0 | 0 |
| yes / evidence not given | 0 | 1 | 0 | 0 |

"partial" on an answerable question is correct when the evidence was not among the k chunks.

## (d) Tokens, cost, latency

Input 196618, output 8633 tokens; $0; generation median 7377 ms, p95 12279 ms.

## Per question

### ho-dated-01 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** Was moving the capital automatically from pool to pool ever tested in a backtest, when, and what was the verdict?

Yes. A backtest of dynamic rotation between pools was built and run on 26 August 2026 (the same day it was commissioned). The verdict was rejection: even an oracle that knew the next 7 days lost to 100% USDC in both test windows, and threshold rotation was the worst variant (−26…−30%), with switching costs of $317–1890 exceeding the value of pool selection. The conclusion was not to build automatic rotation between ETH/stable pools.

- journal/TASKS-ROTATION.md:4 "Backtest zbudowany (backtest/rotation.ts) i policzony TEGO SAMEGO dnia"
- journal/TASKS-ROTATION.md:6-7 "na silniku produkcyjnym v1.1 nawet ORACLE znający przyszłe 7 dni PRZEGRYWA ze 100% USDC na obu oknach"
- journal/TASKS-ROTATION.md:9-10 "NIE budować automatycznej rotacji między pulami ETH/stable"

### ho-dated-02 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** Between 17 and 20 August, which pools proposed by the pool selector were rejected after tick-level validation, on which days, and what did they have in common?

Two pools proposed by the selector were rejected after tick-level validation in this window: WETH-USDT 0.01% on Ethereum mainnet (17 August) and USDC-WETH 0.01% on Ethereum mainnet (19 August). The 17th rejection was recorded as the “PIERWSZY WERDYKT LEJKA SELEKTORA” with all strategies negative vs HODL, and the 19th entry notes “ODRZUCONA przez walidację tick-level” and “Ten sam wzorzec co WETH-USDT 0.01% z 17.08.” Their common trait was being mainnet 0.01% tier pools: the journal says “headline APY pul mainnet tier 0.01% NIE przeżywa walidacji tick-level” because “wąski tier = ciągłe wypadanie z zakresu + gaz mainnet zjada rebalanse.”

- journal/CONTEXT.md:3399 "PIERWSZY WERDYKT LEJKA SELEKTORA: WETH-USDT 0.01% mainnet = NIE"
- journal/SELECTOR-LOG.md:14 "2026-08-19 | OPEN USDC-WETH 0.01% @ Ethereum"
- journal/SELECTOR-LOG.md:14 "Ten sam wzorzec co WETH-USDT 0.01% z 17.08"
- journal/SELECTOR-LOG.md:32 "headline APY pul mainnet tier 0.01% NIE przeżywa walidacji tick-level"
- journal/SELECTOR-LOG.md:33 "wąski tier = ciągłe wypadanie z zakresu + gaz mainnet zjada rebalanse"

### ho-id-01 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** What is MIN_ROTATE_USD in the pool selector, when and why was it added, and what did it change?

MIN_ROTATE_USD is $25. It was added on 2026-08-18 in bot/selector.ts to fix a bug where the rotation payback was calculated purely as a percentage, ignoring the position's USD value and fixed gas costs. This caused a $2.08 dust position to appear to have a 4.8-day payback, despite the ~$8 mainnet gas cost being 4x the position's value. The threshold causes the selector to skip positions worth less than $25 (logging them as dust), preventing economically nonsensical rotations.

- journal/CONTEXT.md:3454-3455 "próg MIN_ROTATE_USD=$25 (pyłki pomijane z logiem)"
- journal/CONTEXT.md:3449-3450 "breakEvenDays liczony był CZYSTO PROCENTOWO (SWITCH_COST_PCT/edge), bez wartości USD pozycji i bez stałego gazu"
- journal/SELECTOR-LOG.md:13 "bug paybacku (liczony %-owo, bez wartości USD pozycji i gazu; realny koszt ~$8 gaz mainnet > 4× wartość pozycji)"

### ho-na-01 (answerable partial, evidence no-evidence, coverage partial)

**Q:** What did the other AI models answer when they were consulted about LP range width and volatility measurement, and which of their recommendations were adopted?

The chunks do not state what the other AI models answered or which of their recommendations were adopted. They only show that a self-contained brief was prepared for external consultation ("brief samowystarczalny w `PYTANIE-SZEROKOSC-I-SIGMA.md`"), that the result was intended to feed into the 26.08 decision, and that the team ultimately adopted a 15-minute grid for σ measurement and recalibrated k ("σ on a 15-minute grid + full recalibration of k").

- journal/RESEARCH-QUEUE.md:236-237 "brief samowystarczalny w `PYTANIE-SZEROKOSC-I-SIGMA.md`"
- docs/DECISION-LOG.md:21 "σ on a 15-minute grid + full recalibration of k"

### ho-why-02 (answerable yes, evidence yes, coverage full)

**Q:** When was it known for sure that no strategy beat plain HODL, and why was the project continued if it turned out the strategies did not work?

It was known for sure on 2026-09-02, when the tranche exit rule was set: “The product beats HODL in none of five measurements (13-pool scan, wide score, Monte Carlo, daily model, full replay); HODL + ~4 %/yr yield wins without effort.” The project was continued because the plan treated a failed gate as a time cost, not a capital loss: “Gate after Phase 1 — we do not deploy; cost = time, not capital.” The goal was to run the full backtest pipeline, validate methodology, and produce a documented case study, not to force a deployment.

- docs/DECISION-LOG.md:27 "The product beats HODL in none of five measurements (13-pool scan, wide score, Monte Carlo, daily model, full replay)"
- docs/PLAN.md:181 "Gate after Phase 1 — we do not deploy; cost = time, not capital"

### ho-na-02 (answerable partial, evidence no-evidence, coverage full)

**Q:** Could the simulation of the algorithms have made a calculation error, so that some strategy actually did beat HODL?

No. The project explicitly designed its simulation to avoid calculation errors that could falsely favor LP strategies. It required "swap-by-swap" data rather than candles because candles "systematically overstates LP profits." It also implemented "walk-forward" validation and a strict gate requiring strategies to beat HODL in at least two market regimes. The final conclusion was that concentrated liquidity "did not beat HODL 50/50 out of sample" because convexity costs exceeded fee income. While some strategies appeared to beat HODL in isolated short-term windows or specific regimes, the rigorous full-period analysis confirmed they did not outperform the benchmark overall.

- docs/PLAN.md:110 "a backtest on candles (OHLC) systematically overstates LP profits"
- docs/DECISION-LOG.md:11 "a strategy must beat HODL 50/50 in ≥ 2 market regimes"
- docs/CASE-STUDY.md:107-108 "concentrated liquidity did not beat HODL 50/50 out of sample"

### ho-why-03 (answerable yes, evidence yes, coverage full)

**Q:** How was the problem with displaying the correct currency values in the wallet fixed?

The wallet display bug was fixed by replacing the binary `isMainnet ? 'Mainnet' : 'Sepolia'` logic in `CompactWalletInfo` with a token list sourced from the `NETWORKS` configuration for each chain. Previously, on Base and Arbitrum the header incorrectly labeled the network as “Sepolia” and queried Sepolia token addresses, causing WETH/USDC balances to display as 0. After the fix, the header correctly shows per-network balances (e.g., USDC: 152.78 on Arbitrum) and the “Total Value” calculation was updated to sum balances across Mainnet, Base, and Arbitrum rather than only Mainnet.

- journal/TASKS-UI.md:857-858 "CompactWalletInfo miał logikę BINARNĄ — etykieta isMainnet ? 'Mainnet' : 'Sepolia'"
- journal/TASKS-UI.md:859-860 "na Base i Arbitrum nagłówek pisał „Sepolia" i pytał o salda pod adresami SEPOLII"
- journal/TASKS-UI.md:863 "lista tokenów pochodzi z NETWORKS (utils/uniswap.ts)"
- journal/TASKS-UI.md:886 "usePortfolio pobierał salda ETH/WETH/USDC wyłącznie z chainId: 1"

### ho-why-04 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** Why wasn't the cbBTC/WETH position moved to Aerodrome, even though its interface showed a far higher APR than Uniswap?

Aerodrome’s high UI APR (e.g., 52% fee + 1,216% emission on CL10) is calculated for liquidity concentrated in a very narrow tick range (±1 tick). The project’s wide ±40% position would capture only a tiny share of that emission (≈4–6%/yr in AERO), because emissions go to in-range liquidity. Uniswap’s pool-wide fee APR, adjusted for the wide range, yields a comparable or better return in fees without the inflation and exchange risk of selling AERO. The team concluded Aerodrome’s advantage only exists for ultra-narrow, actively managed positions, which they had already falsified.

- journal/CONTEXT.md:649-650 "Emission APR w UI = emisje / płynność stakowana w aktywnym ticku ±1 tick"
- journal/CONTEXT.md:650-651 "Nasze ±40% ma L/$ ≈ 6.5 vs ≈ 1 300 dla pasma 0.3% → udział 0.5% → ≈ 4–6%/r w AERO"
- journal/CONTEXT.md:657-658 "Przewaga Aerodrome istnieje tylko dla ultra-wąskich, aktywnie zarządzanych pozycji"
- journal/CONTEXT.md:660-661 "Uniswap zostaje najlepszym venue dla szerokiego LP na tej parze"

### ho-why-05 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** When the bot raised a downtrend alarm on the product pools, why was the default advice to sign nothing?

Backtests showed that exiting on the trend signal on average worsens results versus holding the wide LP, because the signal is late, costs are incurred, and rebounds are missed. Cash exits only win in strong, long crashes (−28 to −41%), which cannot be identified in advance; in all other regimes they lose. The FlatWide hybrid was deliberately designed to hold beta, so the DOWN signal is treated as information rather than an order.

- docs/EMERGENCY.md:24 "exiting on the trend signal on average **worsens** the result compared with holding the"
- docs/EMERGENCY.md:26 "cash/exit wins only in strong, long crashes (−28 … −41 %), which cannot be recognised in"
- docs/EMERGENCY.md:7 "the FlatWide hybrid **deliberately holds beta**"

### ho-dated-03 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** When was the product run through a Monte Carlo simulation, and how did it come out against HODL?

The Monte Carlo simulation was run on 2026-09-01. It consisted of 5000 paths over 90 days. Against HODL, the strategy's median was −$125 and the probability of beating HODL was only 36%.

- journal/CONTEXT.md:969 "2026-09-01 ~popołudnie — ANALIZA PRAWDOPODOBIEŃSTW + MONTE CARLO STRATEGII"
- journal/CONTEXT.md:983 "MONTE CARLO STRATEGII (5000 ścieżek × 90d"
- journal/CONTEXT.md:988 "vs HODL: mediana −$125, P(>HODL)=36%"

### ho-dated-04 (answerable yes, evidence yes, coverage full)

**Q:** When did the project check whether Uniswap v4 and its hooks could help a liquidity provider, and what did it find?

The project checked Uniswap v4 and its hooks on 2026-09-01 (step 1 of item E7). It found v4 TVL was ~$1.03 billion, with hooks covering only ~$10 million TVL (about 1% of v4). Dynamic-fee pools on their pairs were dead, and v4 vanilla showed no advantage over v3 twins (Base v3 was better). The only notable finding was the WBTC-CBBTC pool with 0.01% fees and 5–8× the volume of its v3 counterpart, which was added to the v2 funnel. The review was scheduled for 2026-09-24.

- journal/RESEARCH-QUEUE.md:446 "AKTUALIZACJA 01.09 (Fable, krok 1 WYKONANY"
- journal/RESEARCH-QUEUE.md:447 "v4 TVL ~$1.03 mld (nie $3.4B)"
- journal/RESEARCH-QUEUE.md:448 "Hooki = 31 pul / ~$10M TVL (≈1% v4)"
- journal/RESEARCH-QUEUE.md:451-452 "v4 vanilla bez przewagi nad bliźniakami v3"
- journal/RESEARCH-QUEUE.md:453 "WBTC-CBBTC 0.01% v4 mainnet, wolumen 5–8× bliźniaka v3"
- journal/RESEARCH-QUEUE.md:456 "Przegląd tematu: 24.09."

### ho-id-02 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** What does usdValueViaPool do, and why was it added?

`usdValueViaPool` is a new function added to `usePortfolio.ts` to fix a bug where the cockpit card displayed "Fee narosłe $0.00" for the cbBTC/WETH pair despite real fees of ~$0.7. The existing `usdValueOf` returned `null` for pairs without a stable leg, and `feesUsd` defaulted to 0. The new function resolves the unknown leg using the pool's price (via `sqrtPriceX96` and `humanPriceQuotePerBase`) to convert it to the ETH/stable leg, then to USD. It is used for both position value and fee calculation, allowing the cockpit to price cbBTC/WETH independently without the previous "(wycena bota)" fallback.

- journal/CONTEXT.md  [NOT-FOUND] "Nowy `usdValueViaPool`: nieznana noga sprowadza kursem puli"
- journal/CONTEXT.md:1100-1101 "użyty dla wartości pozycji ORAZ fee"
- journal/HANDOFF.md:778-780 "nowy `usdValueViaPool`, wycena przez kurs puli dla par bez nogi stabilnej"

### ho-id-03 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** What does an UNMAPPED verdict mean in the candidate funnel?

An UNMAPPED verdict means the candidate pool contains a token that is not in the project's dictionary of known majors per chain (WETH, USDC, USDT, cbBTC, WBTC, DAI, wstETH). In that case the funnel assigns verdict `UNMAPPED` (flagged for manual review) and does not attempt to guess on-chain token addresses. The UI renders this state as “❔ wymaga ręcznego mapowania” (requires manual mapping).

- journal/TASKS-FUNNEL.md:23-24 "Token spoza słownika → werdykt `UNMAPPED` (do ręcznego przejrzenia), NIE próbujemy zgadywać adresów."
- journal/TASKS-UI.md:923 "❔ **wymaga ręcznego mapowania** — verdict UNMAPPED"

### ho-na-03 (answerable partial, evidence no-evidence, coverage full)

**Q:** Which hardware wallet was used to sign the LP transactions?

No hardware wallet was used. Transactions were signed in a browser wallet (Rabby on the Mac) or a WalletConnect wallet on the iPhone. Although a Ledger or Trezor was discussed for security, the infrastructure notes state the stack never held a private key and the bot only proposed transactions, which were then signed in the browser wallet.

- docs/INFRA.md:45-47 "every transaction is built in the UI and signed in the browser wallet (Rabby on the Mac, a WalletConnect wallet on the iPhone)"
- journal/DECYZJE-2026-08-26.md:316 "Rabby wspiera Ledger/Trezor (ten sam UX, klucze poza przeglądarką)"

### ho-na-04 (answerable no, evidence no-evidence, coverage partial)

**Q:** Was there an Android version of the app, and how was it installed?

There was no native Android app. The project provided a PWA (Progressive Web App) with a `manifest.json` and icons, described as a way to use the app on mobile. It was installed by opening the web interface (e.g., `localhost:3000` or the LAN address `http://192.168.1.8:8787`) in a mobile browser; no service worker was included, and no Android-specific installation steps were documented.

- journal/TASKS-UI.md:51 "### #2 PWA — zrobione"
- journal/TASKS-UI.md:54-55 "Bez service workera (zgodnie z zadaniem)."
- docs/INFRA.md:1 "Mac/iPhone clients over LAN/VPN"

### ho-why-07 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** What does the connection to the wallet look like, and which tools were used to connect to the wallet?

The wallet connection is browser-based: the UI renders only when the wallet is connected, and every transaction is built in the UI and signed in the browser wallet (the stack never held a private key). The tools used are Rabby on the Mac and a WalletConnect wallet on the iPhone; the iPhone's responsive UI added to the Home Screen lets the owner approve proposals, with signatures going through WalletConnect.

- docs/INFRA.md:45-47 "every transaction is built in the UI and signed in the browser wallet (Rabby on the Mac, a WalletConnect wallet on the iPhone)"
- docs/INFRA.md:45 "the stack never held a private key"
- docs/INFRA.md:70 "signatures go through WalletConnect"
- journal/CONTEXT.md:2898 "Renderuje się tylko gdy wallet connected"

### ho-why-06 (answerable yes, evidence no, coverage partial)

**Q:** How was the option of confirming transactions done technically, that is, what happened after clicking to confirm the creation of a new LP position?

After clicking to confirm, the action required a signature in the browser wallet (Rabby) with a readable summary of amounts, minimum after slippage, and cost. The UI never sent transactions on its own; it only prepared the data for the user to sign in Rabby. For rebalancing, this involved two or three sequential signatures in Rabby with a progress bar, starting with a multicall on the NFT position manager.

- docs/UI-DESIGN.md:9-10 "Every transaction ends with a signature in the browser wallet (Rabby) with a readable summary"
- docs/UI-DESIGN.md:11 "the UI never sends anything on its own"
- docs/UI-DESIGN.md:125 "Approving a rebalance means two or three signatures in Rabby, in order, with a progress bar"

### ho-dated-05 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** What was tranche 1 worth on 5 September, and how far was it from the amount paid in?

On 5 September 2026, tranche 1 was worth $5,967.33. This was $124.67 (2.05%) below the $6,092.00 paid in on 27 August 2026.

- journal/reports/morning-2026-09-05.md:204 "razem dziś | $5967.33"
- journal/reports/morning-2026-09-05.md:205 "różnica vs wpłacone | $-124.67 (-2.05%)"
- journal/reports/morning-2026-09-05.md:201 "wpłacone (2026-08-27) | $6092.00"

### ho-dated-06 (answerable yes, evidence yes, coverage partial, cites evidence)

**Q:** How did the top of the wide-position ranking change between the morning reports of 3 and 4 September?

The top of the wide-position ranking did not change: USDC-USDT 0.01% @ Ethereum remained #1 on both days, with a score of +0.47 %/r on 3 Sep (implied by the 4 Sep report noting it held the top) and +0.47 %/r on 4 Sep. The notable change was that WBTC-CBBTC v4 dropped from +0.85 (3 Sep) to −0.14 (4 Sep), falling from #1 to #3, because its drag (0.67) exceeded its fee (0.53).

- journal/CONTEXT.md:742-743 "USDC-USDT 0.01% +0.47 (365d Δ +1.07, 720d +3.26), GHO-USDC v4 +0.14"
- journal/CONTEXT.md:743-744 "WBTC-CBBTC v4 spadł z +0.85 do −0.14 (σ 2.11 ⚠, drag 0.67 > fee 0.53)"
- journal/reports/morning-2026-09-04.md:140 "USDC-USDT 0.01% @ Ethereum | stable-stable | 0.47"
- journal/reports/morning-2026-09-04.md:142 "WBTC-CBBTC 0.01% v4 @ Ethereum | pegged-btc | -0.14"

### ho-dated-07 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** In the last morning report, how did the paper-trading portfolio stand, and did it beat HODL?

The latest morning report (2026-09-23) shows the paper-trading portfolio at $68,632 equity, with a total PnL of +$8,632. The "vs HODL" column shows -$5,785, meaning the portfolio underperformed a simple HODL strategy by $5,785. The best-performing pool was base-cbbtc-weth-005 at +$3,364 PnL, while base-weth-cbbtc-030 was the only pool that beat HODL (+$426).

- journal/reports/morning-2026-09-23.md:229 "**RAZEM** | | **$68632** | +$8632 | $-5785"
- journal/reports/morning-2026-09-23.md:226 "base-cbbtc-weth-005 | open | $13364 | +$3364 | $-719"
- journal/reports/morning-2026-09-23.md:228 "base-weth-cbbtc-030 | open | $11557 | +$1557 | +$426"

### ho-why-08 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** Why was the transaction ledger built from on-chain events instead of from what the application itself sent?

The ledger was built from on-chain events because the team explicitly did not want to rely on the application's own records. The spec states: "NIE polegamy na tym, że UI 'wie', co wysłał" (we do not rely on the UI 'knowing' what it sent). The ledger must match Etherscan exactly, including transactions executed outside the app (e.g., via Rabby or the Uniswap UI), ensuring complete auditability and tax reporting integrity.

- journal/TASKS-LEDGER.md:14 "NIE polegamy na tym, że UI "wie", co wysłał"
- journal/TASKS-LEDGER.md:14-15 "księga ma się zgadzać z Etherscanem co do sztuki"

### ho-id-05 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** What is the wide-score used in the RANKING WIDE section?

The wide-score used in the RANKING WIDE section is **v1**, defined as: `fee_wide − 0.6·σ²/8·g(w)`, where `fee = MIN(apy7d, apy30)`. The score is expressed in %/r (percent per round). It represents the fee of a wide range minus the cost of volatility (drag). The model was calibrated on live positions (e.g., crypto-stable ±50 ≈ 0.19–0.35, eth-btc ±40 ≈ 0.06). It is explicitly labeled as an observational ranking — entry decisions remain manual.

- journal/reports/morning-2026-09-11.md:148 "wide-score v1: fee_wide − 0.6·σ²/8·g(w), fee = MIN(apy7d, apy30)"
- journal/CONTEXT.md:1027-1028 "score = c_klasy·apy_min − 0.6·(σ²/8)·g(w)"
- journal/reports/morning-2026-09-11.md:163 "score = fee szerokiego pasma − koszt zmienności (drag); w %/r"

### ho-id-06 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** What does COLLECT_THRESHOLD_MULT control, and why was it changed?

COLLECT_THRESHOLD_MULT is the multiplier applied to the gas cost to set the minimum uncollected-fee amount before the "Zbierz fees" (collect) button becomes active. It was changed from 50 to 8 because the original 50× threshold (about $400 on mainnet, $4 on Base) was too high for typical hobbyist positions, leaving the button permanently disabled even when fees were available. The lower 8× value (~$64 mainnet, ~$0.64 Base) still prevents paying more in gas than the fees are worth, but allows realistic amounts to be collected.

- docs/ALGORITHM.md:80 "Collect when uncollected fees > **8× the gas cost of collect**"
- docs/ALGORITHM.md:82 "Originally 50×, lowered after practice (decision of 10 Aug)."
- journal/CONTEXT.md:2768 "próg "opłacalności" był dosłowną interpretacją"
- journal/CONTEXT.md:2773 "Zmieniono `COLLECT_THRESHOLD_MULT` z 50 na 8"
- journal/CONTEXT.md:2774 "nadal chroni przed płaceniem więcej za gas niż warte jest fee"
- journal/TASKS-UI.md:91-92 "Obniżony do 8× gaz (`COLLECT_THRESHOLD_MULT` w useCockpitActions.ts, ~$64/$0.64)"

### ho-na-05 (answerable partial, evidence no-evidence, coverage full)

**Q:** How did tapping the link in a Telegram alert open the right proposal card on the phone?

The Telegram message contained a deep-link of the form `{base}/?proposal=<id>`. Tapping it opened the PWA (installed on the iPhone Home Screen) directly to the specific proposal card identified by that ID, where the owner could then approve the action via WalletConnect/Rabby.

- journal/RESEARCH-QUEUE.md:757-758 "link w wiadomości TG → karta propozycji w PWA (deep-link {base}/?proposal=<id>"
- docs/INFRA.md:69-70 "shows the full morning view and lets the owner approve proposals"

### ho-na-06 (answerable no, evidence no-evidence, coverage none)

**Q:** What was the Sharpe ratio of the FlatWide product over its live period?

The provided chunks do not report a Sharpe ratio for the FlatWide product over its live period. They include PnL, fees, and walkforward/win-rate metrics, but no Sharpe ratio figure is present.


### ho-why-10 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** What led the owner to go in with real capital, and was that backed by tests in any way?

The owner deployed real capital after backtests showed a wide passive range outperformed HODL over 365 days, though 720-day tests failed. This was backed by tests: the 2026-08-27 decision notes the strategy was "Tested before entry on 365 d × 2 pools" and the hedge was "przetestowany E2E na żywo" (tested E2E live). The case study confirms the goal was "verifying it with real capital" after the engineering conclusion was already available from backtesting.

- docs/CASE-STUDY.md:63-64 "The rest of the project was about verifying it with real capital"
- docs/DECISION-LOG.md:25 "Tested before entry on 365 d × 2 pools"
- journal/DECYZJE-2026-08-26.md:160 "hedge GMX przetestowany E2E na żywo"

### ho-why-11 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** How was a position rebalanced, that is, how were the ranges moved: was it the same position or did a new one have to be opened, and did it happen automatically or did a new transaction have to be made?

A rebalance was executed manually via a multi-step transaction sequence, not automatically. The bot proposed the new range, but the user had to sign the transactions. The process involved: 1) a `multicall` to `decreaseLiquidity` and `collect` (closing the old position), 2) an optional swap to equalize token proportions, and 3) a `mint` to open the new range. It was effectively closing one position and opening a new one, requiring 2-3 signatures in the wallet (Rabby).

- docs/UI-DESIGN.md:125 "Approving a rebalance means two or three signatures in Rabby"
- docs/UI-DESIGN.md:126 "a `multicall` on the NFT position manager: `decreaseLiquidity` + `collect`"
- docs/UI-DESIGN.md:129 "`mint` of the new range (ticks from the bot's proposal)"
- docs/CASE-STUDY.md:73 "The bot proposes; I sign only between 09:00 and 20:00"

### ho-why-09 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** Why did HOMOS stick to major tokens instead of the exotic pools that advertised much higher yields?

HOMOS rejected exotic pools because their advertised 60–80% fee-APR did not survive tick-level testing: the real passive fee-yield was only ~5–20%/yr, and returns were dominated by the exotic token's beta (e.g., WTAO fell ~70%/yr). Narrow ranges on trending exotics simply realized IL. The team concluded exotic exposure was a token bet, not an LP strategy, and outside their mandate, so they kept the majors-only filter.

- journal/CONTEXT.md:3265 "Reklamowane 60–80% fee-APR egzotyków NIE przeżywa zderzenia z tick-level"
- journal/CONTEXT.md:3272 "Ekspozycja na egzotyki to zakład o token, nie strategia LP — poza mandatem"
- journal/RESEARCH-QUEUE.md:85-86 "egzotyk zły nie przez "LP przegrywa w trendzie", tylko przez betę tokena (−70%/r) miażdżącą alfę LP"

### ho-na-07 (answerable partial, evidence no-evidence, coverage full)

**Q:** How were the rebalance swaps protected against MEV sandwich attacks?

The plan required avoiding the public mempool to prevent sandwiching. Specifically, it mandated the use of "private RPC / protected transactions," along with slippage limits calculated from current pool depth and transaction deadlines. The document notes that while this MEV risk is smaller on L2 networks than on mainnet, it is still non-zero.

- docs/PLAN.md:97 "private RPC / protected transactions"
- docs/PLAN.md:97 "slippage limits computed from the current pool depth, deadlines"
- docs/PLAN.md:97 "On L2 the problem is smaller than on mainnet, but non-zero"

### ho-na-08 (answerable partial, evidence no-evidence, coverage partial)

**Q:** Which machine-learning model did the bot use to predict where the price would go?

The bot did not use a machine-learning model to predict price direction. Instead, it relied on deterministic, rule-based heuristics: a volatility estimator, a flat-regime detector, and a trend breaker (an EMA-based signal on relative log-price).

- docs/CASE-STUDY.md:36-37 "a volatility estimator, a flat-regime detector, a trend breaker"
- journal/CONTEXT.md:3685 "EMA log-ceny WZGLĘDNEJ pary"

