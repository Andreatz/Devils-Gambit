//! A worker owns one instance. JavaScript writes UTF-8 into the reserved input
//! and copies the JSON reply before the next call can resize either buffer.

use crate::table::Table;
use std::cell::RefCell;

#[derive(Default)]
struct Engine {
    table: Table,
    input: Vec<u8>,
    output: Vec<u8>,
}

thread_local! {
    static ENGINE: RefCell<Engine> = RefCell::default();
}

#[unsafe(no_mangle)]
pub extern "C" fn reserve(len: usize) -> *mut u8 {
    ENGINE.with_borrow_mut(|engine| {
        engine.input.resize(len, 0);
        engine.input.as_mut_ptr()
    })
}

/// A nonzero interval advances the clock. Zero processes a message.
#[unsafe(no_mangle)]
pub extern "C" fn run(ms: u32, seed: u32) -> usize {
    ENGINE.with_borrow_mut(|engine| {
        let messages = if ms == 0 {
            let text = std::str::from_utf8(&engine.input).unwrap_or_default();
            engine.table.handle(text, u64::from(seed))
        } else {
            engine.table.tick(u64::from(ms)).into_iter().collect()
        };
        engine.output.clear();
        if !messages.is_empty() {
            serde_json::to_writer(&mut engine.output, &messages).expect("JSON messages");
        }
        engine.output.len()
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn output() -> *const u8 {
    ENGINE.with_borrow(|engine| engine.output.as_ptr())
}
