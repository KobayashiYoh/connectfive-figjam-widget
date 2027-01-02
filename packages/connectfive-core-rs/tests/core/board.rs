use connectfive_core::{BOARD_LENGTH, Board, PlaceStoneError, Stone, TileStatus};

use crate::helpers::{STONES, at, create_board, create_full_board_without_five, playable_cells};

#[test]
fn new_board_is_15x15_empty_tiles_surrounded_by_walls() {
    let board = Board::new();

    assert_eq!(BOARD_LENGTH, 17);
    for row in 0..17 {
        for col in 0..17 {
            let is_edge = [row, col].iter().any(|&i| i == 0 || i == 16);
            let expected = if is_edge {
                TileStatus::Wall
            } else {
                TileStatus::Empty
            };
            assert_eq!(board.get(at((row, col))), Some(expected));
        }
    }
}

#[test]
fn get_returns_none_outside_the_board() {
    let board = Board::new();

    for cell in [(17, 0), (0, 17), (usize::MAX, usize::MAX)] {
        assert_eq!(board.get(at(cell)), None);
    }
}

#[test]
fn place_stone_changes_only_the_specified_tile() {
    let board = Board::new().place_stone(at((3, 7)), Stone::White).unwrap();

    for row in 0..17 {
        for col in 0..17 {
            let expected = if (row, col) == (3, 7) {
                Some(TileStatus::Stone(Stone::White))
            } else {
                Board::new().get(at((row, col)))
            };
            assert_eq!(board.get(at((row, col))), expected);
        }
    }
}

#[test]
fn place_stone_does_not_change_the_given_board() {
    let board = Board::new();
    board.place_stone(at((3, 7)), Stone::Black).unwrap();

    assert_eq!(board, Board::new());
}

#[test]
fn place_stone_rejects_tiles_that_are_not_empty() {
    let board = create_board(&[(Stone::Black, &[(8, 8)]), (Stone::White, &[(8, 9)])]);

    for cell in [(8, 8), (8, 9), (0, 0), (16, 8)] {
        for stone in STONES {
            assert_eq!(
                board.place_stone(at(cell), stone),
                Err(PlaceStoneError::NotEmpty)
            );
        }
    }
}

#[test]
fn place_stone_rejects_positions_outside_the_board() {
    for cell in [(17, 8), (8, 17), (usize::MAX, 8), (8, usize::MAX)] {
        assert_eq!(
            Board::new().place_stone(at(cell), Stone::Black),
            Err(PlaceStoneError::OutOfBounds)
        );
    }
}

#[test]
fn has_any_stone_ignores_walls_and_empty_tiles() {
    assert!(!Board::new().has_any_stone());
}

#[test]
fn has_any_stone_is_true_with_a_single_stone() {
    for stone in STONES {
        assert!(create_board(&[(stone, &[(15, 15)])]).has_any_stone());
    }
}

#[test]
fn are_all_tiles_filled_only_when_every_tile_has_a_stone() {
    assert!(!Board::new().are_all_tiles_filled());
    assert!(!create_full_board_without_five(Some((15, 15))).are_all_tiles_filled());
    assert!(create_full_board_without_five(None).are_all_tiles_filled());
}

#[test]
fn empty_positions_are_listed_row_by_row() {
    let board = create_board(&[(Stone::Black, &[(1, 2)])]);
    let expected: Vec<_> = playable_cells()
        .filter(|&cell| cell != (1, 2))
        .map(at)
        .collect();

    assert_eq!(board.empty_positions().collect::<Vec<_>>(), expected);
}

#[test]
fn from_tiles_restores_a_board() {
    let board = create_board(&[(Stone::Black, &[(8, 8)]), (Stone::White, &[(1, 15)])]);

    assert_eq!(Board::from_tiles(*board.tiles()), board);
}
