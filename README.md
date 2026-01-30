# Klondike Solitaire

A web-based implementation of the classic Klondike Solitaire card game, built with React, TypeScript, and Bun.

## About the Game

Klondike Solitaire is the most popular single-player card game. The objective is to move all 52 cards to four foundation piles, building each foundation from Ace to King in a single suit.

### Game Rules

**Setup:**
- 7 tableau columns with 1-7 cards each (top card face-up)
- 24 cards in the stock pile (face-down)
- 4 empty foundation piles

**Valid Moves:**

| Move | Rule |
|------|------|
| To Foundation | Start with Ace, build up sequentially (A, 2, 3...K), same suit only |
| To Empty Tableau | Only Kings can be placed |
| To Tableau Pile | Alternate colors (red/black), descending rank (K, Q, J, 10...A) |
| From Stock | Draw cards to waste; empty stock recycles from waste |

**Win Condition:** All 4 foundations complete with 13 cards each (Ace through King).

## Installation

```bash
bun install
```

## Running the Game

```bash
bun run server.ts
```

Then open your browser to the URL shown in the terminal.

## Running Tests

```bash
bun test
```

## Project Structure

```
├── lib/
│   ├── game.ts          # Core game logic and rules
│   └── game.test.ts     # Test suite
├── components/
│   ├── Solitaire.tsx    # Main game component with drag-drop UI
│   └── Card.tsx         # Card display component
├── frontend.tsx         # React entry point
├── server.ts            # Bun web server
├── index.html           # HTML shell
└── styles.css           # Styling
```

## Technologies

- **Runtime:** [Bun](https://bun.sh)
- **Frontend:** React, TypeScript
- **Styling:** Tailwind CSS
- **Testing:** Bun test runner
