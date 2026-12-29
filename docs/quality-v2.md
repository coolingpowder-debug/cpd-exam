# Quality V2 — REVIEW ONLY / DO NOT MERGE

- Base main/backup: `fe3892761c6552876e7a50a24b92eda22b801669`
- Scope: data/math.json, data/thai.json, data/eng.json, data/law.json, index.html, regression test.
- Keep all 400 bank IDs, subject, subtopic and original file ordering. Mock V2 is deterministic but not identical to V1; do not use V1 PDF or a legacy answer sheet against V2.
- Math: one explicit shared table, fixed inconsistent standalone M096; 11 symbolic items now use two conclusions with a consistent answer format.
- Thai: 9 weak sentence-order items replaced with exercises; mock reads two complete five-question blocks; 25 long-reading records carry shared stimulus and prompt.
- English: 15 Conversation distractor sets improved; 20 Reading records carry shared stimulus and prompt; mock picks two complete blocks. E035 expanded.
- Law: all 100 questions have a named law/title context; L046, L059 and L094 explanations validated specifically using the official-government sources below. Other legal answers retain existing semantics and **still require article-by-article subject-matter review**. This isn't a full legal accuracy certification.
- Normalize curly quotes to ASCII for PDF compatibility. Preserve older videos; for rewritten items the quiz no longer presents a potentially mismatched legacy explanation clip.
- Web quiz renders shared table/accessibility headers and reading context per question, retains full question text for compatibility; safe DOM text rendering.
- Guard incomplete Mock Test before entering quiz, require exactly 100 unique IDs.
- 20/20 Node regression: 100 questions per set, fixed seed, four choices, correct answer mapping, 35/15/25/25 subjects, complete 5+5 reading passages, shared 5-item table. All 400 bank objects pass schema/ID checks. Timer constant remains 180 minutes. Standalone logic checks only: browser UI, Firebase persistence, timer behavior end-to-end and expert review remain pending.
- Existing saved scores use original set labels; compare V1 and V2 scores cautiously. Do not switch live content or merge without owner approval.

## Sources for targeted legal verification
- L046 (section 5): https://www.opsmoac.go.th/km-km_org_center-files-391991791970#page=4
- L059 (section 26): https://www.chumporn101.go.th/upload/file/20260521153300File.pdf#page=81
- L094 (section 27 amendment): https://legal.ops.moc.go.th/file/get/25.20210729bba2d72e6b31cc6e7203c6651d086ddb143755.pdf#page=1
- OPDC consolidated law listing: https://www.opdc.go.th/knowledge/law/opdc-lawgov/opdc-lawgov1/

## Run
```sh
node tests/mock-quality-v2.cjs
node tests/mock-quality-v2.cjs --export01
```
