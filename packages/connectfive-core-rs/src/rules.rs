use std::iter;

use crate::{Board, GameResult, Position, Stone, TileStatus, WIN_LENGTH};

/// Row and column steps: horizontal, vertical, and the two diagonals.
pub(crate) const DIRECTIONS: [(isize, isize); 4] = [(0, 1), (1, 0), (1, 1), (-1, 1)];

pub(crate) struct LineScan {
    pub stone_count: usize,
    pub is_open: bool,
}

/// Counts the consecutive stones next to a tile and checks whether the line can still be extended.
pub(crate) fn scan_line(
    board: &Board,
    position: Position,
    stone: Stone,
    (row_step, col_step): (isize, isize),
) -> LineScan {
    let mut stone_count = 0;
    let mut next = position.offset(row_step, col_step);
    while let Some(current) = next {
        match board.get(current) {
            Some(TileStatus::Stone(found)) if found == stone => {
                stone_count += 1;
                next = current.offset(row_step, col_step);
            }
            status => {
                return LineScan {
                    stone_count,
                    is_open: status == Some(TileStatus::Empty),
                };
            }
        }
    }
    LineScan {
        stone_count,
        is_open: false,
    }
}

pub fn current_turn_stone(is_black_turn: bool) -> Stone {
    if is_black_turn {
        Stone::Black
    } else {
        Stone::White
    }
}

/// Checks whether a stone at the position makes five or more in a row.
/// The tile itself is counted without checking its status.
pub fn check_win(board: &Board, position: Position, stone: Stone) -> bool {
    DIRECTIONS.iter().any(|&(row_step, col_step)| {
        let forward = scan_line(board, position, stone, (row_step, col_step));
        let backward = scan_line(board, position, stone, (-row_step, -col_step));
        forward.stone_count + backward.stone_count + 1 >= WIN_LENGTH
    })
}

/// Finds the tiles of every line of five or more through the position, starting with the position itself.
/// Returns an empty list if there is no such line.
pub fn find_winning_tiles(board: &Board, position: Position, stone: Stone) -> Vec<Position> {
    let mut tiles = Vec::new();
    for (row_step, col_step) in DIRECTIONS {
        let steps = [(row_step, col_step), (-row_step, -col_step)];
        let counts = steps.map(|step| scan_line(board, position, stone, step).stone_count);
        if counts.iter().sum::<usize>() + 1 < WIN_LENGTH {
            continue;
        }
        if tiles.is_empty() {
            tiles.push(position);
        }
        for ((row_step, col_step), count) in steps.into_iter().zip(counts) {
            let line = iter::successors(position.offset(row_step, col_step), |tile| {
                tile.offset(row_step, col_step)
            });
            tiles.extend(line.take(count));
        }
    }
    tiles
}

/// Judges the game after `stone` has been placed at `position`.
pub fn judge_game_result(board: &Board, position: Position, stone: Stone) -> GameResult {
    if check_win(board, position, stone) {
        return GameResult::Win;
    }
    if board.are_all_tiles_filled() {
        return GameResult::Draw;
    }
    GameResult::Playing
}
