# Humanizer

> Credit: by Mohammad Almeqdadi, licensed CC BY 4.0. If you reuse or adapt this, see [NOTICE.md](NOTICE.md) for how to credit it.

The last read-through, so that every word and every slide looks like Mohammad made it. Run it on every build and every edit, after the content is right and before the independent review.

The rules themselves are in [MY_STYLE.md](MY_STYLE.md), under "How it sounds" and "How it looks". This file only says how to do the pass, so there is one list of rules to keep up to date. New corrections go in MY_STYLE.md.

## The test

Read each line out loud as if you were presenting it on rounds. If it sounds like a press release, a study guide or a chatbot, rewrite it the way he would say it to a fellow. If he would never say it, it doesn't go on the slide.

## What his writing does

- Says the point the way he would at the bedside: "A rising INR, rising lactate and worse encephalopathy mean she is getting worse."
- Uses short questions: "What's your next step?", "Why?", "What else?"
- Uses real numbers, drug names, doses and thresholds.
- Varies sentence length, with a fragment where a speaker would use one.
- Gives his opinion plainly ("I'd start CRRT here") when he has one.

## The pass

1. Open "How it sounds" and "How it looks" in MY_STYLE.md next to the deck.
2. Go slide by slide, then through the speaker notes. Rewrite what fails in his voice. Don't patch with synonyms; say it again plainly.
3. Flip through the finished slides quickly. If one looks like it came from a slide generator, simplify it until it looks like his old decks: a lab table, one question on an almost empty slide, a CT, a paper figure.
4. Run `python3 tools/check_deck.py` for the words and patterns a script can find.
5. In the handoff, tell him about any line you weren't sure of.
