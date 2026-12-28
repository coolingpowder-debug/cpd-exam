# Mock V2.1 polish (2026-12-28)

- Within each of all 20 mocks the five sentence-order questions use five distinct correct numeric sequences. Only mock presentation is relabeled: the source question ID, original subject practice text, semantic correct sentence order and original distractor semantics are preserved. All option positions and the mock selection RNG remain unchanged. Existing subject EP video numbering is untouched.
- Law L002 (Mock 01 #76): added section 6 reference from [OCSC-hosted consolidated Act](https://mspc.ocsc.go.th/wp-content/uploads/2025/06/phrb_raebiiybbrihaarraachkaaraephndin_update_laasud_53.pdf).
- Law L012 (Mock 01 #89): added section 27 paragraph one reference from [Royal Decree copy](https://www.theppharat.go.th/storage/uploads/a_081118_103042.pdf#page=9).
- Regression tests: 20/20 mock sets, five distinct ordering keys per set, same semantic options and correct ordered sentences, matching explanation key; all four subject practice regression tests also passed.
- No Firebase config/rules/database changes or production deployment. Old mock score history is retained. Actual Firebase rules and browser flow still require independent testing before user approval; changes here do not add Firestore fields beyond bankRevision in the previous experimental commit.
