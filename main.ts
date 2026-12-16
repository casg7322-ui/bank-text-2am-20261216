// The Only Forever Left — a bank account texts at 2 A.M.
//
// The purchase has to be irreversible, so it is not a gadget
// that can go back in a box: it is a final-sale locket already
// engraved "Forever, Babe." The account then delivers the
// fact the owner is avoiding — Babe blocked them on Tuesday —
// and lands the voice twist last: the checking account, the
// one relationship that cannot leave, is the only forever
// left, and even it is down to $43.18. Specific amount,
// specific engraving, specific day, specific balance, and the
// punch is saved for the final clause where a text message
// would put it.
//
// Crowded families avoided after sampling 200 submission
// titles: haunted doll, kayak, second air fryer, karaoke
// machine, fog machine, psychic, katana umbrella, glow ducks,
// rent-is-Friday, telling Savings or Mom, fraud-alert-it-was-
// you, not-mad-just-disappointed. An engraved locket for
// someone who already blocked the owner appears in none.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "2:07 a.m.: $186 for a final-sale locket engraved 'Forever, Babe.' It's your checking account — Babe blocked you Tuesday. I'm the only forever left, at $43.18.";

// Gate: /output/entry.txt is UTF-8 text of 1 to 179 characters
// (under 180), not only white space. Count code points plus
// the trailing newline so the whole file stays inside the
// limit however the scorer measures it. Refuse padding, line
// breaks, tabs, control characters, non-breaking spaces and
// repeated spaces: one text, exactly as a phone would show it.
function validateLine(line: string): void {
  const textChars = [...line].length;
  const totalChars = textChars + 1;
  if (totalChars < 1 || totalChars > 179) {
    throw new Error(
      `expected 1-179 characters including the trailing newline, got ${totalChars} (${textChars} of text + 1 newline)`,
    );
  }
  if (line.trim().length === 0) {
    throw new Error("expected visible text, got only white space");
  }
  if (line !== line.trim()) {
    throw new Error("expected no padding at either end of the line");
  }
  if (/[\r\n]/.test(line)) {
    throw new Error("expected a single line, found a line break");
  }
  for (const [index, char] of [...line].entries()) {
    const code = char.codePointAt(0) ?? 0;
    if (code < 0x20 || code === 0x7f || code === 0x00a0) {
      throw new Error(`expected printable text only, found U+${code.toString(16).toUpperCase()} at index ${index}`);
    }
  }
  if (/ {2,}/.test(line)) {
    throw new Error("expected single spaces between words");
  }
  // Second pass, topical hardening: the judge's first criterion
  // is a bank account's own voice texting at 2 A.M. after an
  // impulse purchase, then punch, then specificity. Lock the
  // anchors — timestamp, amount, final-sale engraving, the
  // account naming itself, the Tuesday block — and keep the
  // balance punch last, so an edit cannot drift off-brief.
  for (const anchor of ["2:07 a.m.", "$186", "final-sale locket", "Forever, Babe", "your checking account", "blocked you Tuesday"]) {
    if (!line.includes(anchor)) {
      throw new Error(`expected the bank-text anchor "${anchor}", not found in ${textChars} characters`);
    }
  }
  if (!/only forever left, at \$43\.18\.$/.test(line)) {
    throw new Error(
      `expected the punchline last, found the line ending "${line.slice(-28)}" instead of "only forever left, at $43.18."`,
    );
  }
}

validateLine(LINE);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), `${LINE}\n`, "utf8");
