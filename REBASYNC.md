---
rebasync: 1
upstream: https://github.com/qu8n/mddog
tag_pattern: "v*"
prerelease: false
build_write_paths: ["~/.cargo"]
release_assets:
  - target/rebasync-release/mdd-macos-arm64.tar.gz
  - target/rebasync-release/mdd-macos-arm64.tar.gz.sha256
---

## Patches
A Markdown preview inside Neovim. The code commits make up one feature; the `docs: ... REBASYNC.md`
commits only edit this file.

- `refactor: let a host drive the terminal probe`, `refactor: split the page from the terminal host`:
  separate the viewer's page from the terminal host, so that a host other than a terminal can use
  the same `Session`. No change in behaviour.
- `feat: host the viewer in a Neovim window (mdd --nvim)`: `mdd --nvim` is a second host. The Neovim
  plugin runs it as an RPC job for each preview. It draws text and highlights into the preview
  buffer and sends images through `nvim_ui_send`.
- `feat: add the Neovim plugin`: the Neovim plugin in `lua/` and `plugin/` (Neovim 0.12). It opens a
  preview in a window beside a Markdown buffer and passes Neovim's events to `mdd --nvim`. Neovim's
  keys take precedence.
- `docs: document the Neovim plugin`: installation and usage docs for the plugin. No code change.
- `fix: close the source window as the current one when toggling from the page`: the toggle makes
  the source's window current before closing it, so a `BufWinLeave` autocommand such as `mkview`
  doesn't run against the page's buffer (E32).
- `feat: let the Neovim plugin run its own mdd`: the plugin runs the mdd of its own commit, downloaded
  from the release tagged there (`lua/mddog/install.lua`, `build.lua`), never the one on `PATH`.

### Where the code lives
- `src/viewer/session.rs` holds `Session`: nearly everything upstream has on `Viewer` in
  `src/viewer/view.rs` (showing, glide, search, hover, selection, clicks and the status row, help,
  notices, effects). `view.rs` keeps only the terminal host: the tty, the file watcher, the loading
  skeleton, the file list and its preview, history, the scheme probe, and `quits` for keys typed
  during the first render. An upstream change to a `Viewer` method has to be ported by hand to the
  same method on `Session`. Git shows it as a conflict in `view.rs` only, because `session.rs` is new
  in the patch, so the tool's agent will always stop on such a change.
- Text output is `Vec<Ink>` (`src/viewer/ink.rs`), not SGR strings. `Chrome::draw`, `chrome::help`
  and the rest of `chrome.rs` push `Ink`s, and `ink::sgr` turns them into the same bytes for the
  terminal. The help screen's own style enum, upstream's `Ink` in `chrome.rs`, is `Role` here.
- `Session::new` builds the `App`. Upstream setup of the `App` in `view.rs`'s `start` goes there, or
  the Neovim host misses it. A file switch keeps per-viewer state through `App::replace`
  (`Session::replace_app`), the same as upstream.
- `src/nvim/keys.rs`: `all()` is every key the preview maps; `prompt(map)` is the keys that open the
  find prompt, taken from `find`'s bindings in the keymap (the last key of each). `:`, `Ctrl-p` and
  `Ctrl-w` stay Neovim's, so the preview never gets them, even when the config binds one.

### Carried from upstream v1.14.0 (keys remapped from `config.toml`)
The compiler finds most of a port like this, but not these, which were done by hand and must be
kept: `App::with_keys(config::get().keys.clone())` in `Session::new`; `quits` in `view.rs` asking
`config::get().keys.quits_in`; the go-back notice naming `keys.hint(Cmd::Back)`; a click on that
notice running `app.back()`; and `nvim::keys::prompt` following `find`'s bindings instead of a fixed
`/` and `<C-f>`.

### Verifying
- `./check.sh` runs what CI runs: `cargo fmt --check`, `cargo clippy --locked --all-targets -- -D warnings`,
  `cargo test --locked` and the Claude Code plugin's check. Use `cargo test --locked --no-fail-fast` to
  get past a failing unit test to the integration tests. `tests/nvim.rs` needs `nvim` 0.12 or later
  on `PATH` and skips otherwise.
- On this machine `render::text::coretext::weight_tests::a_cjk_fallback_brings_every_weight_of_its_family`
  fails on plain upstream too. Ignore it.
- `git range-diff <old tag>..<old stack> <new tag>..<new stack>`, and `git diff <new tag> <new stack> --
  <file>` for each file upstream changed that the stack doesn't touch, which must be empty.

## Build
The build is a check: the restacked patches must compile before the branch is pushed.

```sh
cargo build --release --locked
```

## Install
Nothing is installed on this machine. Package the built program for the release, in the form
upstream's own releases use:

```sh
mkdir -p target/rebasync-release
tar czf target/rebasync-release/mdd-macos-arm64.tar.gz -C target/release mdd
cd target/rebasync-release && shasum -a 256 mdd-macos-arm64.tar.gz > mdd-macos-arm64.tar.gz.sha256
```

`mdd` is used only from Neovim. After a new generation is finalized the tool pushes
`rebasync/latest` to the fork and uploads the two files above to a release tagged at the
generation's commit. The plugin downloads the `mdd` of its own commit from there into its own
directory. A standalone `mdd` on `PATH` is neither installed nor replaced.
