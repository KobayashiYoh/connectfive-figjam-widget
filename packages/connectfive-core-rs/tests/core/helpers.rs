use connectfive_core::{Board, Position, Stone};

pub type Cell = (usize, usize);

pub const STONES: [Stone; 2] = [Stone::Black, Stone::White];

pub fn at((row_index, col_index): Cell) -> Position {
    Position {
        row_index,
        col_index,
    }
}

pub fn create_board(stones: &[(Stone, &[Cell])]) -> Board {
    let mut board = Board::new();
    for &(stone, cells) in stones {
        for &cell in cells {
            board = board.place_stone(at(cell), stone).unwrap();
        }
    }
    board
}

pub fn line((row, col): Cell, (row_step, col_step): (isize, isize), length: isize) -> Vec<Cell> {
    (0..length)
        .map(|i| {
            (
                row.checked_add_signed(i * row_step).unwrap(),
                col.checked_add_signed(i * col_step).unwrap(),
            )
        })
        .collect()
}

pub fn playable_cells() -> impl Iterator<Item = Cell> {
    (1..=15).flat_map(|row| (1..=15).map(move |col| (row, col)))
}

pub fn stone_without_five((row, col): Cell) -> Stone {
    if (col + 2 * row) % 4 < 2 {
        Stone::Black
    } else {
        Stone::White
    }
}

/// Fills the board so that no line is longer than two stones.
pub fn create_full_board_without_five(except: Option<Cell>) -> Board {
    let mut board = Board::new();
    for cell in playable_cells().filter(|&cell| Some(cell) != except) {
        board = board
            .place_stone(at(cell), stone_without_five(cell))
            .unwrap();
    }
    board
}
