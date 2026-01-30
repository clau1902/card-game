import { test, expect, describe } from "bun:test";
import {
  createDeck,
  shuffleDeck,
  initializeGame,
  isRed,
  getRankValue,
  canMoveToFoundation,
  canMoveToTableau,
  drawFromStock,
  moveWasteToFoundation,
  moveTableauToTableau,
  moveTableauToFoundation,
  Card,
  SUITS,
  RANKS,
} from "./game";

describe("createDeck", () => {
  test("creates a deck with 52 cards", () => {
    const deck = createDeck();
    expect(deck.length).toBe(52);
  });

  test("has 4 suits with 13 cards each", () => {
    const deck = createDeck();
    for (const suit of SUITS) {
      const suitCards = deck.filter((c) => c.suit === suit);
      expect(suitCards.length).toBe(13);
    }
  });

  test("has all ranks for each suit", () => {
    const deck = createDeck();
    for (const suit of SUITS) {
      const suitCards = deck.filter((c) => c.suit === suit);
      const ranks = suitCards.map((c) => c.rank);
      expect(ranks.sort()).toEqual([...RANKS].sort());
    }
  });

  test("all cards start face down", () => {
    const deck = createDeck();
    expect(deck.every((c) => c.faceUp === false)).toBe(true);
  });

  test("each card has a unique id", () => {
    const deck = createDeck();
    const ids = new Set(deck.map((c) => c.id));
    expect(ids.size).toBe(52);
  });
});

describe("shuffleDeck", () => {
  test("returns 52 cards", () => {
    const deck = createDeck();
    const shuffled = shuffleDeck(deck);
    expect(shuffled.length).toBe(52);
  });

  test("contains all the same cards", () => {
    const deck = createDeck();
    const shuffled = shuffleDeck(deck);
    const originalIds = deck.map((c) => c.id).sort();
    const shuffledIds = shuffled.map((c) => c.id).sort();
    expect(shuffledIds).toEqual(originalIds);
  });

  test("does not mutate original deck", () => {
    const deck = createDeck();
    const originalOrder = deck.map((c) => c.id);
    shuffleDeck(deck);
    expect(deck.map((c) => c.id)).toEqual(originalOrder);
  });
});

describe("isRed", () => {
  test("hearts is red", () => {
    expect(isRed("hearts")).toBe(true);
  });

  test("diamonds is red", () => {
    expect(isRed("diamonds")).toBe(true);
  });

  test("clubs is not red", () => {
    expect(isRed("clubs")).toBe(false);
  });

  test("spades is not red", () => {
    expect(isRed("spades")).toBe(false);
  });
});

describe("getRankValue", () => {
  test("Ace is 1", () => {
    expect(getRankValue("A")).toBe(1);
  });

  test("number cards have correct values", () => {
    expect(getRankValue("2")).toBe(2);
    expect(getRankValue("5")).toBe(5);
    expect(getRankValue("10")).toBe(10);
  });

  test("face cards have correct values", () => {
    expect(getRankValue("J")).toBe(11);
    expect(getRankValue("Q")).toBe(12);
    expect(getRankValue("K")).toBe(13);
  });
});

describe("initializeGame", () => {
  test("creates valid game state", () => {
    const game = initializeGame();
    expect(game.moves).toBe(0);
    expect(game.won).toBe(false);
    expect(game.waste.length).toBe(0);
  });

  test("tableau has 7 piles with correct card counts", () => {
    const game = initializeGame();
    expect(game.tableau.length).toBe(7);
    for (let i = 0; i < 7; i++) {
      expect(game.tableau[i].length).toBe(i + 1);
    }
  });

  test("top card of each tableau pile is face up", () => {
    const game = initializeGame();
    for (let i = 0; i < 7; i++) {
      const pile = game.tableau[i];
      expect(pile[pile.length - 1].faceUp).toBe(true);
      for (let j = 0; j < pile.length - 1; j++) {
        expect(pile[j].faceUp).toBe(false);
      }
    }
  });

  test("stock has remaining 24 cards", () => {
    const game = initializeGame();
    expect(game.stock.length).toBe(24);
  });

  test("stock cards are face down", () => {
    const game = initializeGame();
    expect(game.stock.every((c) => c.faceUp === false)).toBe(true);
  });

  test("foundations start empty", () => {
    const game = initializeGame();
    expect(game.foundations.length).toBe(4);
    expect(game.foundations.every((f) => f.length === 0)).toBe(true);
  });

  test("all 52 cards are distributed", () => {
    const game = initializeGame();
    const allCards = [
      ...game.stock,
      ...game.waste,
      ...game.foundations.flat(),
      ...game.tableau.flat(),
    ];
    expect(allCards.length).toBe(52);
  });
});

describe("canMoveToFoundation", () => {
  test("Ace can be placed on empty foundation", () => {
    const ace: Card = { suit: "hearts", rank: "A", faceUp: true, id: "hearts-A" };
    expect(canMoveToFoundation(ace, [])).toBe(true);
  });

  test("non-Ace cannot be placed on empty foundation", () => {
    const two: Card = { suit: "hearts", rank: "2", faceUp: true, id: "hearts-2" };
    expect(canMoveToFoundation(two, [])).toBe(false);
  });

  test("correct card can be placed on foundation", () => {
    const ace: Card = { suit: "hearts", rank: "A", faceUp: true, id: "hearts-A" };
    const two: Card = { suit: "hearts", rank: "2", faceUp: true, id: "hearts-2" };
    expect(canMoveToFoundation(two, [ace])).toBe(true);
  });

  test("wrong suit cannot be placed", () => {
    const ace: Card = { suit: "hearts", rank: "A", faceUp: true, id: "hearts-A" };
    const two: Card = { suit: "diamonds", rank: "2", faceUp: true, id: "diamonds-2" };
    expect(canMoveToFoundation(two, [ace])).toBe(false);
  });

  test("skipping ranks is not allowed", () => {
    const ace: Card = { suit: "hearts", rank: "A", faceUp: true, id: "hearts-A" };
    const three: Card = { suit: "hearts", rank: "3", faceUp: true, id: "hearts-3" };
    expect(canMoveToFoundation(three, [ace])).toBe(false);
  });
});

describe("canMoveToTableau", () => {
  test("King can be placed on empty pile", () => {
    const king: Card = { suit: "hearts", rank: "K", faceUp: true, id: "hearts-K" };
    expect(canMoveToTableau(king, [])).toBe(true);
  });

  test("non-King cannot be placed on empty pile", () => {
    const queen: Card = { suit: "hearts", rank: "Q", faceUp: true, id: "hearts-Q" };
    expect(canMoveToTableau(queen, [])).toBe(false);
  });

  test("alternating colors with descending rank is valid", () => {
    const redKing: Card = { suit: "hearts", rank: "K", faceUp: true, id: "hearts-K" };
    const blackQueen: Card = { suit: "spades", rank: "Q", faceUp: true, id: "spades-Q" };
    expect(canMoveToTableau(blackQueen, [redKing])).toBe(true);
  });

  test("same color is not valid", () => {
    const redKing: Card = { suit: "hearts", rank: "K", faceUp: true, id: "hearts-K" };
    const redQueen: Card = { suit: "diamonds", rank: "Q", faceUp: true, id: "diamonds-Q" };
    expect(canMoveToTableau(redQueen, [redKing])).toBe(false);
  });

  test("non-descending rank is not valid", () => {
    const redKing: Card = { suit: "hearts", rank: "K", faceUp: true, id: "hearts-K" };
    const blackJack: Card = { suit: "spades", rank: "J", faceUp: true, id: "spades-J" };
    expect(canMoveToTableau(blackJack, [redKing])).toBe(false);
  });

  test("cannot place on face-down card", () => {
    const redKing: Card = { suit: "hearts", rank: "K", faceUp: false, id: "hearts-K" };
    const blackQueen: Card = { suit: "spades", rank: "Q", faceUp: true, id: "spades-Q" };
    expect(canMoveToTableau(blackQueen, [redKing])).toBe(false);
  });
});

describe("drawFromStock", () => {
  test("moves card from stock to waste", () => {
    const game = initializeGame();
    const stockLength = game.stock.length;
    const newGame = drawFromStock(game);

    expect(newGame.stock.length).toBe(stockLength - 1);
    expect(newGame.waste.length).toBe(1);
    expect(newGame.waste[0].faceUp).toBe(true);
  });

  test("increments move count", () => {
    const game = initializeGame();
    const newGame = drawFromStock(game);
    expect(newGame.moves).toBe(1);
  });

  test("recycles waste when stock is empty", () => {
    let game = initializeGame();
    // Draw all cards from stock
    while (game.stock.length > 0) {
      game = drawFromStock(game);
    }
    const wasteLength = game.waste.length;
    expect(game.stock.length).toBe(0);

    // Recycle
    game = drawFromStock(game);
    expect(game.stock.length).toBe(wasteLength);
    expect(game.waste.length).toBe(0);
    expect(game.stock.every((c) => c.faceUp === false)).toBe(true);
  });
});

describe("moveWasteToFoundation", () => {
  test("returns null when waste is empty", () => {
    const game = initializeGame();
    expect(moveWasteToFoundation(game, 0)).toBeNull();
  });

  test("moves Ace to empty foundation", () => {
    let game = initializeGame();
    // Keep drawing until we find an Ace in waste
    for (let i = 0; i < 100 && game.waste.length === 0; i++) {
      game = drawFromStock(game);
    }

    // Manually set up a scenario with an Ace in waste
    const testGame: typeof game = {
      ...game,
      waste: [{ suit: "hearts", rank: "A", faceUp: true, id: "hearts-A" }],
    };

    const result = moveWasteToFoundation(testGame, 0);
    expect(result).not.toBeNull();
    expect(result!.foundations[0].length).toBe(1);
    expect(result!.foundations[0][0].rank).toBe("A");
    expect(result!.waste.length).toBe(0);
  });
});

describe("moveTableauToTableau", () => {
  test("moves cards between piles", () => {
    const game = initializeGame();

    // Set up a valid move scenario
    const testGame: typeof game = {
      ...game,
      tableau: [
        [{ suit: "hearts", rank: "K", faceUp: true, id: "hearts-K" }],
        [{ suit: "spades", rank: "Q", faceUp: true, id: "spades-Q" }],
        [], [], [], [], [],
      ],
    };

    const result = moveTableauToTableau(testGame, 1, 0, 0);
    expect(result).not.toBeNull();
    expect(result!.tableau[0].length).toBe(2);
    expect(result!.tableau[1].length).toBe(0);
  });

  test("flips revealed card", () => {
    const game = initializeGame();

    // Set up a scenario where a card will be revealed
    const testGame: typeof game = {
      ...game,
      tableau: [
        [{ suit: "hearts", rank: "K", faceUp: true, id: "hearts-K" }],
        [
          { suit: "clubs", rank: "A", faceUp: false, id: "clubs-A" },
          { suit: "spades", rank: "Q", faceUp: true, id: "spades-Q" },
        ],
        [], [], [], [], [],
      ],
    };

    const result = moveTableauToTableau(testGame, 1, 0, 1);
    expect(result).not.toBeNull();
    expect(result!.tableau[1][0].faceUp).toBe(true);
  });

  test("returns null for invalid move", () => {
    const game = initializeGame();

    const testGame: typeof game = {
      ...game,
      tableau: [
        [{ suit: "hearts", rank: "K", faceUp: true, id: "hearts-K" }],
        [{ suit: "diamonds", rank: "Q", faceUp: true, id: "diamonds-Q" }], // Same color
        [], [], [], [], [],
      ],
    };

    const result = moveTableauToTableau(testGame, 1, 0, 0);
    expect(result).toBeNull();
  });

  test("returns null for same pile", () => {
    const game = initializeGame();
    const result = moveTableauToTableau(game, 0, 0, 0);
    expect(result).toBeNull();
  });
});

describe("moveTableauToFoundation", () => {
  test("moves card from tableau to foundation", () => {
    const game = initializeGame();

    const testGame: typeof game = {
      ...game,
      tableau: [
        [{ suit: "hearts", rank: "A", faceUp: true, id: "hearts-A" }],
        [], [], [], [], [], [],
      ],
    };

    const result = moveTableauToFoundation(testGame, 0, 0);
    expect(result).not.toBeNull();
    expect(result!.foundations[0].length).toBe(1);
    expect(result!.tableau[0].length).toBe(0);
  });

  test("returns null for empty pile", () => {
    const game = initializeGame();

    const testGame: typeof game = {
      ...game,
      tableau: [[], [], [], [], [], [], []],
    };

    const result = moveTableauToFoundation(testGame, 0, 0);
    expect(result).toBeNull();
  });
});

describe("win condition", () => {
  test("game is won when all foundations have 13 cards", () => {
    const game = initializeGame();

    // Create a winning state
    const winningFoundations = SUITS.map((suit) =>
      RANKS.map((rank) => ({
        suit,
        rank,
        faceUp: true,
        id: `${suit}-${rank}`,
      }))
    );

    const testGame: typeof game = {
      ...game,
      foundations: winningFoundations,
      tableau: [[], [], [], [], [], [], []],
      stock: [],
      waste: [],
    };

    // Move a card to trigger win check
    const result = moveTableauToFoundation(
      {
        ...testGame,
        tableau: [[{ suit: "hearts", rank: "A", faceUp: true, id: "test" }], [], [], [], [], [], []],
        foundations: [
          RANKS.slice(0, 12).map((rank) => ({ suit: "hearts" as const, rank, faceUp: true, id: `hearts-${rank}` })),
          winningFoundations[1],
          winningFoundations[2],
          winningFoundations[3],
        ],
      },
      0,
      0
    );

    // The move is invalid since K should come before A being added
    // Let's test with a proper sequence
    const almostWon: typeof game = {
      ...game,
      foundations: [
        RANKS.slice(0, 12).map((rank) => ({ suit: "hearts" as const, rank, faceUp: true, id: `hearts-${rank}` })),
        RANKS.map((rank) => ({ suit: "diamonds" as const, rank, faceUp: true, id: `diamonds-${rank}` })),
        RANKS.map((rank) => ({ suit: "clubs" as const, rank, faceUp: true, id: `clubs-${rank}` })),
        RANKS.map((rank) => ({ suit: "spades" as const, rank, faceUp: true, id: `spades-${rank}` })),
      ],
      tableau: [[{ suit: "hearts", rank: "K", faceUp: true, id: "hearts-K" }], [], [], [], [], [], []],
      stock: [],
      waste: [],
    };

    const winResult = moveTableauToFoundation(almostWon, 0, 0);
    expect(winResult).not.toBeNull();
    expect(winResult!.won).toBe(true);
  });
});
