# quote-complete

[![CI](https://github.com/aidev-iprokszin/claude-quote-complete/actions/workflows/ci.yml/badge.svg)](https://github.com/aidev-iprokszin/claude-quote-complete/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Tab-complete what Claude just told you.

Claude Code draws file paths, branch names, commands and identifiers in its
replies as `inline code`, shown in blue. When you answer, you often want to
quote one of them. **quote-complete** turns those blue terms into ghost-text
autocomplete in the prompt box:

```
❯ the new test te│sts/unit/test_old_kubeconfig.yml      ← dim ghost text
                 └ press Tab to accept
```

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install quote-complete --marketplace aidev-iprokszin/claude-quote-complete
```

Answer `y` to add the marketplace, then pick **user** scope so the mod works
in every project. Project or local scope limits it to the current folder. The
mod is active right away, with no restart.

From a shell instead:

```sh
claude plugin install quote-complete --marketplace aidev-iprokszin/claude-quote-complete --scope user
```

In the desktop app: click **+** next to the prompt box, then **Plugins**,
**Add marketplace** with `aidev-iprokszin/claude-quote-complete`, then
**Add plugin**.

## Upgrade

From a shell, run both commands in this order, then restart Claude Code:

```sh
claude plugin marketplace update claude-quote-complete
claude plugin update quote-complete@claude-quote-complete
```

The first command fetches the new version from GitHub, and the second
installs it. Plugins from third-party marketplaces don't auto-update by
default.

## Usage

1. Let Claude answer something that mentions files, branches or commands.
2. Start typing one of them, at least 2 letters. The rest of the first
   matching term appears as dim ghost text after your cursor.
3. Keep typing to narrow the guess, or press **Tab** to accept it.

Details:

- Matching is a case-insensitive prefix match: `FIX` finds `fix/step2-minors`.
- A leading backtick, quote or bracket is ignored, so typing `` `te `` works.
- Only Claude's latest reply counts: each new reply replaces the list, so
  terms from earlier in the conversation stop showing up. A turn that showed
  no text (an interrupt before any reply) keeps the list.
- When several terms match, the one that comes first in the reply wins.
- When no ghost is showing, Tab does what it always does.
- Left out: fenced code blocks, subagent reports, `@` mentions and slash
  commands at the start of the prompt.

## Limitations

- Terms come from replies that arrive while the mod is loaded, so a resumed
  session starts with an empty list until Claude's next reply.
- Only the reply's final text is read; text Claude wrote between tool calls
  earlier in the same turn is not.
- Ghost text draws in the terminal. Claude Code does not draw it in an empty
  prompt box, over a remote host, or in screen-reader mode.

## How it works

quote-complete is a Claude Code mod: one TypeScript hooks module,
[`hooks/register.ts`](hooks/register.ts).

| Hook | Role |
| --- | --- |
| `turn.complete` | Replaces the session's list with the inline code spans of the latest main-loop reply |
| `prompt.edit` | Finds the word at the cursor and adds a dim `virtualText` decoration with the rest of the best match |
| `ui.key` (Tab, prompt) | When a guess is showing, writes the full term into the prompt and takes the key |
| `prompt.change` | Clears the guess when the box changes by other means (history, submit, undo) |

## Development

Run the mod from a checkout without installing it:

```sh
claude --plugin-dir .
```

Check and test it:

```sh
claude plugin validate .
claude plugin test .
```

Tests live in [`hooks/register.test.ts`](hooks/register.test.ts). CI runs both
commands on every push and pull request.

## Contributing

Issues and pull requests are welcome. For a bug, include what you typed, the
term you expected and your `claude --version`. Please add a test for any
change in behavior.

## License

[MIT](LICENSE)
