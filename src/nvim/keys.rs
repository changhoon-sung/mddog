//! The keys the preview window takes, in Neovim's key notation, and the viewer key each one is. The plugin maps each
//! of them in the preview buffer, unless Neovim already maps it, so Neovim's own keys win.

use crate::term::{Click, Key};

/// Left to Neovim even unmapped: `:` and the window keys, and the keys that interrupt or suspend it.
const NEOVIM: [char; 5] = [':', 'c', 'p', 'w', 'z'];

/// Every key the preview maps. Printable keys stand for themselves; the rest are in `<...>` notation.
/// The keys that may open the viewer's prompt (`App::key`). Once one is pressed the plugin sends the keys after
/// it to the prompt until mdd says whether it opened: typed ahead, `gra` of "Paragraph" would otherwise be
/// Neovim's code-action mapping.
pub const PROMPT: [&str; 2] = ["/", "<C-f>"];

pub fn all() -> Vec<String> {
    let mut keys: Vec<String> = (0x21u8..0x7f).map(char::from).filter(|&c| c != ':').map(notation).collect();
    keys.extend(["<D-c>", "<Space>", "<CR>", "<Esc>", "<BS>", "<Tab>", "<Up>", "<Down>", "<Left>", "<Right>", "<PageUp>", "<PageDown>", "<Home>", "<End>"].map(String::from));
    keys.extend(('a'..='z').filter(|c| !NEOVIM.contains(c) && !"hijm".contains(*c)).map(|c| format!("<C-{c}>")));
    keys.extend(MOUSE.iter().map(|(n, _)| n.to_string()));
    keys
}

/// The mouse keys, and the click each is. Neovim sends a second click of a double click as `<2-LeftMouse>`.
/// A drag or release after a double or triple click carries its count too. Shift turns the wheel sideways, as in
/// the terminal.
const MOUSE: [(&str, Option<Click>); 16] = [
    ("<LeftMouse>", Some(Click::Press)),
    ("<2-LeftMouse>", Some(Click::Press)),
    ("<3-LeftMouse>", Some(Click::Press)),
    ("<LeftDrag>", Some(Click::Drag)),
    ("<2-LeftDrag>", Some(Click::Drag)),
    ("<3-LeftDrag>", Some(Click::Drag)),
    ("<LeftRelease>", Some(Click::Release)),
    ("<2-LeftRelease>", Some(Click::Release)),
    ("<3-LeftRelease>", Some(Click::Release)),
    ("<MouseMove>", Some(Click::Move)),
    ("<ScrollWheelUp>", None),
    ("<ScrollWheelDown>", None),
    ("<ScrollWheelLeft>", None),
    ("<ScrollWheelRight>", None),
    ("<S-ScrollWheelUp>", None),
    ("<S-ScrollWheelDown>", None),
];

fn notation(c: char) -> String {
    match c {
        '<' => "<lt>".into(),
        '\\' => "<Bslash>".into(),
        '|' => "<Bar>".into(),
        c => c.to_string(),
    }
}

/// Splits keys in Neovim's notation, as `keytrans` gives typed keys, into one key each: `<...>` names and characters.
pub fn split(keys: &str) -> Vec<&str> {
    let mut out = Vec::new();
    let mut rest = keys;
    while let Some(c) = rest.chars().next() {
        let named = rest.strip_prefix('<').and_then(|r| r.find(['>', '<']).filter(|&i| i > 0 && r.as_bytes()[i] == b'>')).map(|i| i + 2);
        let n = named.unwrap_or(c.len_utf8());
        out.push(&rest[..n]);
        rest = &rest[n..];
    }
    out
}

/// The viewer key for a key from `all`. Mouse keys need the cell they happened at, from 1 inside the window.
pub fn parse(key: &str, at: Option<(u16, u16)>) -> Option<Key> {
    let mut chars = key.chars();
    if let (Some(c), None) = (chars.next(), chars.next()) {
        return Some(Key::Char(c));
    }
    Some(match key {
        "<lt>" => Key::Char('<'),
        "<Bslash>" => Key::Char('\\'),
        "<Bar>" => Key::Char('|'),
        "<Space>" => Key::Char(' '),
        "<CR>" => Key::Enter,
        "<Esc>" => Key::Esc,
        "<BS>" => Key::Backspace,
        "<Tab>" => Key::Ctrl('i'),
        "<Up>" => Key::Up,
        "<Down>" => Key::Down,
        "<Left>" => Key::Left,
        "<Right>" => Key::Right,
        "<PageUp>" => Key::PageUp,
        "<PageDown>" => Key::PageDown,
        "<Home>" => Key::Home,
        "<End>" => Key::End,
        // Cmd-C, when the terminal reports it to Neovim.
        "<D-c>" => Key::Copy,
        _ => {
            if let Some(c) = key.strip_prefix("<C-").and_then(|k| k.strip_suffix('>')).filter(|k| k.len() == 1) {
                return Some(Key::Ctrl(c.chars().next()?.to_ascii_lowercase()));
            }
            let (col, row) = at?;
            match key {
                "<ScrollWheelUp>" => Key::WheelUp(col, row),
                "<ScrollWheelDown>" => Key::WheelDown(col, row),
                "<ScrollWheelLeft>" | "<S-ScrollWheelUp>" => Key::WheelLeft(col, row),
                "<ScrollWheelRight>" | "<S-ScrollWheelDown>" => Key::WheelRight(col, row),
                _ => Key::Mouse(MOUSE.iter().find(|(n, _)| *n == key)?.1?, col, row),
            }
        }
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_listed_key_parses() {
        for k in all() {
            assert!(parse(&k, Some((3, 4))).is_some(), "{k}");
        }
        assert!(!all().contains(&":".to_string()) && !all().contains(&"<C-w>".to_string()));
        assert!(all().contains(&"<lt>".to_string()) && all().contains(&"<C-d>".to_string()));
    }

    #[test]
    fn typed_keys_split_into_names_and_characters() {
        assert_eq!(split("gra<lt>한<C-U><CR>"), ["g", "r", "a", "<lt>", "한", "<C-U>", "<CR>"]);
        assert_eq!(split("a<b"), ["a", "<", "b"]);
        assert_eq!(split("<>x"), ["<", ">", "x"]);
        assert_eq!(parse("한", None), Some(Key::Char('한')));
    }

    #[test]
    fn keys_become_viewer_keys() {
        assert_eq!(parse("j", None), Some(Key::Char('j')));
        assert_eq!(parse("<Bar>", None), Some(Key::Char('|')));
        assert_eq!(parse("<C-D>", None), Some(Key::Ctrl('d')));
        assert_eq!(parse("<Tab>", None), Some(Key::Ctrl('i')));
        assert_eq!(parse("<2-LeftMouse>", Some((5, 2))), Some(Key::Mouse(Click::Press, 5, 2)));
        assert_eq!(parse("<ScrollWheelDown>", Some((1, 1))), Some(Key::WheelDown(1, 1)));
        assert_eq!(parse("<LeftMouse>", None), None);
        assert_eq!(parse("<F1>", None), None);
    }
}
