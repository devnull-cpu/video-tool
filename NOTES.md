# Notes on the source material

Facts in the narration come only from `source/llm-basics.md`. A few points needed a judgement call:

- **Illustrative values, not facts.** The source gives no numbers for the token vectors, the next-token probabilities or the parameter count beyond "billions". On screen, the number columns (s2), the bar lengths (s4), the parameter counter that rolls up to "1,000,000,000+" (s3) and the "87%" on the made-up statistic card (s6) are all illustrative. The bars use the source's own wording ("very likely", "fairly likely", "very unlikely") rather than percentages. The made-up statistic is meant to be fake and is stamped "made up".
- **Example continuations.** The source stops at "The cat sat on the". The extra tokens "and purred." and the alternative "and slept." are invented to show token-by-token generation and why answers vary. They aren't claims.
- **"un", "believ", "able".** The source says "unbelievable" *might* split this way, and the narration keeps "might". The TTS voice says "believ" much like "believe", and the captions show the source spelling.
- **Cut for length.** The source says extra training also makes assistants "follow instructions and avoid harmful responses". The narration keeps only "to make them more helpful" so the scene stays within the time budget. The tip "rather than relying on what it might know" was also shortened.
- **Unclear in the source.** "A token is roughly three-quarters of a word" is shown as "4 tokens ≈ 3 words", which is the same ratio. Nothing else was ambiguous enough to need a call.

## Added during the build

- **Caption punctuation.** The captions show the example words in quotes (“the cat sat on the”, “mat”, “un”, “believ”, “able”, the trophy sentence and “it”). Only the script text was changed for that. The narration audio was recorded from the unquoted text and is unchanged, and the word alignment ignores punctuation.
- **Likelihood labels in later rounds (s4).** The source only describes the first round (mat, sofa, volcano). The later rounds ("and", "purred", ".") reuse the same scale ("very likely", "fairly likely", "less likely", "very unlikely") as illustration, so the block stays readable and centred.
- **Closing line (s7).** "So capable, and sometimes sure of something untrue." condenses the source's summary sentence. It adds no new claim.
- **"Not like a library" (s3).** This is shown as the source documents fading away while the parameter knobs turn into numbers. The source says the model stores patterns as numbers, not the text.
