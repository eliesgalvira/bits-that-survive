# Product

**Bits That Survive** is a set of interactive figures for a university course in data transmission: information and entropy, source and channel coding, and cryptography with the modular arithmetic behind it. The slogan is _Keep what surprises. Hide what speaks._ The site is in English, and the course is never named by its code on the site itself.

## Reader

The site's owner and students like them. They can do the algebra and have a multiple-choice exam with true/false questions coming. They want to see what a formula does before they have to use it, and they keep making the same few mistakes:

- computing the entropy of a row from the raw cells $p(x,y)$ instead of the zoomed row $p(y\mid x)$;
- subtracting the wrong entropy in the chain rule ($H(Y\mid X) = H(X,Y) - H(X)$: the variable behind the bar is the one subtracted);
- drawing $p\log_2\frac1p$ as a height, when the height is $\log_2\frac1p$ and $p\log_2\frac1p$ is an area;
- weighting row entropies with anything other than the row probabilities ($p(x)$, or $\pi$ for a Markov source);
- reducing an exponent modulo the wrong number, or accepting an RSA exponent that shares a factor with $\varphi(n)$.

## What a page does

1. Starts from a concrete object the reader can look at, usually a table or a number from a past exam.
2. Builds the idea on that object one step at a time, with the text right above the figure saying what the figure now shows.
3. Names the technical term once the idea is on screen.
4. Ends on an exam question in Spanish, solved step by step with the statement in view. Entropy and cryptography quote a past control. The coding lessons use original questions in the same style.

## Rules

- Every number on screen is computed from the model in `src/domain/`, which has tests against course values. No placeholder meters.
- Copy follows `unslop` and `clean-copy`: plain sentences that start from what is visible, no suspense, no "X, not Y" contrasts, no em dashes, no `·` near math.
- A question that names a past control is transcribed as printed. Original questions are labelled "Exam-style question" and never credited to a paper.
- Where the course's answer keys use an approximation (counting every three-error pattern as undetected, for example), show it next to the exact value and say which one the exam expects.
- No course PDFs, slides or scans in the repository. Explanations and figures are original.
- No personal records from the course (grades, the owner's own exam papers, classmates).

## Pages

- `/` the wordmark, a short introduction and Vernam's cipher over $\mathbb{Z}_3$ as a channel diagram, with the "equal rows" reading in four chapters.
- `/entropy` a joint table in five steps (square, zoom, surprisal, average, chain rule) and control 11-05-2022 Q11.
- `/cryptography` the order clock of $\mathbb{Z}_{17}^*$, the CRT grid for 15, extended Euclid on RSA keys and control 10-04-2026 Q4.

- `/source-coding` a code tree with Kraft's sum, average length against entropy, Huffman (binary and ternary), blocks, arithmetic coding and Lempel-Ziv.
- `/channels` capacity of simple channels, matrices that give it at sight, noise in long blocks and the coding theorem.
- `/block-codes` distance on a cube, a workbench for G, H, syndromes and erasures, perfect codes and failure probabilities.
- `/cyclic-codes` encoding by polynomial division, which errors leave no remainder, and shift register cycles.
- `/convolutional-codes` encoder and state diagram, Viterbi on a trellis with editable errors, and free distance.
- `/practice` numbered papers of 24 questions with the exam's points and penalties, for the whole course or for coding alone.

Left out because the current syllabus does not examine them: LZW, LZSS, the Burrows-Wheeler transform and a worked soft-decision decoder.
