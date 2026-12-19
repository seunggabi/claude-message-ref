# Directory submission draft (claude.ai/directory/manage)

Not submitted. Text to paste into the form.

**Name:** message-ref (display name: Message Ref)

**One-line description:**
Refer to an earlier Claude reply by a short ID (#a3f9c21) instead of pasting its text back.

**Longer description:**
Pasting an earlier reply back into a prompt spends tokens on text the model already has. message-ref adds a UserPromptSubmit hook that lets you point at a reply by a 7-character ID instead. Type `#?` to list your recent replies with their IDs; the prompt is blocked, so the list costs no model tokens. Write `#<id>` in any prompt and the model is told which reply you mean: a one-line pointer while the reply is still in context, or the reply text itself after compaction has dropped it. IDs that are ambiguous, all digits, or part of a word or color code are ignored. One dependency-free Node script; turn it off with `MESSAGE_REF_DISABLE=1` or `"messageRefEnabled": false` in `~/.claude/message-ref.json`.

**Category (guess):** Productivity (alt: Developer tools)

**Homepage:** https://github.com/seunggabi/claude-message-ref

**Before submitting:**
- Add `.claude-plugin/icon.png` (square PNG, 512-2048 px, under 2 MB). `claude plugin validate .` warns ICON_MISSING, and the icon is taken only on the first save/submit.
- Push the repo so the homepage resolves.
