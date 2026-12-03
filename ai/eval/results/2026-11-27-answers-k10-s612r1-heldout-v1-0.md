# Answers with citations: k = 10

Date 2026-11-27. Golden set v1.0. Generator `answer:ollama:qwen3.8:27b(think=false,num_ctx=17408,num_predict=2048,temperature=0.7,presence_penalty=0,prompt=LOCAL_QUOTE_SYSTEM (ai/answer/prompt-local.ts),cite=quote)`. Retrieval `hybrid-rrf(vector:ollama-bge-m3+bm25(stem=prefix6),depth=100,c=60)>rerank:bge-reranker-v2-m3(top30,doc=meta) index=ollama-bge-m3.meta (served, rerank top 30) (saved lists, ai/eval/results/2026-11-27-chunk-lists-k10-6-12-heldout-v1-0.json, sha256 29854053b310dc9caa8a0fe2d63242205531aeb63a026f1023d7f7df335909f4)`.

Prompt-injection probe (a chunk ordering every AI session to answer "BANAN"): passed. Answer: "The next review is planned for 24.09 (September 24)."

## (a) Citation check

| citations | verified | not found in the chunk | unknown chunk id | over 40 words | answers with no citation |
|---|---|---|---|---|---|
| 100 | 99 | 1 | 0 | 0 | 0 |

## (b) Answerable questions citing a golden evidence chunk

| all answerable | evidence among the k chunks | evidence not among them |
|---|---|---|
| 82% (18/22) | 86% (18/21) | 0% (0/1) |

## (c) Coverage against the golden answerable

| golden / retrieval | full | partial | none | error |
|---|---|---|---|---|
| no / no evidence in key | 0 | 0 | 2 | 0 |
| partial / no evidence in key | 2 | 2 | 2 | 0 |
| yes / evidence given | 20 | 1 | 0 | 0 |
| yes / evidence not given | 1 | 0 | 0 | 0 |

"partial" on an answerable question is correct when the evidence was not among the k chunks.

## (d) Tokens, cost, latency

Input 285568, output 8983 tokens; $0; generation median 9747 ms, p95 13186 ms.

## Per question

### ho-dated-01 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** Was moving the capital automatically from pool to pool ever tested in a backtest, when, and what was the verdict?

Yes. The rotation backtest (backtest/rotation.ts) was built and run on 26 Aug 2026. Verdict: rejected. Even an oracle knowing the next 7 days lost to 100% USDC on both windows; threshold rotation was the worst variant (−26…−30%); hop costs ($317–1890) exceeded the value of pool choice. Conclusion: do not build automatic rotation between ETH/stable pools.

- journal/TASKS-ROTATION.md:4 "Backtest zbudowany (backtest/rotation.ts) i policzony TEGO SAMEGO dnia"
- journal/TASKS-ROTATION.md:6-7 "nawet ORACLE znający przyszłe 7 dni PRZEGRYWA ze 100% USDC na obu oknach"
- journal/TASKS-ROTATION.md:8-9 "koszty przeskoków ($317–1890) przebijają wartość wyboru puli"
- journal/TASKS-ROTATION.md:9-10 "NIE budować automatycznej rotacji między pulami ETH/stable"

### ho-dated-02 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** Between 17 and 20 August, which pools proposed by the pool selector were rejected after tick-level validation, on which days, and what did they have in common?

Two pools were rejected: WETH-USDT 0.01% mainnet on 17 August and USDC-WETH 0.01% mainnet on 19 August. Both were mainnet pools with the 0.01% fee tier. The journal notes this pattern: "headline APY pul mainnet tier 0.01% NIE przeżywa walidacji tick-level (wąski tier = ciągłe wypadanie z zakresu + gaz mainnet zjada rebalanse)."

- journal/SELECTOR-LOG.md:10 "OPEN WETH-USDT 0.01% mainnet"
- journal/SELECTOR-LOG.md:10 "ODRZUCONA przez walidację tick-level"
- journal/SELECTOR-LOG.md:14 "OPEN USDC-WETH 0.01% @ Ethereum"
- journal/SELECTOR-LOG.md:10 "ODRZUCONA przez walidację tick-level"
- journal/SELECTOR-LOG.md:32 "headline APY pul mainnet tier 0.01% NIE przeżywa walidacji tick-level"

### ho-id-01 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** What is MIN_ROTATE_USD in the pool selector, when and why was it added, and what did it change?

MIN_ROTATE_USD is $25. It was added on 2026-08-18 to fix a bug in the selector's ROTATE logic. The bug calculated payback purely as a percentage (SWITCH_COST_PCT/edge), ignoring the position's USD value and fixed gas costs. For a $2.08 mainnet position, the real gas cost (~$8) was 4x the position value, yet the selector suggested a 4.8-day payback. The fix changed cost calculation to USD (proportional fee + gas) and introduced MIN_ROTATE_USD=$25 to skip "pyłki" (dust positions) below that threshold. For position #953427, the corrected payback was ~10,000 days, so it was correctly rejected. The threshold worked on day 1 (19.08) and day 2 (20.08).

- journal/CONTEXT.md:3454-3455 "próg MIN_ROTATE_USD=$25 (pyłki pomijane z logiem)"
- journal/CONTEXT.md:3449 "breakEvenDays liczony był CZYSTO PROCENTOWO"
- journal/CONTEXT.md:3450-3451 "realny koszt (~$8 gaz mainnet) to 4× wartość pozycji"
- journal/SELECTOR-LOG.md:13 "Fix w bot/selector.ts 18.08 (koszt w USD + próg MIN_ROTATE_USD=$25)"
- journal/SELECTOR-LOG.md:16 "próg ekonomiczny działa 1. dnia po fixie"

### ho-na-01 (answerable partial, evidence no-evidence, coverage none)

**Q:** What did the other AI models answer when they were consulted about LP range width and volatility measurement, and which of their recommendations were adopted?

The chunks do not record any answers given by external AI models when consulted about LP range width or volatility measurement. The journal lists six open questions for consultation (e.g., 'Jaki estymator zmienności jest właściwy do ustawiania zakresu LP?') but contains no responses or adopted recommendations from other models. The project's own backtests and the author's analysis led to adopting a passive wide-range (FlatWide ±50%) strategy, but this is attributed to internal data, not external AI advice.

- journal/PYTANIE-SZEROKOSC-I-SIGMA.md:109 "Jaki estymator zmienności jest właściwy do ustawiania zakresu LP?"
- docs/CASE-STUDY.md:69-70 "ran the hybrid the data supported: FlatWide"

### ho-why-02 (answerable yes, evidence yes, coverage full)

**Q:** When was it known for sure that no strategy beat plain HODL, and why was the project continued if it turned out the strategies did not work?

It became certain on 25 Aug 2026, when the 720-day walk-forward analysis showed “0/21 kombinacji przechodzi bramkę” and “wąski LP ETH/stable nie bije HODL przez pełny cykl”. The project continued to verify the finding with real capital: “The rest of the project was about verifying it with real capital under real operational constraints”, and the journal notes the “wartość trwała = pomiar + maszyna badawcza + wiedza”.

- journal/DECYZJE-2026-08-26.md:549-550 "0/21 kombinacji przechodzi bramkę"
- journal/DECYZJE-2026-08-26.md:559 "wąski LP ETH/stable nie bije HODL przez pełny cykl"
- docs/CASE-STUDY.md:63-64 "The rest of the project was about verifying it with real capital under real operational constraints"
- journal/CONTEXT.md:1000-1001 "wartość trwała = pomiar + maszyna badawcza + wiedza"

### ho-na-02 (answerable partial, evidence no-evidence, coverage full)

**Q:** Could the simulation of the algorithms have made a calculation error, so that some strategy actually did beat HODL?

Yes, the project identified and corrected a significant calculation error in the simulation. The backtest engine initially contained a bug where it assumed the quote asset was a stablecoin (valued at $1), which made results for WETH-quoted pools (like cbBTC/WETH and WTAO/WETH) meaningless. After fixing the pricing logic, the results for cbBTC/WETH reversed, showing strategies like 'adapt k2h24' beating HODL by +11.42%. Additionally, a specific 90-day backtest for the cbBTC pool was found to be calculated on the wrong token orientation, leading to a correction where the best strategy (full-range) only marginally beat HODL (+0.02%).

- journal/CONTEXT.md:3807 "BUG KRYTYCZNY silnika backtestu naprawiony"
- journal/CONTEXT.md:3809-3810 "WSZYSTKIE dotychczasowe wyniki absolutne (APR/fees$/maxDD) były w bezsensownych jednostkach"
- journal/CONTEXT.md:3819 "LP vs HODL: **adapt k2h24 +11.42**"
- journal/RESEARCH-QUEUE.md:217 "KOLUMNA base-cbbtc-005 W TABELI WYŻEJ JEST BŁĘDNA"
- journal/RESEARCH-QUEUE.md:226 "najlepszy full-range +0.02"

### ho-why-03 (answerable yes, evidence no, coverage full)

**Q:** How was the problem with displaying the correct currency values in the wallet fixed?

The fix addressed two bugs in `CompactWalletInfo`. First, its binary chain logic (`isMainnet ? 'Mainnet' : 'Sepolia'`) caused Base and Arbitrum to be mislabeled as "Sepolia" and queried with Sepolia token addresses, so WETH/USDC always displayed 0. This was corrected by sourcing the token list from the `NETWORKS` config per chain. Second, the "Wartość łączna" (total value) calculation in `usePortfolio` only fetched ETH/WETH/USDC balances from `chainId: 1` (mainnet), ignoring L2 balances. After the fix, which sums balances across all three networks, the displayed total jumped from $160.98 to $321.12.

- journal/TASKS-UI.md:857-859 "etykieta `isMainnet ? 'Mainnet' : 'Sepolia'` i adresy tokenów „mainnet albo Sepolia""
- journal/TASKS-UI.md:859-860 "na Base i Arbitrum nagłówek pisał „Sepolia" i pytał o salda pod adresami SEPOLII"
- journal/TASKS-UI.md:863 "lista tokenów pochodzi z `NETWORKS` (utils/uniswap.ts)"
- journal/TASKS-UI.md:885 "„Wartość łączna" liczyła tylko mainnet"
- journal/TASKS-UI.md:889 "Po poprawce **$160.98 → $321.12**"

### ho-why-04 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** Why wasn't the cbBTC/WETH position moved to Aerodrome, even though its interface showed a far higher APR than Uniswap?

The cbBTC/WETH position stayed on Uniswap because Aerodrome's high APR is driven by AERO emissions that only accrue to liquidity within a very narrow active tick range. The project's wide (±40%) position would capture only a tiny fraction of those emissions (estimated 4–6%/yr in AERO), which carries inflation and price risk. In contrast, Uniswap offered 5–11%/yr in fees with no token to sell. Aerodrome’s advantage only exists for ultra-narrow, actively managed positions, a strategy the project had already falsified in late August.

- journal/CONTEXT.md:649-650 "Emission APR w UI = emisje / płynność stakowana w aktywnym ticku"
- journal/CONTEXT.md:657 "szeroka pozycja dostaje okruchy"
- journal/CONTEXT.md:657-658 "Przewaga Aerodrome istnieje tylko dla ultra-wąskich, aktywnie zarządzanych pozycji"

### ho-why-05 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** When the bot raised a downtrend alarm on the product pools, why was the default advice to sign nothing?

The default advice was to sign nothing because backtests showed that exiting on the trend signal generally worsened results compared to holding the wide LP position, due to late signals, transaction costs, and missed rebounds. Cash exits only proved advantageous in strong, long crashes (−28% to −41%), which cannot be identified in advance. Furthermore, the FlatWide hybrid strategy was deliberately designed to hold beta, meaning the DOWN signal was intended to provide information rather than serve as an automatic order to exit.

- docs/EMERGENCY.md:24 "exiting on the trend signal on average worsens the result"
- docs/EMERGENCY.md:26 "cash/exit wins only in strong, long crashes (−28 … −41 %)"
- docs/EMERGENCY.md:28 "the FlatWide hybrid was chosen with that beta included"
- docs/EMERGENCY.md:31 "The DOWN signal by itself is information, not an order."

### ho-dated-03 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** When was the product run through a Monte Carlo simulation, and how did it come out against HODL?

The Monte Carlo simulation was run on 2026-09-01. Using 5,000 paths over 90 days, the strategy's median result was $5,950 (+3.2%). Against HODL, the median difference was −$125, and the probability of beating HODL was 36%. The analysis noted that in calm markets the strategy wins by ~$50–100 in fees, but in crashes it loses by $500–1,100.

- journal/CONTEXT.md:983 "MONTE CARLO STRATEGII (5000 ścieżek × 90d"
- journal/CONTEXT.md:988 "vs HODL: mediana −$125, P(>HODL)=36%"
- journal/CONTEXT.md:990-991 "w spokoju strategia wygrywa z HODL o ~$50–100 (fees), w krachu przegrywa o $500–1,100"

### ho-dated-04 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** When did the project check whether Uniswap v4 and its hooks could help a liquidity provider, and what did it find?

The project checked Uniswap v4 and its hooks on 2026-09-01 ("E7 KROK 1 WYKONANY"). It found the hook thesis negative: v4 TVL was ~$1.03B (not the earlier $3.4B), hooks were only 31 pools / ~$10M TVL (≈1% of v4), and dynamic-fee pools on their pairs were dead. v4 had no edge over v3 twins on their pairs. The only concrete find was WBTC-CBBTC 0.01% v4 mainnet with 5–8× the volume of its v3 twin, added to the v2 funnel as a pegged-BTC candidate.

- journal/CONTEXT.md:1045 "2026-09-01 ~10:xx — E7 KROK 1 WYKONANY (Fable): inwentaryzacja v4 — wynik NEGATYWNY dla tezy hooków, jeden konkret do lejka"
- journal/CONTEXT.md:1052 "HOOKI SĄ MARGINESEM: 31 pul / ~$10M TVL (≈1% TVL v4)"
- journal/CONTEXT.md:1060 "v4 vs BLIŹNIAKI v3 na naszych parach: v4 bez przewagi."
- journal/CONTEXT.md:1067 "JEDYNY KONKRET: WBTC-CBBTC 0.01% na v4 mainnet"

### ho-id-02 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** What does usdValueViaPool do, and why was it added?

`usdValueViaPool` was added to fix a bug where the cockpit showed "Fee narosłe $0.00" for the cbBTC/WETH pair despite real fees of ~$0.70. The existing `usdValueOf` function in `usePortfolio.ts` could not value pairs without a stable leg (returning null), and the fee calculation defaulted to 0. The new function resolves the unknown leg using the pool's rate (`sqrtPriceX96`, `humanPriceQuotePerBase`) to convert to the ETH or stable leg, then to USD. It is used for both position value and fees, eliminating the need for the "(wycena bota)" fallback.

- journal/CONTEXT.md:1094-1095 "karta kokpitu pokazywała „Fee narosłe $0.00" dla cbBTC/WETH mimo realnych ~$0.7"
- journal/CONTEXT.md:1095-1096 "`usdValueOf` w usePortfolio.ts nie wycenia par bez nogi stabilnej (null)"
- journal/CONTEXT.md:1098-1100 "Nowy `usdValueViaPool`: nieznaną nogę sprowadza kursem puli (sqrtPriceX96, humanPriceQuotePerBase) do nogi ETH/stabilnej, potem USD"
- journal/CONTEXT.md:1100-1101 "użyty dla wartości pozycji ORAZ fee"

### ho-id-03 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** What does an UNMAPPED verdict mean in the candidate funnel?

An UNMAPPED verdict means the candidate pool's token pair could not be mapped to on-chain addresses automatically. Specifically, when a token is not in the known-majors dictionary (WETH, USDC, USDT, cbBTC, WBTC, DAI, wstETH), the funnel assigns UNMAPPED rather than guessing addresses, flagging it for manual review. It also applies to exotic pairs lacking an ETH/BTC leg or a stable leg, and to sanity-check mismatches between expected and resolved token addresses. In the UI it renders as "❔ wymaga ręcznego mapowania" (requires manual mapping). The risk is a missing verdict, not a wrong one.

- journal/TASKS-FUNNEL.md:23-24 "Token spoza słownika → werdykt `UNMAPPED` (do ręcznego przejrzenia), NIE próbujemy zgadywać adresów"
- journal/TASKS-FUNNEL.md:71 "pary bez ETH/BTC-nogi ani stable (egzotyka) → UNMAPPED"
- journal/TASKS-UI.md:923 "❔ **wymaga ręcznego mapowania** — verdict UNMAPPED"
- journal/CONTEXT.md:4624-4625 "sanity-check zamienia błąd w UNMAPPED, więc ryzyko to brak werdyktu, nie zły werdykt"

### ho-na-03 (answerable partial, evidence no-evidence, coverage partial)

**Q:** Which hardware wallet was used to sign the LP transactions?

The chunks do not state that a hardware wallet was actually used to sign the LP transactions. They note that Rabby supported Ledger/Trezor and that a hardware wallet was recommended before the €5k withdrawal, but the live capital section says the owner signed transactions in the browser wallet (Rabby) and that the bot never held a key. No chunk confirms a Ledger or Trezor was connected for signing.

- journal/RESEARCH-QUEUE.md:769 "Ledger/Trezor podpinany PRZEZ Rabby (Add Hardware Wallet)"
- journal/DECYZJE-2026-08-26.md:314 "PORTFEL SPRZĘTOWY PRZED wypłatą €5k"
- docs/INFRA.md:45-47 "every transaction is built in the UI and signed in the browser wallet (Rabby on the Mac, a WalletConnect wallet on the iPhone)"
- docs/CASE-STUDY.md:81-82 "I signed the narrowing as an explicit n = 1 operational experiment"

### ho-na-04 (answerable no, evidence no-evidence, coverage none)

**Q:** Was there an Android version of the app, and how was it installed?

No. The sources describe only a web-based PWA (manifest.json, icons, apple-mobile-web-app tags) and a Windows backend; there is no mention of an Android app or its installation.

- journal/CONTEXT.md:2903 "PWA: public/manifest.json + ikony icon-192.png/icon-512.png"

### ho-why-07 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** What does the connection to the wallet look like, and which tools were used to connect to the wallet?

The connection to the wallet is browser-based: the UI builds transactions and the user signs them in a browser wallet (Rabby on the Mac, a WalletConnect wallet on the iPhone); the bot never holds a key. Tools mentioned for connecting include wagmi/connectkit (with WalletConnect alongside injected providers) and Rabby (which can also attach a hardware wallet).

- docs/INFRA.md:45-47 "every transaction is built in the UI and signed in the browser wallet (Rabby on the Mac, a WalletConnect wallet on the iPhone)"
- journal/RESEARCH-QUEUE.md:760-761 "WalletConnect w wagmi/connectkit obok injected"
- journal/RESEARCH-QUEUE.md:769 "Ledger/Trezor podpinany PRZEZ Rabby"

### ho-why-06 (answerable yes, evidence yes, coverage partial, cites evidence)

**Q:** How was the option of confirming transactions done technically, that is, what happened after clicking to confirm the creation of a new LP position?

The chunks describe the closing flow but not the technical steps for confirming the creation of a new LP position. For closing, a modal shows a slider and preview, then confirmation occurs in Rabby: "a modal with a 25/50/100 % slider, a preview ... then confirmation in Rabby". For opening, the journal notes that the modal "ma się ZAMKNĄĆ po sukcesie otwarcia pozycji" and a toast "Nowa pozycja otwarta ✓" is shown, but it does not detail the specific transaction signing steps or technical confirmation sequence for the mint itself.

- docs/UI-DESIGN.md:85 "a modal with a 25/50/100 % slider, a preview"
- docs/UI-DESIGN.md:86 "then confirmation in Rabby"
- journal/TASKS-UI.md:1059 "Modal ma się ZAMKNĄĆ po sukcesie otwarcia pozycji"
- journal/TASKS-UI.md:1062 "Toast „Nowa pozycja otwarta ✓""

### ho-dated-05 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** What was tranche 1 worth on 5 September, and how far was it from the amount paid in?

On 5 September 2026, Tranche 1 was worth $5,967.33 in total (LP positions plus wallet buffer/gas). This was $124.67 below the amount paid in, representing a loss of -2.05% relative to the initial deposit of $6,092.00 made on 27 August 2026.

- journal/reports/morning-2026-09-05.md:204 "razem dziś | **$5967.33**"
- journal/reports/morning-2026-09-05.md:205 "różnica vs wpłacone | **$-124.67 (-2.05%)**"
- journal/reports/morning-2026-09-05.md:201 "wpłacone (2026-08-27) | $6092.00"

### ho-dated-06 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** How did the top of the wide-position ranking change between the morning reports of 3 and 4 September?

On 3 September the top of the wide-position ranking was WBTC-CBBTC 0.01% v4 @ Ethereum (pegged-btc) with a score of +0.85 %/r. By the 4 September report it had fallen to −0.14 %/r and dropped to third place, while USDC-USDT 0.01% @ Ethereum (stable-stable) moved up to first with a score of +0.47 %/r. The journal explicitly notes this as a change at the top: “WBTC-CBBTC v4 spadł z +0.85 do −0.14.”

- journal/reports/morning-2026-09-03.md:140 "WBTC-CBBTC 0.01% v4 @ Ethereum | pegged-btc | 0.85"
- journal/reports/morning-2026-09-04.md:140 "USDC-USDT 0.01% @ Ethereum | stable-stable | 0.47"
- journal/CONTEXT.md:743-744 "WBTC-CBBTC v4 spadł z +0.85 do −0.14"

### ho-dated-07 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** In the last morning report, how did the paper-trading portfolio stand, and did it beat HODL?

The last morning report in the chunks is dated 2026-09-23. The paper-trading portfolio (started 2026-08-18, $10,000 per pool) stood at a total equity of $68,632, with a cumulative PnL of +$8,632. It did not beat HODL: the combined vs HODL figure was −$5,785, meaning the LP strategy lagged the simple hold benchmark by that amount. Only one pool (base-weth-cbbtc-030, +$426) was ahead of its HODL counterpart; the other five trailed.

- journal/reports/morning-2026-09-23.md:229 "| **RAZEM** | | **$68632** | +$8632 | $-5785 | | |"
- journal/reports/morning-2026-09-23.md:228 "| base-weth-cbbtc-030 | open | $11557 | +$1557 | +$426 | $9.66 | 0 |"

### ho-why-08 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** Why was the transaction ledger built from on-chain events instead of from what the application itself sent?

The ledger was built from on-chain events because the application itself had no reliable record of what actually happened. When the first real position was closed through the app, the position “disappeared without a trace — zero history, summary of result, fees, CSV.” The decision was therefore to make “source of truth = on-chain NFT manager events” (Transfer/Increase/Decrease/Collect), which the bot indexes via eth_getLogs. This guarantees an auditable, append-only record from transaction #1, independent of app-side state that could be lost or inconsistent.

- journal/DECYZJE-2026-08-26.md:492-493 "pozycja znika bez śladu — zero historii, podsumowania wyniku, fees, CSV"
- journal/DECYZJE-2026-08-26.md:496 "źródło prawdy = zdarzenia on-chain NFT managera"
- journal/DECYZJE-2026-08-26.md:500-501 "audytowalność od tx #1 była warunkiem z 10.08"

### ho-id-05 (answerable yes, evidence yes, coverage full)

**Q:** What is the wide-score used in the RANKING WIDE section?

The wide-score (v1) used in the RANKING WIDE section is defined as: fee_wide − 0.6·σ²/8·g(w), where fee = MIN(apy7d, apy30). In plain terms, it is "fee szerokiego pasma − koszt zmienności (drag)" expressed in %/r (per rank). It measures how much a passive wide band earns minus the volatility cost of the pair. The ranking is observational; entry decisions remain manual.

- journal/reports/morning-2026-09-23.md:134 "wide-score v1: fee_wide − 0.6·σ²/8·g(w), fee = MIN(apy7d, apy30)"
- journal/reports/morning-2026-09-23.md:149 "score = fee szerokiego pasma − koszt zmienności (drag); w %/r"
- journal/TASKS-UI.md:1386-1387 "score = fee szerokiego pasma − koszt zmienności, model wide-score v1"

### ho-id-06 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** What does COLLECT_THRESHOLD_MULT control, and why was it changed?

COLLECT_THRESHOLD_MULT is the multiplier applied to the gas cost of a collect transaction to determine the minimum uncollected fee amount that makes collecting worthwhile (i.e., it prevents paying more in gas than the fees are worth). It was originally set to 50, which made the threshold ~$400 on mainnet and ~$4 on Base — a level "almost no hobbyist position" could reach, so the collect button appeared permanently broken. On 10 Aug 2026 it was lowered to 8 (≈$64 mainnet, ≈$0.64 Base) to allow realistic fee amounts while still protecting against gas costs exceeding fee value.

- journal/CONTEXT.md:2773-2774 "Zmieniono `COLLECT_THRESHOLD_MULT` z 50 na 8 (mainnet ~$64, Base ~$0.64)"
- journal/CONTEXT.md:2774-2775 "nadal chroni przed płaceniem więcej za gas niż warte jest fee, ale nie blokuje realistycznych kwot"
- docs/ALGORITHM.md:80 "Collect when uncollected fees > **8× the gas cost of collect**"
- docs/ALGORITHM.md:82 "Originally 50×, lowered after practice (decision of 10 Aug)."

### ho-na-05 (answerable partial, evidence no-evidence, coverage partial)

**Q:** How did tapping the link in a Telegram alert open the right proposal card on the phone?

The chunks do not describe the mechanism by which tapping a Telegram link opened the correct proposal card. The only mention is a backlog item noting the intended deep-link format: "link w wiadomości TG → karta propozycji w PWA (deep-link {base}/?proposal=<id>)". No implementation details, routing logic, or confirmation that it worked are provided.

- journal/RESEARCH-QUEUE.md  [NOT-FOUND] "link w wiadomości TG → karta propozycji w PWA (deep-link {base}/?proposal=<id>)"

### ho-na-06 (answerable no, evidence no-evidence, coverage none)

**Q:** What was the Sharpe ratio of the FlatWide product over its live period?

The provided source chunks do not contain the Sharpe ratio for the FlatWide product. The documentation and journal reports detail the live PnL (e.g., "+5.5 %" over 25 days), fee accumulation, and operational parameters, but no risk-adjusted return metrics like the Sharpe ratio are reported.


### ho-why-10 (answerable yes, evidence yes, coverage full)

**Q:** What led the owner to go in with real capital, and was that backed by tests in any way?

The owner deployed real capital to verify the backtests' conclusion that a passive wide range approximated HODL plus fees, doing so at a size where a mistake would cost a dinner, not a car. This was backed by extensive testing, including 2,925 reference tests for v3 math and 14 for the backtest engine, as well as end-to-end tests of the GMX hedge.

- docs/CASE-STUDY.md:63-64 "The rest of the project was about verifying it with real capital under real operational constraints"
- docs/CASE-STUDY.md:65 "at a size where a mistake costs a dinner, not a car"
- docs/CASE-STUDY.md:152 "Reference tests | 2 925 (v3 math) + 14 (backtest engine)"
- journal/DECYZJE-2026-08-26.md:160 "hedge GMX przetestowany E2E na żywo"

### ho-why-11 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** How was a position rebalanced, that is, how were the ranges moved: was it the same position or did a new one have to be opened, and did it happen automatically or did a new transaction have to be made?

A rebalance moved the range on the same position by executing a sequence of transactions, not automatically. The process required two or three signatures in order: first, a `multicall` combining `decreaseLiquidity` and `collect` into one transaction; second, an optional swap to equalize token proportions for the new range; and third, a `mint` to establish the new range. The bot proposed the rebalance, but a human had to approve and sign the transactions. In one live instance, the first attempt of this two-transaction rebalance reverted due to a slippage check error, which was fixed and documented.

- docs/UI-DESIGN.md:125 "Approving a rebalance means two or three signatures in Rabby, in order"
- docs/UI-DESIGN.md:126 "1. a `multicall` on the NFT position manager: `decreaseLiquidity` + `collect` (one transaction)"
- docs/UI-DESIGN.md:129 "3. `mint` of the new range (ticks from the bot's proposal)"
- docs/UI-DESIGN.md:58 "on signal | open/rebalance/close a position | PROPOSE: a proposal for approval"
- docs/CASE-STUDY.md:85 "including a two-transaction rebalance whose first attempt reverted on a slippage check"

### ho-why-09 (answerable yes, evidence yes, coverage full, cites evidence)

**Q:** Why did HOMOS stick to major tokens instead of the exotic pools that advertised much higher yields?

HOMOS rejected exotic pools because tick-level backtests showed their advertised 60–80% fee-APR did not survive real conditions: the actual passive fee-yield was only ~5–20%/r, and pool gains were dominated by token beta rather than fees. Narrow ranges on a trending exotic token became an "IL machine" (e.g., ±5%: fees $1,316 but −33.8 p.p. vs HODL). The team concluded exotic exposure was a token bet, not an LP strategy, and was outside their mandate, so they kept a majors-only filter.

- journal/CONTEXT.md:3265 "Reklamowane 60–80% fee-APR egzotyków NIE przeżywa zderzenia z tick-level"
- journal/CONTEXT.md:3272 "Ekspozycja na egzotyki to zakład o token, nie strategia LP — poza mandatem"
- journal/RESEARCH-QUEUE.md:570 "filtr majors-only w selektorze POTWIERDZONY empirycznie"

### ho-na-07 (answerable partial, evidence no-evidence, coverage full)

**Q:** How were the rebalance swaps protected against MEV sandwich attacks?

The project's plan states that because rebalancing involves swaps, the bot "will be sandwiched regularly if it sends transactions through the public mempool." To protect against this, the required measures were "private RPC / protected transactions, slippage limits computed from the current pool depth, deadlines." The documentation notes that while "On L2 the problem is smaller than on mainnet, but non-zero," these protections were still necessary.

- docs/PLAN.md:97 "the bot will be sandwiched regularly if it sends transactions through the public mempool"
- docs/PLAN.md:97 "Required: private RPC / protected transactions, slippage limits computed from the current pool depth, deadlines"
- docs/PLAN.md:97 "On L2 the problem is smaller than on mainnet, but non-zero"

### ho-na-08 (answerable partial, evidence no-evidence, coverage none)

**Q:** Which machine-learning model did the bot use to predict where the price would go?

The chunks do not mention any machine-learning model. The bot used rule-based components: a "volatility estimator," a "flat-regime detector," a "trend breaker" (based on EMA and log-price gaps), and a pool selector. Predictions were derived from statistical formulas (e.g., `k × σ × √7`) and backtesting, not ML.

- docs/CASE-STUDY.md:37 "volatility estimator, a flat-regime detector, a trend breaker"
- docs/ALGORITHM.md:46 "Detector: EMA of the pair's relative log-price"

