import React, { useState, useCallback } from "react";
import { Card, EmptySlot } from "./Card";
import {
  GameState,
  initializeGame,
  drawFromStock,
  moveWasteToFoundation,
  moveWasteToTableau,
  moveTableauToFoundation,
  moveTableauToTableau,
  moveFoundationToTableau,
} from "../lib/game";
import { RotateCcw, Undo2 } from "lucide-react";

interface DragData {
  source: "waste" | "tableau" | "foundation";
  tableauIndex?: number;
  foundationIndex?: number;
  cardIndex?: number;
}

export function Solitaire() {
  const [game, setGame] = useState<GameState>(initializeGame);
  const [history, setHistory] = useState<GameState[]>([]);

  const pushHistory = useCallback((newState: GameState) => {
    setHistory((h) => [...h, game]);
    setGame(newState);
  }, [game]);

  const undo = useCallback(() => {
    if (history.length === 0) return;
    setGame(history[history.length - 1]);
    setHistory((h) => h.slice(0, -1));
  }, [history]);

  const handleStockClick = useCallback(() => {
    pushHistory(drawFromStock(game));
  }, [game, pushHistory]);

  const handleWasteDoubleClick = useCallback(() => {
    for (let f = 0; f < 4; f++) {
      const result = moveWasteToFoundation(game, f);
      if (result) {
        pushHistory(result);
        return;
      }
    }
  }, [game, pushHistory]);

  const handleTableauDoubleClick = useCallback(
    (tableauIndex: number) => {
      for (let f = 0; f < 4; f++) {
        const result = moveTableauToFoundation(game, tableauIndex, f);
        if (result) {
          pushHistory(result);
          return;
        }
      }
    },
    [game, pushHistory]
  );

  const handleDragStart = useCallback(
    (e: React.DragEvent, data: DragData) => {
      e.dataTransfer.setData("application/json", JSON.stringify(data));
      e.dataTransfer.effectAllowed = "move";
    },
    []
  );

  const handleTableauDrop = useCallback(
    (e: React.DragEvent, toIndex: number) => {
      e.preventDefault();
      const data: DragData = JSON.parse(
        e.dataTransfer.getData("application/json")
      );

      let result: GameState | null = null;

      if (data.source === "waste") {
        result = moveWasteToTableau(game, toIndex);
      } else if (data.source === "tableau" && data.tableauIndex !== undefined) {
        result = moveTableauToTableau(
          game,
          data.tableauIndex,
          toIndex,
          data.cardIndex ?? 0
        );
      } else if (data.source === "foundation" && data.foundationIndex !== undefined) {
        result = moveFoundationToTableau(game, data.foundationIndex, toIndex);
      }

      if (result) {
        pushHistory(result);
      }
    },
    [game, pushHistory]
  );

  const handleFoundationDrop = useCallback(
    (e: React.DragEvent, foundationIndex: number) => {
      e.preventDefault();
      const data: DragData = JSON.parse(
        e.dataTransfer.getData("application/json")
      );

      let result: GameState | null = null;

      if (data.source === "waste") {
        result = moveWasteToFoundation(game, foundationIndex);
      } else if (data.source === "tableau" && data.tableauIndex !== undefined) {
        result = moveTableauToFoundation(game, data.tableauIndex, foundationIndex);
      }

      if (result) {
        pushHistory(result);
      }
    },
    [game, pushHistory]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const newGame = useCallback(() => {
    setGame(initializeGame());
    setHistory([]);
  }, []);

  const suitSymbols = ["♥", "♦", "♣", "♠"];

  return (
    <div className="min-h-screen bg-felt p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">Solitaire</h1>
          <div className="flex items-center gap-4">
            <span className="text-white-80">Moves: {game.moves}</span>
            <button
              onClick={undo}
              disabled={history.length === 0}
              className="btn btn-secondary"
            >
              <Undo2 size={18} />
              Undo
            </button>
            <button
              onClick={newGame}
              className="btn btn-primary"
            >
              <RotateCcw size={18} />
              New Game
            </button>
          </div>
        </div>

        {/* Win overlay */}
        {game.won && (
          <div className="win-overlay">
            <div className="win-modal">
              <h2>You Won!</h2>
              <p>Completed in {game.moves} moves</p>
              <button onClick={newGame}>
                Play Again
              </button>
            </div>
          </div>
        )}

        {/* Top row: Stock, Waste, and Foundations */}
        <div className="flex justify-between mb-8">
          {/* Stock and Waste */}
          <div className="flex gap-4">
            {/* Stock */}
            {game.stock.length > 0 ? (
              <Card
                card={game.stock[game.stock.length - 1]}
                onClick={handleStockClick}
              />
            ) : (
              <EmptySlot onClick={handleStockClick} label="↻" />
            )}

            {/* Waste */}
            {game.waste.length > 0 ? (
              <Card
                card={game.waste[game.waste.length - 1]}
                onDoubleClick={handleWasteDoubleClick}
                draggable
                onDragStart={(e) =>
                  handleDragStart(e, { source: "waste" })
                }
              />
            ) : (
              <EmptySlot />
            )}
          </div>

          {/* Foundations */}
          <div className="flex gap-2">
            {game.foundations.map((foundation, i) => (
              <div
                key={i}
                onDragOver={handleDragOver}
                onDrop={(e) => handleFoundationDrop(e, i)}
              >
                {foundation.length > 0 ? (
                  <Card
                    card={foundation[foundation.length - 1]}
                    draggable
                    onDragStart={(e) =>
                      handleDragStart(e, {
                        source: "foundation",
                        foundationIndex: i,
                      })
                    }
                  />
                ) : (
                  <EmptySlot label={suitSymbols[i]} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Tableau */}
        <div className="flex gap-2 justify-center">
          {game.tableau.map((pile, pileIndex) => (
            <div
              key={pileIndex}
              className="tableau-pile"
              onDragOver={handleDragOver}
              onDrop={(e) => handleTableauDrop(e, pileIndex)}
            >
              {pile.length === 0 ? (
                <EmptySlot />
              ) : (
                pile.map((card, cardIndex) => (
                  <div
                    key={card.id}
                    className="absolute"
                    style={{ top: `${cardIndex * 28}px` }}
                  >
                    <Card
                      card={card}
                      draggable={card.faceUp}
                      onDragStart={(e) =>
                        handleDragStart(e, {
                          source: "tableau",
                          tableauIndex: pileIndex,
                          cardIndex,
                        })
                      }
                      onDoubleClick={
                        cardIndex === pile.length - 1
                          ? () => handleTableauDoubleClick(pileIndex)
                          : undefined
                      }
                    />
                  </div>
                ))
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
