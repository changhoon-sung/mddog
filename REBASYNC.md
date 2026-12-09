---
rebasync: 1
upstream: https://github.com/qu8n/mddog
tag_pattern: "v*"
prerelease: false
build_write_paths: ["~/.cargo"]
---

## Patches
A Markdown preview inside Neovim. The five commits make up one feature.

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

## Build
The build is a check: the restacked patches must compile before the branch is pushed.

```sh
cargo build --release --locked
```

## Install
Nothing is installed on this machine. Run no commands.

`mdd` is used only from Neovim. After a new generation is finalized the tool pushes
`rebasync/latest` to the fork, and lazy.nvim builds `mdd` inside the plugin's own directory on
the next `:Lazy update`. A standalone `mdd` on `PATH` is neither installed nor replaced.
