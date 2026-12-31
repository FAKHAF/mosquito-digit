# The mosquito that changed the bill 🦟🫓

You ate 3 rotis. The AI read the bill and said 8. The paper still says 3: only 5 little dots are new. This trick is called an **adversarial example**.

**Try it:** https://fakhaf.github.io/mosquito-digit/

## How to play

1. Tap squares to add your own dots.
2. Send the mosquito. It picks each dot where the AI is easy to fool.
3. Tap "After school" and look at the same dots.

## How it works

- `brain.js`: a tiny neural network (256 squares, 32 hidden, 10 answers) in plain JavaScript, and the mosquito.
- `train.cjs`: trains both brains. The second one gets dotted numbers in its homework (adversarial training).
- `measure.cjs`: counts how often the mosquito wins. `node measure.cjs 0` is before school, `node measure.cjs 1` is after.

| Our test, up to 12 dots | Before school | After school |
| --- | --- | --- |
| Mosquito turned a 3 into an 8 | 194 of 200 | 79 of 197 |
| Dots it usually needed | 5 | 10 |
| 5 random dots fooled it | 2 of 200 | 0 of 197 |

## Limits

This is our own small AI, trained on numbers drawn by code, not on real handwriting. No known app was tested. A normal mosquito can't do this: the dots are calculated. Training makes the AI harder to fool, not impossible.

Nothing you do on the page is sent or saved. Made by Farzeen Amanat with the help of AI.
