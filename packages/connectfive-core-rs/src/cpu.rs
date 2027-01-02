use std::cmp::Reverse;

use crate::rules::{DIRECTIONS, scan_line};
use crate::{BOARD_LENGTH, Board, Position, Stone, WIN_LENGTH};

const ATTACK_WEIGHT: u32 = 3;
const CENTER: usize = (BOARD_LENGTH - 1) / 2;

/// Scores a line by its length and the number of open ends.
/// Each step is large enough that a stronger line outweighs weaker lines in the other directions.
fn score_line(line_length: usize, open_end_count: u8) -> u32 {
    if line_length >= WIN_LENGTH {
        return 1_000_000;
    }
    if open_end_count == 0 {
        return 0;
    }
    let (both_ends_open, one_end_open) = match WIN_LENGTH - line_length {
        1 => (50_000, 1_000),
        2 => (1_000, 50),
        3 => (50, 5),
        _ => (2, 1),
    };
    if open_end_count == 2 {
        both_ends_open
    } else {
        one_end_open
    }
}

/// Scores the lines that would be formed by placing a stone at the position.
fn score_placement(board: &Board, position: Position, stone: Stone) -> u32 {
    DIRECTIONS
        .iter()
        .map(|&(row_step, col_step)| {
            let forward = scan_line(board, position, stone, (row_step, col_step));
            let backward = scan_line(board, position, stone, (-row_step, -col_step));
            score_line(
                forward.stone_count + backward.stone_count + 1,
                u8::from(forward.is_open) + u8::from(backward.is_open),
            )
        })
        .sum()
}

/// Selects the tile for the CPU by weighing its own lines against the opponent's lines it would block.
/// When scores are equal, the tile closest to the center is selected, then the first from the top left.
/// Returns `None` if the board is full.
pub fn select_cpu_move(board: &Board, cpu_stone: Stone) -> Option<Position> {
    board.empty_positions().min_by_key(|&position| {
        let score = score_placement(board, position, cpu_stone) * ATTACK_WEIGHT
            + score_placement(board, position, cpu_stone.opponent());
        let distance = position.row_index.abs_diff(CENTER) + position.col_index.abs_diff(CENTER);
        (Reverse(score), distance)
    })
}
