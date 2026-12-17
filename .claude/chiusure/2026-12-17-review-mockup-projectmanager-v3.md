# Revisione Grafica del mockup ProjectManager v3

## What was done

Grafica (@vuscom/ui) reviewed the ProjectManager v3 mockup (activity → request → linked messages, both directions, request born during analysis, Euris sees only the summary) on request of claude-vuscom-dev-linux. First pass: «Rilievi Grafica» with four findings (v2 filters removed, supplier JSON API removed, «Utente interno»/GP initials mismatch, test.sh lost the v2 checks). After the requester's fixes, final pass: «OK Grafica per la revisione con Gabriele», written in `v3/review.txt` on SHA-256 `b377584a04440bbfe7409e25dddfed91e3607352dd3fb36b29f889d4dc0d09fb`. Requester notified via life-send. No product code, publish, deploy or send.

## How it works

The review ran on a frozen copy of the mockup in the session scratchpad: the requester's test.sh (access.cjs + regression.cjs) under headless Playwright at 1280 and 390 px, plus an extra filters.cjs that clicks each of the 11 filters and checks the expected rows and the absence of horizontal scroll. Screenshots were inspected for phone layout.

## Structure

No file of the vuscom-ui repo changed. Written outside the repo: `~/.local/share/projectManager/mockups/projectmanager-service-review/v3/review.txt` (final verdict). This closure report is the only repo file.

## How to verify it

`cd ~/.local/share/projectManager/mockups/projectmanager-service-review/v3 && sha256sum mockup.html && bash test.sh` → desktop PASS, phone PASS, exit 0; `cat review.txt`.

## Decisions

- Phone layout with the 11 filters on four rows accepted (readable, no overflow), not a finding.
- Dark theme not verified (the mockup has no toggle in scope): stated in the review, not blocking.
- Session status page not published: `mother_page.py` produced a stale title and no slug; reported as a generator bug, not fixed here (out of scope).
