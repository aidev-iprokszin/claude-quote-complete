# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [0.2.1] - 2026-11-30

### Added

- Plugin icon (`.claude-plugin/icon.png`) and its generator script
  (`scripts/make_icon.py`).

## [0.2.0] - 2026-11-30

### Changed

- Only the latest reply's terms are offered: each new reply from Claude
  replaces the list instead of adding to it. A reply with no inline code
  empties it; a turn that showed no text keeps it.
- When several terms match, the first one in the reply wins.

## [0.1.0] - 2026-11-30

### Added

- Collects the `inline code` spans from Claude's replies in the session, newest
  first; fenced code blocks and subagent reports are left out.
- Shows the rest of the newest matching term as dim ghost text after the word
  being typed (case-insensitive prefix, at least 2 letters, a leading backtick,
  quote or bracket ignored), narrowing with each letter.
- Tab accepts the guess; with no guess showing, Tab keeps its usual behavior.
