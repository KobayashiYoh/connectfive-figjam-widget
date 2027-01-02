use connectfive_core::{
    Board, GameResult, Position, Stone, TileStatus, judge_game_result, select_cpu_move,
};

use crate::helpers::{Cell, STONES, at, create_board, create_full_board_without_five, line};

fn is_winning_move(board: &Board, position: Position, stone: Stone) -> bool {
    let board = board.place_stone(position, stone).unwrap();
    judge_game_result(&board, position, stone) == GameResult::Win
}

fn fours() -> Vec<(&'static str, Vec<Cell>)> {
    let mut gapped = line((8, 5), (0, 1), 5);
    gapped.remove(2);
    vec![
        ("horizontal", line((8, 5), (0, 1), 4)),
        ("vertical", line((5, 8), (1, 0), 4)),
        ("diagonal down-right", line((5, 5), (1, 1), 4)),
        ("diagonal down-left", line((5, 11), (1, -1), 4)),
        ("gapped", gapped),
        ("at the edge", line((1, 1), (0, 1), 4)),
    ]
}

#[test]
fn always_selects_an_empty_tile_until_the_board_is_full() {
    let mut board = Board::new();
    for i in 0..225 {
        let stone = STONES[i % 2];
        let position = select_cpu_move(&board, stone).unwrap();
        assert_eq!(board.get(position), Some(TileStatus::Empty));
        board = board.place_stone(position, stone).unwrap();
    }

    assert_eq!(select_cpu_move(&board, Stone::White), None);
}

#[test]
fn selects_the_only_empty_tile() {
    let board = create_full_board_without_five(Some((15, 1)));

    assert_eq!(select_cpu_move(&board, Stone::White), Some(at((15, 1))));
}

#[test]
fn completes_its_own_four() {
    for cpu in STONES {
        for (name, cells) in fours() {
            let board = create_board(&[(cpu, &cells)]);
            let position = select_cpu_move(&board, cpu).unwrap();
            assert!(is_winning_move(&board, position, cpu), "{name} {cpu:?}");
        }
    }
}

#[test]
fn blocks_the_opponents_four() {
    for cpu in STONES {
        let opponent = cpu.opponent();
        for (name, cells) in fours() {
            let board = create_board(&[(opponent, &cells)]);
            let position = select_cpu_move(&board, cpu).unwrap();
            assert!(
                is_winning_move(&board, position, opponent),
                "{name} {cpu:?}"
            );
        }
    }
}

#[test]
fn wins_rather_than_blocking_when_both_have_four() {
    for cpu in STONES {
        let board = create_board(&[
            (cpu, &line((12, 5), (0, 1), 4)),
            (cpu.opponent(), &line((4, 5), (0, 1), 4)),
        ]);
        let position = select_cpu_move(&board, cpu).unwrap();
        assert!(is_winning_move(&board, position, cpu), "{cpu:?}");
    }
}

#[test]
fn blocks_the_remaining_end_of_a_four_blocked_on_one_side() {
    let board = create_board(&[
        (Stone::Black, &line((8, 5), (0, 1), 4)),
        (Stone::White, &[(8, 4)]),
    ]);

    assert_eq!(select_cpu_move(&board, Stone::White), Some(at((8, 9))));
}

#[test]
fn does_not_panic_on_boards_without_walls() {
    for status in [
        TileStatus::Empty,
        TileStatus::Stone(Stone::Black),
        TileStatus::Stone(Stone::White),
    ] {
        let mut tiles = [[status; 17]; 17];
        tiles[0][0] = TileStatus::Empty;
        tiles[16][16] = TileStatus::Empty;
        for stone in STONES {
            assert!(select_cpu_move(&Board::from_tiles(tiles), stone).is_some());
        }
    }
}
