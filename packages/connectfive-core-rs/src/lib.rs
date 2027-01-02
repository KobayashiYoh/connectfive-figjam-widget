#![deny(
    clippy::expect_used,
    clippy::indexing_slicing,
    clippy::panic,
    clippy::unwrap_used
)]

mod board;
mod constants;
mod cpu;
mod rules;
mod types;

pub use board::{Board, PlaceStoneError};
pub use constants::{BOARD_LENGTH, WIN_LENGTH};
pub use cpu::select_cpu_move;
pub use rules::{check_win, current_turn_stone, find_winning_tiles, judge_game_result};
pub use types::{GameResult, Position, Stone, TileStatus};
