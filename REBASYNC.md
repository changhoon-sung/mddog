---
rebasync: 1
upstream: https://github.com/qu8n/mddog
tag_pattern: "v*"
prerelease: false
verify: "$HOME/.local/bin/mdd --version"
build_write_paths: ["~/.cargo"]
---

## Patches
Neovim 안에서 Markdown 미리보기를 띄우는 기능이다. 다섯 commit이 한 기능을 이룬다.

- `refactor: let a host drive the terminal probe`, `refactor: split the page from the terminal host`:
  뷰어의 page를 터미널 host에서 떼어 내서, 터미널이 아닌 host도 같은 `Session`을 쓸 수 있게 한다.
  동작은 바꾸지 않는다.
- `feat: host the viewer in a Neovim window (mdd --nvim)`: `mdd --nvim`이 두 번째 host다. Neovim
  plugin이 미리보기마다 RPC job으로 실행한다. 미리보기 buffer에 글과 highlight를 그리고 이미지는
  `nvim_ui_send`로 보낸다.
- `feat: add the Neovim plugin`: `lua/`와 `plugin/`의 Neovim plugin(Neovim 0.12)이다. Markdown
  buffer 옆 창에 미리보기를 열고 Neovim의 이벤트를 `mdd --nvim`에 넘긴다. Neovim의 key가 우선한다.
- `docs: document the Neovim plugin`: plugin의 설치와 사용법 문서다. 코드 변경이 없다.

## Build
```sh
cargo build --release --locked
```

## Install
```sh
mkdir -p ~/.local/bin
install -m 755 target/release/mdd ~/.local/bin/mdd
```
