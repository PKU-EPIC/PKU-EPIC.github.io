# Publications maintenance

Source: https://owm6ymi5v9b.feishu.cn/wiki/KdSLw7T6DiE1TVkEV12c3e7Znyn?sheet=OgKzzz

Worksheet **1124**, snapshot 2026-12-02, revision 4937. The same data and controller are maintained in hughw19.github.io and PKU-EPIC.github.io. Runtime requests to Feishu are not required.

- Tag 1: only `show selected` selects featured papers; date/topic views always include all papers.
- Tag 2: year grouping; use the spreadsheet year rather than the publication venue text.
- Tag 3: topic grouping; visible labels use title capitalization.
- Every record in `js/publications-data.js` documents its source row, short title, full title and stable ID. Match titles explicitly; do not renumber IDs when sorting.
- Keep each existing card and following citation inside its `publication-unit`; update the data and both sites together when adding a paper.
- Each mode shows ten papers initially. Show More expands all; Show Less collapses to ten. Group navigation expands all before scrolling.
- ZETA and KPGrasp BibTeX, KPGrasp/WAM-TTT Project links, and HumanoidNDM arXiv/Project/BibTeX come from the sheet's added-content column. The sheet's “protect” denotes HumanoidNDM's Project link. Existing WAM-TTT BibTeX is retained, not generated.
- BibTeX retains its source text and uses the existing hideshow behavior; its IDs must be unique.

No deployment or spreadsheet write is performed by the feature.
