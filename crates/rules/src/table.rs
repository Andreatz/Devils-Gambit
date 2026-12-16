//! Shared JSON protocol for the WebSocket server and the in-browser worker.

use crate::YOU;
use crate::game::Session;
use serde::Deserialize;
use serde_json::{Value, json};

#[derive(Deserialize)]
#[serde(tag = "type", rename_all = "lowercase")]
enum Incoming {
    Start {
        #[serde(rename = "gameId")]
        game_id: String,
        #[serde(default)]
        language: String,
    },
    Move {
        #[serde(rename = "move")]
        mv: Value,
    },
    Pause {
        paused: bool,
    },
    Stop,
}

fn error(message: impl Into<String>) -> Value {
    json!({ "type": "error", "message": message.into() })
}

/// One browser tab's game. No network here, so it is tested directly.
#[derive(Default)]
pub struct Table {
    game: Option<(String, Box<dyn Session>)>,
    paused: bool,
    /// The last state sent, so an unchanged one is not sent again.
    last: String,
}

impl Table {
    /// The answers to one message from the page.
    pub fn handle(&mut self, text: &str, seed: u64) -> Vec<Value> {
        let msg: Incoming = match serde_json::from_str(text) {
            Ok(m) => m,
            Err(e) => return vec![error(format!("Bad message: {e}"))],
        };
        match msg {
            Incoming::Start { game_id, language } => match crate::new_table_localized(&game_id, seed, &language) {
                Ok(session) => {
                    self.game = Some((game_id, session));
                    self.paused = false;
                    self.last.clear();
                    self.state().into_iter().collect()
                }
                Err(e) => vec![error(e)],
            },
            Incoming::Move { mv } => {
                let Some((_, session)) = self.game.as_mut() else {
                    return vec![error("No game is being played")];
                };
                let mut out = Vec::new();
                if let Err(e) = session.apply(YOU, mv) {
                    out.push(error(e));
                }
                out.extend(self.state());
                out
            }
            Incoming::Pause { paused } => {
                self.paused = paused;
                Vec::new()
            }
            Incoming::Stop => {
                self.game = None;
                Vec::new()
            }
        }
    }

    /// `ms` of game time pass (none while paused or after the end); the new state if it changed.
    pub fn tick(&mut self, ms: u64) -> Option<Value> {
        let (_, session) = self.game.as_mut()?;
        if self.paused || session.is_over() {
            return None;
        }
        session.tick(ms);
        self.state()
    }

    fn state(&mut self) -> Option<Value> {
        let (id, session) = self.game.as_ref()?;
        let results = if session.is_over() { json!(session.results()) } else { Value::Null };
        let msg = json!({
            "type": "state",
            "gameId": id,
            "view": session.view(YOU),
            "results": results,
            "moments": session.moments(YOU),
        });
        let text = msg.to_string();
        if text == self.last {
            return None;
        }
        self.last = text;
        Some(msg)
    }
}
