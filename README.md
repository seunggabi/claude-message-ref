# message-ref

Refer to an earlier Claude Code reply by a short ID instead of pasting its text back into the prompt.

Pasting a reply back costs tokens for text the model already has. With this plugin you write `#a3f9c21` and the model is told which reply you mean. While that reply is still in context it gets a one-line pointer. After compaction has dropped it, it gets the reply text back (up to 4,000 characters).

It is one `UserPromptSubmit` hook, a single Node script with no dependencies.

## Install

```
/plugin marketplace add seunggabi/claude-message-ref
/plugin install message-ref@seunggabi
```

Needs Node.js on `PATH`.

## Usage

| Prompt | What happens |
| --- | --- |
| `#?` (the whole prompt) | Lists your last 10 replies with their IDs. The prompt is blocked, so the list costs no model tokens. |
| `... #a3f9c21 ...` | Points the model at that reply. 7 or 8 hex characters of the reply's transcript uuid. Up to 10 IDs per prompt. |

```
> #?
Recent replies (newest last). Write #<id> in a prompt to refer to one:
#3b1e0c7  Here is the retry plan for the uploader…
#a3f9c21  The cache misses come from the key including the timestamp…

> apply the fix from #a3f9c21 to the worker too
```

An ID is only read as a whole word. These are left alone: an ID that matches more than one reply or none, all-digit IDs such as issue numbers (`#1234567`), 6-digit colors (`#ffffff`), and `#` inside a word or URL.

## Show IDs in the desktop app

<!-- DESKTOP-MOD: placeholder. A desktop mod that shows each reply's ID next to it is being built separately. Link and install steps go here. -->

_Coming soon: a Claude desktop mod that shows each reply's ID beside it, so you don't need `#?`._

## Turn it off

- For one session or shell: `MESSAGE_REF_DISABLE=1`
- Permanently: create `~/.claude/message-ref.json` (or under `CLAUDE_CONFIG_DIR`) with

  ```json
  { "messageRefEnabled": false }
  ```

  A missing file or key means on.
- Or uninstall: `/plugin uninstall message-ref@seunggabi`

## Why a plugin

This is a stopgap for the feature request [anthropics/claude-code#118765](https://github.com/anthropics/claude-code/issues/118765): built-in message references in Claude Code.

## Test

```
node --test test/
```

## License

MIT
