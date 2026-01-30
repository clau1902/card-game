export type Suit = "hearts" | "diamonds" | "clubs" | "spades";
export type Rank = "A" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "J" | "Q" | "K";

export interface Card {
  suit: Suit;
  rank: Rank;
  faceUp: boolean;
  id: string;
}

export interface GameState {
  stock: Card[];
  waste: Card[];
  foundations: Card[][];
  tableau: Card[][];
  moves: number;
  won: boolean;
}

export const SUITS: Suit[] = ["hearts", "diamonds", "clubs", "spades"];
export const RANKS: Rank[] = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

export function isRed(suit: Suit): boolean {
  return suit === "hearts" || suit === "diamonds";
}

export function getRankValue(rank: Rank): number {
  const values: Record<Rank, number> = {
    A: 1, "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7,
    "8": 8, "9": 9, "10": 10, J: 11, Q: 12, K: 13,
  };
  return values[rank];
}

export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        suit,
        rank,
        faceUp: false,
        id: `${suit}-${rank}`,
      });
    }
  }
  return deck;
}

export function shuffleDeck(deck: Card[]): Card[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function initializeGame(): GameState {
  const deck = shuffleDeck(createDeck());
  const tableau: Card[][] = [[], [], [], [], [], [], []];
  let cardIndex = 0;

  // Deal cards to tableau
  for (let col = 0; col < 7; col++) {
    for (let row = col; row < 7; row++) {
      const card = { ...deck[cardIndex] };
      card.faceUp = row === col;
      tableau[row].push(card);
      cardIndex++;
    }
  }

  // Remaining cards go to stock
  const stock = deck.slice(cardIndex).map((c) => ({ ...c, faceUp: false }));

  return {
    stock,
    waste: [],
    foundations: [[], [], [], []],
    tableau,
    moves: 0,
    won: false,
  };
}

export function canMoveToFoundation(card: Card, foundation: Card[]): boolean {
  if (foundation.length === 0) {
    return card.rank === "A";
  }
  const topCard = foundation[foundation.length - 1];
  return (
    card.suit === topCard.suit &&
    getRankValue(card.rank) === getRankValue(topCard.rank) + 1
  );
}

export function canMoveToTableau(card: Card, pile: Card[]): boolean {
  if (pile.length === 0) {
    return card.rank === "K";
  }
  const topCard = pile[pile.length - 1];
  if (!topCard.faceUp) return false;
  return (
    isRed(card.suit) !== isRed(topCard.suit) &&
    getRankValue(card.rank) === getRankValue(topCard.rank) - 1
  );
}

export function drawFromStock(state: GameState): GameState {
  if (state.stock.length === 0) {
    // Reset stock from waste
    return {
      ...state,
      stock: state.waste.map((c) => ({ ...c, faceUp: false })).reverse(),
      waste: [],
      moves: state.moves + 1,
    };
  }

  const newStock = [...state.stock];
  const card = { ...newStock.pop()!, faceUp: true };

  return {
    ...state,
    stock: newStock,
    waste: [...state.waste, card],
    moves: state.moves + 1,
  };
}

export function moveWasteToFoundation(
  state: GameState,
  foundationIndex: number
): GameState | null {
  if (state.waste.length === 0) return null;

  const card = state.waste[state.waste.length - 1];
  if (!canMoveToFoundation(card, state.foundations[foundationIndex])) {
    return null;
  }

  const newWaste = state.waste.slice(0, -1);
  const newFoundations = state.foundations.map((f, i) =>
    i === foundationIndex ? [...f, { ...card }] : [...f]
  );

  return checkWin({
    ...state,
    waste: newWaste,
    foundations: newFoundations,
    moves: state.moves + 1,
  });
}

export function moveWasteToTableau(
  state: GameState,
  tableauIndex: number
): GameState | null {
  if (state.waste.length === 0) return null;

  const card = state.waste[state.waste.length - 1];
  if (!canMoveToTableau(card, state.tableau[tableauIndex])) {
    return null;
  }

  const newWaste = state.waste.slice(0, -1);
  const newTableau = state.tableau.map((pile, i) =>
    i === tableauIndex ? [...pile, { ...card }] : [...pile]
  );

  return {
    ...state,
    waste: newWaste,
    tableau: newTableau,
    moves: state.moves + 1,
  };
}

export function moveTableauToFoundation(
  state: GameState,
  tableauIndex: number,
  foundationIndex: number
): GameState | null {
  const pile = state.tableau[tableauIndex];
  if (pile.length === 0) return null;

  const card = pile[pile.length - 1];
  if (!card.faceUp) return null;
  if (!canMoveToFoundation(card, state.foundations[foundationIndex])) {
    return null;
  }

  const newTableau = state.tableau.map((p, i) => {
    if (i !== tableauIndex) return [...p];
    const newPile = p.slice(0, -1);
    if (newPile.length > 0 && !newPile[newPile.length - 1].faceUp) {
      newPile[newPile.length - 1] = { ...newPile[newPile.length - 1], faceUp: true };
    }
    return newPile;
  });

  const newFoundations = state.foundations.map((f, i) =>
    i === foundationIndex ? [...f, { ...card }] : [...f]
  );

  return checkWin({
    ...state,
    tableau: newTableau,
    foundations: newFoundations,
    moves: state.moves + 1,
  });
}

export function moveTableauToTableau(
  state: GameState,
  fromIndex: number,
  toIndex: number,
  cardIndex: number
): GameState | null {
  if (fromIndex === toIndex) return null;

  const fromPile = state.tableau[fromIndex];
  const toPile = state.tableau[toIndex];

  if (cardIndex < 0 || cardIndex >= fromPile.length) return null;

  const card = fromPile[cardIndex];
  if (!card.faceUp) return null;
  if (!canMoveToTableau(card, toPile)) return null;

  const cardsToMove = fromPile.slice(cardIndex);
  const newFromPile = fromPile.slice(0, cardIndex);

  if (newFromPile.length > 0 && !newFromPile[newFromPile.length - 1].faceUp) {
    newFromPile[newFromPile.length - 1] = {
      ...newFromPile[newFromPile.length - 1],
      faceUp: true,
    };
  }

  const newTableau = state.tableau.map((pile, i) => {
    if (i === fromIndex) return newFromPile;
    if (i === toIndex) return [...pile, ...cardsToMove.map((c) => ({ ...c }))];
    return [...pile];
  });

  return {
    ...state,
    tableau: newTableau,
    moves: state.moves + 1,
  };
}

export function moveFoundationToTableau(
  state: GameState,
  foundationIndex: number,
  tableauIndex: number
): GameState | null {
  const foundation = state.foundations[foundationIndex];
  if (foundation.length === 0) return null;

  const card = foundation[foundation.length - 1];
  if (!canMoveToTableau(card, state.tableau[tableauIndex])) {
    return null;
  }

  const newFoundations = state.foundations.map((f, i) =>
    i === foundationIndex ? f.slice(0, -1) : [...f]
  );

  const newTableau = state.tableau.map((pile, i) =>
    i === tableauIndex ? [...pile, { ...card }] : [...pile]
  );

  return {
    ...state,
    foundations: newFoundations,
    tableau: newTableau,
    moves: state.moves + 1,
  };
}

export function checkWin(state: GameState): GameState {
  const won = state.foundations.every((f) => f.length === 13);
  return { ...state, won };
}

export function autoMoveToFoundation(state: GameState): GameState {
  // Try to auto-move cards to foundations
  let newState = state;
  let moved = true;

  while (moved) {
    moved = false;

    // Check waste
    if (newState.waste.length > 0) {
      for (let f = 0; f < 4; f++) {
        const result = moveWasteToFoundation(newState, f);
        if (result) {
          newState = result;
          moved = true;
          break;
        }
      }
    }

    // Check tableau
    if (!moved) {
      for (let t = 0; t < 7; t++) {
        for (let f = 0; f < 4; f++) {
          const result = moveTableauToFoundation(newState, t, f);
          if (result) {
            newState = result;
            moved = true;
            break;
          }
        }
        if (moved) break;
      }
    }
  }

  return newState;
}
