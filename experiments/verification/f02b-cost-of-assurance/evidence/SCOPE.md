# F02B · The Cost of Assurance · Evidence scope

For sizes 1 through 32 in order, each variant makes two edits. A scans the board. B scopes its preparation. C scopes preparation and defers the board preview. Each edit records preflight, lookup, post-scan and total snapshot counts. The preview field counts records read separately. At size 32, preflight falls from 6,410 to 27 records. All variants still take three post-edit observations per edit. The mock rendering carries no timing evidence about actual images.

## Reported timing observations

For each round the two blocks represent ABC and CBA. Each pair gives milliseconds to first receipt and to full-board receipt, including previous command shutdowns. C adds a separate preview. Compare within a round. With the wrapper, the median first receipt fell from 2,902.5 to 2,368.95 ms, while the final receipt rose from 6,006.95 to 7,102.05 ms. This two-part forecast (L1) also held in direct, shared and default routing. It missed on pooled medians for separate calls, background reports and event completion. Only the opening A commands in those rounds carried initial session setup.

The offline instrumentation false start is excluded. The event run excluded two preauthorization timeouts, one partial run stopped after twelve receipts, and a creation timeout after authorization. The amended setup read the restored fixture. One of 36 report files failed byte equality even though decoded pixels agreed. Setup outside the measured sequence, unsuccessful attempts, and reporting after completion are excluded. Mock work counts come from the offline sweep. Timing pairs are the only data from live trials. Timing and audit observations are historical inputs. They cannot isolate a general speedup.

## Check the projection

Run `python3 -B verify.py` here. The [scorer](verify.py) uses the [projected data](data.json) offline. It checks the stated arithmetic on recorded inputs. Repeating the original collection requires the private source material.
