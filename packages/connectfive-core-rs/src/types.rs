#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Stone {
    Black,
    White,
}

impl Stone {
    pub fn opponent(self) -> Self {
        match self {
            Self::Black => Self::White,
            Self::White => Self::Black,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum TileStatus {
    Wall,
    Empty,
    Stone(Stone),
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum GameResult {
    Playing,
    Win,
    Draw,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Position {
    pub row_index: usize,
    pub col_index: usize,
}

impl Position {
    pub(crate) fn offset(self, row_step: isize, col_step: isize) -> Option<Self> {
        Some(Self {
            row_index: self.row_index.checked_add_signed(row_step)?,
            col_index: self.col_index.checked_add_signed(col_step)?,
        })
    }
}
