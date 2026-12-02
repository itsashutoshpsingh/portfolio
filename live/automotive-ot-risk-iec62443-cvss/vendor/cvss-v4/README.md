# FIRST CVSS v4.0 calculator logic (vendored)

These five files are copied unmodified from FIRST's official open-source CVSS v4.0
calculator, https://github.com/FIRSTdotorg/cvss-v4-calculator (branch `main`, fetched
1 December 2026): `metrics.js`, `cvss_lookup.js`, `max_composed.js`, `max_severity.js`
and `cvss_score.js`. The user interface files of that project are not included.

Licence: BSD-2-Clause, Copyright (c) 2023 FIRST.ORG, Inc., Red Hat, and contributors.
See `LICENSE` in this folder. `docs/js/cvss.js` calls `macroVector()` and `cvss_score()`
from these files.
