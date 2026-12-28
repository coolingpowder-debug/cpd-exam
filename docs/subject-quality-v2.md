# Subject practice QA (V2, 2026-12-28)
Scope: experimental branch only. Four subject practice cards read the same data/math.json, data/thai.json, data/eng.json, data/law.json as Mock Test; no separate 400-question bank. Original question IDs, bank order and correct answer texts retained, so unshuffled EP numbering remains the same. No production deploy, no live Firebase writes.

## Improvements
- Clarified 52 brief explanations and normalized remaining em dashes; T003, E018 and E039 clarified wording/distractors without changing the correct answers. Marked these three questions incompatible with their old video; previous V2 flags retained.
- Full-subject practice checks 100 distinct items, clones choices, shuffles complete common-stimulus blocks when randomization is requested, and recalculates shuffled answer keys.
- Resume requires bank revision and a complete valid permutation of the latest bank; stale snapshots cannot mix legacy choices with revised stems. For incompatible saved progress, users explicitly choose a fresh session or cancel and preserve the old one. Starting a new session replaces that subject's prior progress under the existing model. Completed previous results are not automatically deleted.
- EP practice warns when questions differ from old videos. EP and weak-topic drills cannot overwrite full-subject progress. Repaired weak-topic state initialization (currentIndex, checked, answers, renderQuestion, category and quiz controls).
- No changes to video files or video publishing.

## Tests
Run from repository root:
- node tests/mock-quality-v2.cjs (20/20 mock sets, 100 questions each)
- node tests/subject-quality-v2.cjs (400 questions rendered and answered using mock DOM and fake persistence; original order / shuffled answer key and grouped stimuli; valid resume, rejection of old or corrupt snapshot; 80 EP slices; short topic progress isolation)
- All executable inline JS syntax checked.
- Confirmed question IDs and correct answer texts unchanged from prior experimental commit.

## Legal reference checks (selected, not complete legal audit)
- L003/L005/L008: https://laws.md.go.th/laws-implement/home/detail/8/?sID=8 (administrative organization act, sections 51–52).
- L049: https://tmd.go.th/media/secretary/ (TMD 2569 negative impact mitigation document citing §9(4) of Good Governance Royal Decree).
- No claim of professional or exhaustive legal/content certification. Real browser UI, device layout, actual Firebase security/rules, persistence concurrency, and full statutory verification are outstanding.
- The PDF Mock 01 V2 from the earlier commit is a review copy; regenerate final PDFs from the accepted branch version, not the previous PDF. No main merge/deploy until user approval after testing.
