use std::{array, error, fmt};

use crate::{BOARD_LENGTH, Position, Stone, TileStatus};

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Board {
    tiles: [[TileStatus; BOARD_LENGTH]; BOARD_LENGTH],
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum PlaceStoneError {
    OutOfBounds,
    NotEmpty,
}

impl fmt::Display for PlaceStoneError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(match self {
            Self::OutOfBounds => "the position is outside the board",
            Self::NotEmpty => "the tile is not empty",
        })
    }
}

impl error::Error for PlaceStoneError {}

impl Default for Board {
    fn default() -> Self {
        Self::new()
    }
}

impl Board {
    /// Creates an empty board surrounded by walls.
    pub fn new() -> Self {
        let is_edge = |index: usize| index == 0 || index == BOARD_LENGTH - 1;
        Self::from_tiles(array::from_fn(|row_index| {
            array::from_fn(|col_index| {
                if is_edge(row_index) || is_edge(col_index) {
                    TileStatus::Wall
                } else {
                    TileStatus::Empty
                }
            })
        }))
    }

    /// Restores a saved board as is. The position of the walls is not checked.
    pub fn from_tiles(tiles: [[TileStatus; BOARD_LENGTH]; BOARD_LENGTH]) -> Self {
        Self { tiles }
    }

    pub fn tiles(&self) -> &[[TileStatus; BOARD_LENGTH]; BOARD_LENGTH] {
        &self.tiles
    }

    /// Returns `None` if the position is outside the board.
    pub fn get(&self, position: Position) -> Option<TileStatus> {
        self.tiles
            .get(position.row_index)?
            .get(position.col_index)
            .copied()
    }

    pub fn has_any_stone(&self) -> bool {
        self.tiles
            .iter()
            .flatten()
            .any(|status| matches!(status, TileStatus::Stone(_)))
    }

    pub fn are_all_tiles_filled(&self) -> bool {
        self.empty_positions().next().is_none()
    }

    /// Returns the empty tiles from the top left, row by row.
    pub fn empty_positions(&self) -> impl Iterator<Item = Position> + '_ {
        self.tiles.iter().enumerate().flat_map(|(row_index, row)| {
            row.iter()
                .enumerate()
                .filter(|(_, status)| **status == TileStatus::Empty)
                .map(move |(col_index, _)| Position {
                    row_index,
                    col_index,
                })
        })
    }

    /// Returns a new board with the stone placed.
    pub fn place_stone(&self, position: Position, stone: Stone) -> Result<Self, PlaceStoneError> {
        let mut board = self.clone();
        let tile = board
            .tiles
            .get_mut(position.row_index)
            .and_then(|row| row.get_mut(position.col_index))
            .ok_or(PlaceStoneError::OutOfBounds)?;
        if *tile != TileStatus::Empty {
            return Err(PlaceStoneError::NotEmpty);
        }
        *tile = TileStatus::Stone(stone);
        Ok(board)
    }
}
