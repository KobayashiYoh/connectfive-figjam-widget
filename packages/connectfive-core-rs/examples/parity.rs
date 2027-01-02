//! Prints what the Rust version computes for each command on stdin, for `parity/parity.test.ts`.
//!
//! - `board <289 tiles>`: starts from the given board
//! - `play <row> <col> <B|W>`: places a stone on the current board

use std::error::Error;
use std::fmt::Write as _;
use std::io::{self, BufRead, BufWriter, Write};

use connectfive_core::{
    BOARD_LENGTH, Board, Position, Stone, TileStatus, check_win, find_winning_tiles,
    judge_game_result, select_cpu_move,
};

fn to_tile(symbol: u8) -> Result<TileStatus, String> {
    match symbol {
        b'#' => Ok(TileStatus::Wall),
        b'.' => Ok(TileStatus::Empty),
        b'B' => Ok(TileStatus::Stone(Stone::Black)),
        b'W' => Ok(TileStatus::Stone(Stone::White)),
        _ => Err(format!("unknown tile {symbol}")),
    }
}

fn to_symbol(status: TileStatus) -> char {
    match status {
        TileStatus::Wall => '#',
        TileStatus::Empty => '.',
        TileStatus::Stone(Stone::Black) => 'B',
        TileStatus::Stone(Stone::White) => 'W',
    }
}

fn parse_board(symbols: &str) -> Result<Board, Box<dyn Error>> {
    let mut tiles = [[TileStatus::Empty; BOARD_LENGTH]; BOARD_LENGTH];
    if symbols.len() != BOARD_LENGTH * BOARD_LENGTH {
        return Err("wrong board size".into());
    }
    for (tile, symbol) in tiles.iter_mut().flatten().zip(symbols.bytes()) {
        *tile = to_tile(symbol)?;
    }
    Ok(Board::from_tiles(tiles))
}

fn describe(board: &Board, result: &str) -> Result<String, Box<dyn Error>> {
    let mut output = String::new();
    output.extend(board.tiles().iter().flatten().copied().map(to_symbol));
    write!(
        output,
        " {result} {} {} ",
        board.has_any_stone(),
        board.are_all_tiles_filled()
    )?;
    for row_index in 0..BOARD_LENGTH {
        for col_index in 0..BOARD_LENGTH {
            let position = Position {
                row_index,
                col_index,
            };
            let flags = u8::from(board.place_stone(position, Stone::Black).is_ok())
                + 2 * u8::from(check_win(board, position, Stone::Black))
                + 4 * u8::from(check_win(board, position, Stone::White));
            write!(output, "{flags}")?;
        }
    }
    for stone in [Stone::Black, Stone::White] {
        write!(output, " ")?;
        for row_index in 0..BOARD_LENGTH {
            for col_index in 0..BOARD_LENGTH {
                let position = Position {
                    row_index,
                    col_index,
                };
                let tiles = find_winning_tiles(board, position, stone);
                for tile in &tiles {
                    write!(output, "{},{};", tile.row_index, tile.col_index)?;
                }
                if !tiles.is_empty() {
                    write!(output, "/")?;
                }
            }
        }
    }
    for stone in [Stone::Black, Stone::White] {
        match select_cpu_move(board, stone) {
            Some(position) => write!(output, " {},{}", position.row_index, position.col_index)?,
            None => write!(output, " null")?,
        }
    }
    Ok(output)
}

fn main() -> Result<(), Box<dyn Error>> {
    let mut output = BufWriter::new(io::stdout().lock());
    let mut board = Board::new();
    for line in io::stdin().lock().lines() {
        let line = line?;
        let parts: Vec<&str> = line.split(' ').collect();
        let result = match parts.as_slice() {
            ["board", symbols] => {
                board = parse_board(symbols)?;
                "-".to_string()
            }
            ["play", row, col, stone] => {
                let position = Position {
                    row_index: row.parse()?,
                    col_index: col.parse()?,
                };
                let stone = match *stone {
                    "B" => Stone::Black,
                    _ => Stone::White,
                };
                board = board.place_stone(position, stone)?;
                format!("{:?}", judge_game_result(&board, position, stone)).to_lowercase()
            }
            _ => return Err(format!("unknown command: {line}").into()),
        };
        writeln!(output, "{}", describe(&board, &result)?)?;
    }
    Ok(())
}
