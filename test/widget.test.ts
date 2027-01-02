import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type Cell, type Game, startWidget } from "./gameDriver";
import { notify, switchUser, type TestUser } from "./widgetMock";

const CPU_BUTTON = "Play vs CPU";

const createUser = (
  id: string | null,
  name: string,
  sessionId: number
): TestUser => ({
  id,
  name,
  photoUrl: id && `https://example.com/${id}.png`,
  color: "#9747FF",
  sessionId,
});
const alice = createUser("1", "Alice", 1);
const bob = createUser("2", "Bob", 2);
const carol = createUser("3", "Carol", 3);

/** Synced state as the published version stores it, written out to detect format changes. */
const createSavedState = (
  getStatus: (row: number, col: number) => "●" | "○" | " ",
  rest: Record<string, unknown> = {}
) => ({
  tileStatuses: Array.from({ length: 17 }, (_, row) =>
    Array.from({ length: 17 }, (_, col) =>
      [row, col].some((i) => i === 0 || i === 16) ? "■" : getStatus(row, col)
    )
  ),
  isBlackTurn: true,
  isGameOver: false,
  blackResultText: "",
  whiteResultText: "",
  ...rest,
});

const includes = (cells: Cell[], row: number, col: number) =>
  cells.some(([r, c]) => r === row && c === col);

const blackStone: Cell[] = [[8, 8]];
const whiteToMove = createSavedState(
  (row, col) => (includes(blackStone, row, col) ? "●" : " "),
  { isBlackTurn: false }
);

const winInNine: Cell[] = [
  [8, 4], [9, 4], [8, 5], [9, 5], [8, 6], [9, 6], [8, 7], [9, 7], [8, 8],
];
const winningFive: Cell[] = [[8, 4], [8, 5], [8, 6], [8, 7], [8, 8]];

const startTwoPlayerGame = async (savedState = {}) => {
  const game = await startWidget(savedState);
  await game.sitAs(alice, "black");
  await game.sitAs(bob, "white");
  return game;
};

const playAlternately = async (game: Game, cells: Cell[]) => {
  for (const cell of cells) {
    await game.moveAs(game.isTurnOf("black") ? alice : bob, cell);
  }
};

const finish = async (turn: Promise<unknown>) => {
  await vi.runAllTimersAsync();
  await turn;
};

const startCpuGame = async (savedState = {}) => {
  const game = await startWidget(savedState);
  switchUser(alice);
  await finish(game.clickButton(CPU_BUTTON));
  return game;
};

beforeEach(() => {
  vi.useFakeTimers();
  notify.mockClear();
  switchUser(null);
});

afterEach(() => {
  vi.useRealTimers();
});

describe("taking a seat", () => {
  it("shows two empty seats and says that names are visible", async () => {
    const game = await startWidget();

    expect(game.getStones("black")).toEqual([]);
    expect(game.getPlayerText("black")).toBe("Sit here Moves first");
    expect(game.getPlayerText("white")).toBe("Sit here Moves second");
    expect(game.getPrompt()).toBe(
      "Take a seat to play Your name and photo show on the board Play vs CPU"
    );
  });

  it.each(["black", "white"] as const)(
    "waits for an opponent after one person takes %s",
    async (stone) => {
      const game = await startWidget();
      await game.sitAs(alice, stone);

      expect(game.getPlayerText(stone)).toBe("A Alice Ready");
      expect(game.getPrompt()).toContain("Waiting for an opponent");
      await game.clickTile([8, 8]);
      expect(game.getStone([8, 8])).toBeNull();
    }
  );

  it("starts with black when both seats are taken", async () => {
    const game = await startTwoPlayerGame();

    expect(game.getPrompt()).toBe("");
    expect(game.getPlayerText("black")).toBe("A Alice To move");
    expect(game.getPlayerText("white")).toBe("B Bob");
  });

  it("starts against the CPU with one click", async () => {
    const game = await startCpuGame();

    expect(game.getPlayerText("black")).toBe("A Alice To move");
    expect(game.getPlayerText("white")).toBe("CPU");
  });

  it("lets the CPU move first when the person took white", async () => {
    const game = await startWidget();
    await game.sitAs(alice, "white");
    const turn = game.clickButton(CPU_BUTTON);

    expect(game.getPlayerText("black")).toBe("CPU Thinking…");
    await finish(turn);
    expect(game.getStones("black")).toHaveLength(1);
    expect(game.isTurnOf("white")).toBe(true);
  });

  it("gives the free seat to the CPU when the person took black", async () => {
    const game = await startWidget();
    await game.sitAs(alice, "black");
    await finish(game.clickButton(CPU_BUTTON));

    expect(game.getPlayerText("white")).toBe("CPU");
    expect(game.isTurnOf("black")).toBe(true);
  });

  it("saves only what is needed to show and recognize the person", async () => {
    const game = await startWidget();
    await game.sitAs(alice, "black");

    expect(game.state.blackSeat).toEqual({
      type: "User",
      userId: "1",
      name: "Alice",
      photoUrl: "https://example.com/1.png",
      color: "#9747FF",
    });
  });

  it("keeps the first person when two people click the same seat", async () => {
    const game = await startWidget();
    const { onClick } = game.getPlayer("black").props;
    switchUser(alice);
    await onClick?.();
    switchUser(bob);
    await onClick?.();

    expect(game.getPlayerText("black")).toContain("Alice");
  });

  it("only notifies when the user cannot be read", async () => {
    const game = await startWidget();
    await game.sitAs(null, "black");
    await game.clickButton(CPU_BUTTON);

    expect(notify).toHaveBeenCalledTimes(2);
    expect(game.getPlayerText("black")).toBe("Sit here Moves first");
  });
});

describe("player display", () => {
  it("puts the photo over the initial, so the initial remains if loading fails", async () => {
    const game = await startWidget();
    await game.sitAs(alice, "black");

    expect(game.getPhotos("black")).toEqual(["https://example.com/1.png"]);
    expect(game.getInitials("black")).toEqual(["A"]);
  });

  it("shows only the initial when there is no photo", async () => {
    const game = await startWidget();
    await game.sitAs({ ...alice, photoUrl: null }, "black");

    expect(game.getPhotos("black")).toEqual([]);
    expect(game.getInitials("black")).toEqual(["A"]);
  });

  it("shows a Japanese name as it is", async () => {
    const game = await startWidget();
    await game.sitAs({ ...alice, name: "山田 花子" }, "black");

    expect(game.getPlayerText("black")).toBe("山 山田 花子 Ready");
  });

  it("cuts off a long name on the screen but saves all of it", async () => {
    const name = "Maximiliana Oyelaran-Whitcombe";
    const game = await startWidget();
    await game.sitAs({ ...alice, name }, "black");

    expect(game.getPlayerText("black")).toMatch(/^M Maxim.{1,12}… Ready$/);
    expect(game.state.blackSeat).toMatchObject({ name });
  });
});

describe("game between two people", () => {
  it("places stones alternately and marks the last move", async () => {
    const game = await startTwoPlayerGame();

    await game.moveAs(alice, [8, 8]);
    expect(game.getStone([8, 8])).toBe("black");
    expect(game.getLastMove()).toEqual([[8, 8]]);
    expect(game.isTurnOf("black")).toBe(false);
    expect(game.isTurnOf("white")).toBe(true);

    await game.moveAs(bob, [1, 15]);
    expect(game.getStone([1, 15])).toBe("white");
    expect(game.getLastMove()).toEqual([[1, 15]]);
    expect(game.isTurnOf("black")).toBe(true);
  });

  it.each([
    ["the opponent", bob],
    ["a person without a seat", carol],
    ["a person who is not logged in", createUser(null, "Anonymous", 9)],
    ["a person who cannot be read", null],
  ])("ignores a move by %s", async (_, user) => {
    const game = await startTwoPlayerGame();
    await game.moveAs(user, [8, 8]);

    expect(game.getStone([8, 8])).toBeNull();
    expect(game.isTurnOf("black")).toBe(true);
  });

  it("ignores a click on a tile that has a stone", async () => {
    const game = await startTwoPlayerGame();
    await game.moveAs(alice, [8, 8]);
    await game.moveAs(bob, [8, 8]);

    expect(game.getStones("black")).toEqual([[8, 8]]);
    expect(game.getStones("white")).toEqual([]);
    expect(game.isTurnOf("white")).toBe(true);
  });

  it("applies simultaneous clicks once when one person holds both seats", async () => {
    const game = await startWidget();
    await game.sitAs(alice, "black");
    await game.sitAs(alice, "white");
    const clicks = ([[8, 8], [8, 9]] as Cell[]).map(
      (cell) => game.getTile(cell).props.onClick
    );
    await Promise.all(clicks.map((onClick) => onClick?.()));

    expect(game.getStones("black")).toEqual([[8, 8]]);
    expect(game.getStones("white")).toEqual([]);
    await game.clickTile([8, 9]);
    expect(game.getStones("white")).toEqual([[8, 9]]);
  });

  it("tells people who are not logged in apart", async () => {
    const first = createUser(null, "Anonymous", 1);
    const second = createUser(null, "Anonymous", 2);
    const game = await startWidget();
    await game.sitAs(first, "black");
    await game.sitAs(second, "white");

    await game.moveAs(second, [8, 8]);
    expect(game.getStone([8, 8])).toBeNull();
    await game.moveAs(first, [8, 8]);
    expect(game.getStone([8, 8])).toBe("black");
  });
});

describe("freeing a seat", () => {
  it("asks first and keeps the seat after Cancel", async () => {
    const game = await startTwoPlayerGame();
    await game.clickPlayer("black");
    expect(game.getPrompt()).toBe(
      "Free this seat? Alice leaves. The game is kept. Free seat Cancel"
    );
    await game.clickButton("Cancel");

    expect(game.getPrompt()).toBe("");
    expect(game.getPlayerText("black")).toContain("Alice");
  });

  it("continues the same game after another person frees and takes the seat", async () => {
    const game = await startTwoPlayerGame();
    await game.moveAs(alice, [8, 8]);
    switchUser(carol);
    await game.clickPlayer("white");
    await game.clickButton("Free seat");

    expect(game.getPlayerText("white")).toBe("Sit here Plays White");
    expect(game.getStones("black")).toEqual([[8, 8]]);

    await game.sitAs(carol, "white");
    await game.moveAs(bob, [8, 9]);
    expect(game.getStones("white")).toEqual([]);
    await game.moveAs(carol, [8, 9]);
    expect(game.getStones("white")).toEqual([[8, 9]]);
  });

  it("drops the CPU move when its seat is freed while it is thinking", async () => {
    const game = await startCpuGame();
    const turn = game.clickTile([8, 8]);
    await game.clickPlayer("white");
    await game.clickButton("Free seat");
    await finish(turn);

    expect(game.getStones("white")).toEqual([]);
    expect(game.getPlayerText("white")).toContain("Sit here");
  });

  it("is hinted at by a tooltip on taken seats only", async () => {
    const game = await startWidget();
    await game.sitAs(alice, "black");

    expect(game.getPlayer("black").props.tooltip).toBe("Free this seat");
    expect(game.getPlayer("white").props.tooltip).toBeUndefined();
  });
});

describe("game against the CPU", () => {
  it("shows that the CPU is thinking, then places one stone", async () => {
    const game = await startCpuGame();
    const turn = game.clickTile([8, 8]);

    expect(game.getPlayerText("white")).toBe("CPU Thinking…");
    expect(game.getStones("white")).toEqual([]);
    await finish(turn);
    expect(game.getStones("black")).toEqual([[8, 8]]);
    expect(game.getStones("white")).toHaveLength(1);
    expect(game.isTurnOf("black")).toBe(true);
  });

  it("places one stone even after extra clicks during its turn", async () => {
    const game = await startCpuGame();
    const turns = [game.clickTile([8, 8]), game.clickTile([1, 1])];
    await finish(Promise.all(turns));

    expect(game.getStones("black")).toEqual([[8, 8]]);
    expect(game.getStones("white")).toHaveLength(1);
  });

  it("resumes its turn after the widget was closed", async () => {
    const closed = await startCpuGame();
    void closed.clickTile([8, 8]);
    const savedState = structuredClone(closed.state);
    vi.clearAllTimers();

    const game = await startWidget(savedState);
    await finish(game.moveAs(bob, [1, 1]));

    expect(game.getStones("black")).toEqual([[8, 8]]);
    expect(game.getStones("white")).toHaveLength(1);
  });

  it("does not move after the person wins", async () => {
    const four = winningFive.slice(0, 4);
    const game = await startCpuGame(
      createSavedState((row, col) => (includes(four, row, col) ? "●" : " "))
    );
    await finish(game.clickTile([8, 8]));

    expect(game.getResult()).toContain("Alice wins");
    expect(game.getStones("white")).toEqual([]);
  });

  it("shows when the CPU wins", async () => {
    const four = winningFive.slice(0, 4);
    const game = await startCpuGame(
      createSavedState((row, col) => (includes(four, row, col) ? "○" : " "))
    );
    await finish(game.clickTile([1, 1]));

    expect(game.getResult()).toContain("CPU wins");
    expect(game.getPlayerText("white")).toBe("CPU Winner");
  });
});

describe("end of the game", () => {
  it("shows the winner, marks the line and stops the game", async () => {
    const game = await startTwoPlayerGame();
    await playAlternately(game, winInNine.slice(0, -1));
    expect(game.getResult()).toBe("");
    await game.moveAs(alice, [8, 8]);

    expect(game.getResult()).toBe(
      "A Alice wins Five in a row, 9 moves Rematch Change seats"
    );
    expect(game.getPlayerText("black")).toBe("A Alice Winner");
    expect(game.getPlayerText("white")).toBe("B Bob");
    expect(game.getWinningStones()).toEqual(winningFive);

    await game.moveAs(bob, [1, 1]);
    expect(game.getStone([1, 1])).toBeNull();
    expect(game.getPlayer("black").props.onClick).toBeUndefined();
  });

  it("shows when white wins", async () => {
    const game = await startTwoPlayerGame();
    await playAlternately(game, [[1, 1], ...winInNine]);

    expect(game.getResult()).toContain("Bob wins");
    expect(game.getPlayerText("white")).toBe("B Bob Winner");
    expect(game.getPlayerText("black")).toBe("A Alice");
  });

  it("shows a draw when the board fills up", async () => {
    const game = await startTwoPlayerGame(
      createSavedState((row, col) => {
        if (row === 15 && col === 15) {
          return " ";
        }
        return (col + 2 * row) % 4 < 2 ? "●" : "○";
      })
    );
    await game.moveAs(alice, [15, 15]);

    expect(game.getResult()).toBe("Draw 225 moves Rematch Change seats");
    expect(game.getPlayerText("black")).toBe("A Alice Draw");
    expect(game.getPlayerText("white")).toBe("B Bob Draw");
  });

  it("starts again with the same people after Rematch", async () => {
    const game = await startTwoPlayerGame();
    await playAlternately(game, winInNine);
    await game.clickButton("Rematch");

    expect(game.getStones("black")).toEqual([]);
    expect(game.getStones("white")).toEqual([]);
    expect(game.getResult()).toBe("");
    expect(game.getPlayerText("black")).toBe("A Alice To move");
    expect(game.getPlayerText("white")).toBe("B Bob");
  });

  it("empties the board and both seats after Change seats", async () => {
    const game = await startTwoPlayerGame();
    await playAlternately(game, winInNine);
    await game.clickButton("Change seats");

    expect(game.getStones("black")).toEqual([]);
    expect(game.getPlayerText("black")).toBe("Sit here Moves first");
    expect(game.getPlayerText("white")).toBe("Sit here Moves second");
  });
});

describe("widgets placed with the published version", () => {
  it("continues a game in progress after both people sit down", async () => {
    const game = await startWidget(whiteToMove);
    expect(game.getStones("black")).toEqual(blackStone);
    expect(game.getPlayerText("white")).toBe("Sit here Plays White");

    await game.sitAs(alice, "black");
    await game.sitAs(bob, "white");
    expect(game.isTurnOf("white")).toBe(true);
    await game.moveAs(bob, [8, 9]);

    expect(game.getStones("white")).toEqual([[8, 9]]);
    expect(game.getStones("black")).toEqual(blackStone);
    expect(game.isTurnOf("black")).toBe(true);
  });

  it("lets the CPU take over a game in progress", async () => {
    const game = await startCpuGame(whiteToMove);

    expect(game.getStones("black")).toEqual(blackStone);
    expect(game.getStones("white")).toHaveLength(1);
  });

  it("shows a finished game and can start a new one", async () => {
    const game = await startWidget(
      createSavedState((row, col) => (includes(winningFive, row, col) ? "●" : " "), {
        isGameOver: true,
        blackResultText: "Winner!",
        whiteResultText: "loser…",
      })
    );

    expect(game.getResult()).toBe("Black wins Five in a row, 5 moves New game");
    expect(game.getWinningStones()).toEqual(winningFive);
    await game.clickButton("New game");
    expect(game.getStones("black")).toEqual([]);
    expect(game.getPrompt()).toContain("Take a seat to play");
  });
});
