use connectfive_core::{
    Board, GameResult, Stone, TileStatus, check_win, current_turn_stone, find_winning_tiles,
    judge_game_result,
};

use crate::helpers::{
    Cell, STONES, at, create_board, create_full_board_without_five, line, playable_cells,
    stone_without_five,
};

const DIRECTIONS: [(&str, Cell, (isize, isize)); 4] = [
    ("horizontal", (8, 4), (0, 1)),
    ("vertical", (4, 8), (1, 0)),
    ("diagonal down-right", (4, 4), (1, 1)),
    ("diagonal down-left", (4, 12), (1, -1)),
];

fn assert_wins(name: &str, board: &Board, cells: &[Cell], stone: Stone, expected: bool) {
    for &cell in cells {
        assert_eq!(
            check_win(board, at(cell), stone),
            expected,
            "{name} {stone:?} {cell:?}"
        );
    }
}

#[test]
fn current_turn_stone_is_the_stone_of_the_player_to_move() {
    assert_eq!(current_turn_stone(true), Stone::Black);
    assert_eq!(current_turn_stone(false), Stone::White);
}

#[test]
fn wins_with_five_in_a_row() {
    for (name, start, step) in DIRECTIONS {
        for stone in STONES {
            let cells = line(start, step, 5);
            assert_wins(name, &create_board(&[(stone, &cells)]), &cells, stone, true);
        }
    }
}

#[test]
fn does_not_win_with_four_in_a_row() {
    for (name, start, step) in DIRECTIONS {
        let cells = line(start, step, 4);
        let board = create_board(&[(Stone::Black, &cells)]);
        assert_wins(name, &board, &cells, Stone::Black, false);
    }
}

#[test]
fn does_not_count_stones_beyond_a_gap() {
    for (name, start, step) in DIRECTIONS {
        let mut cells = line(start, step, 6);
        cells.remove(3);
        let board = create_board(&[(Stone::Black, &cells)]);
        assert_wins(name, &board, &cells, Stone::Black, false);
    }
}

#[test]
fn does_not_count_stones_beyond_an_opponents_stone() {
    for (name, start, step) in DIRECTIONS {
        let mut cells = line(start, step, 6);
        let blocker = cells.remove(3);
        let board = create_board(&[(Stone::Black, &cells), (Stone::White, &[blocker])]);
        assert_wins(name, &board, &cells, Stone::Black, false);
    }
}

#[test]
fn also_wins_with_six_in_a_row() {
    for (name, start, step) in DIRECTIONS {
        let cells = line(start, step, 6);
        let board = create_board(&[(Stone::Black, &cells)]);
        assert_wins(name, &board, &cells, Stone::Black, true);
    }
}

#[test]
fn wins_at_the_edges_and_corners() {
    for (name, start, step) in [
        ("top edge", (1, 1), (0, 1)),
        ("bottom edge", (15, 11), (0, 1)),
        ("left edge", (1, 1), (1, 0)),
        ("right edge", (11, 15), (1, 0)),
        ("top-left corner", (1, 1), (1, 1)),
        ("bottom-right corner", (11, 11), (1, 1)),
        ("top-right corner", (1, 15), (1, -1)),
        ("bottom-left corner", (11, 5), (1, -1)),
    ] {
        let cells = line(start, step, 5);
        let board = create_board(&[(Stone::Black, &cells)]);
        assert_wins(name, &board, &cells, Stone::Black, true);
    }
}

#[test]
fn does_not_continue_a_line_from_the_end_of_a_row_to_the_next_row() {
    let mut cells = line((5, 12), (0, 1), 4);
    cells.push((6, 1));
    let board = create_board(&[(Stone::Black, &cells)]);

    assert_wins("row end", &board, &cells, Stone::Black, false);
}

#[test]
fn does_not_add_up_stones_in_different_directions() {
    let mut cells = line((8, 8), (0, 1), 4);
    cells.extend(line((9, 8), (1, 0), 3));
    let board = create_board(&[(Stone::Black, &cells)]);

    assert!(!check_win(&board, at((8, 8)), Stone::Black));
}

fn find_cells(board: &Board, cell: Cell) -> Vec<Cell> {
    let mut cells: Vec<Cell> = find_winning_tiles(board, at(cell), Stone::Black)
        .iter()
        .map(|tile| (tile.row_index, tile.col_index))
        .collect();
    cells.sort();
    cells
}

#[test]
fn finds_the_whole_winning_line_from_any_of_its_stones() {
    for (name, start, step) in DIRECTIONS {
        let mut cells = line(start, step, 6);
        let board = create_board(&[(Stone::Black, &cells), (Stone::Black, &[(1, 1), (15, 1)])]);
        cells.sort();
        for &cell in &cells {
            assert_eq!(find_cells(&board, cell), cells, "{name} {cell:?}");
        }
    }
}

#[test]
fn finds_both_lines_when_one_stone_completes_two() {
    let mut cells = line((8, 4), (0, 1), 5);
    cells.extend(line((9, 8), (1, 0), 4));
    let board = create_board(&[(Stone::Black, &cells)]);
    cells.sort();

    assert_eq!(find_cells(&board, (8, 8)), cells);
}

#[test]
fn finds_no_winning_tiles_with_four_in_a_row() {
    let board = create_board(&[(Stone::Black, &line((8, 4), (0, 1), 4))]);

    assert_eq!(find_cells(&board, (8, 4)), []);
}

#[test]
fn does_not_panic_outside_the_board() {
    let boards = [
        Board::new(),
        Board::from_tiles([[TileStatus::Empty; 17]; 17]),
    ];
    for board in boards {
        for cell in [(0, 0), (16, 16), (17, 17), (usize::MAX, usize::MAX)] {
            assert!(!check_win(&board, at(cell), Stone::Black));
            assert_eq!(find_cells(&board, cell), []);
            assert_eq!(
                judge_game_result(&board, at(cell), Stone::Black),
                GameResult::Playing
            );
        }
    }
}

#[test]
fn continues_while_there_are_empty_tiles_and_no_five_in_a_row() {
    let board = create_board(&[(Stone::Black, &[(8, 8)])]);

    assert_eq!(
        judge_game_result(&board, at((8, 8)), Stone::Black),
        GameResult::Playing
    );
}

#[test]
fn is_a_win_with_five_in_a_row() {
    let board = create_board(&[(Stone::White, &line((8, 4), (0, 1), 5))]);

    assert_eq!(
        judge_game_result(&board, at((8, 8)), Stone::White),
        GameResult::Win
    );
}

#[test]
fn is_a_draw_when_the_board_is_full_without_five_in_a_row() {
    let board = create_full_board_without_five(None);

    for cell in playable_cells() {
        assert_eq!(
            judge_game_result(&board, at(cell), stone_without_five(cell)),
            GameResult::Draw
        );
    }
}

#[test]
fn is_a_win_when_the_last_stone_makes_five_in_a_row() {
    let mut tiles = *create_full_board_without_five(None).tiles();
    for (row, col) in line((1, 1), (0, 1), 5) {
        tiles[row][col] = TileStatus::Stone(Stone::Black);
    }

    assert_eq!(
        judge_game_result(&Board::from_tiles(tiles), at((1, 5)), Stone::Black),
        GameResult::Win
    );
}
