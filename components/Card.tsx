import React from "react";
import type { Card as CardType } from "../lib/game";
import { isRed } from "../lib/game";

interface CardProps {
  card: CardType;
  onClick?: () => void;
  onDoubleClick?: () => void;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  className?: string;
  style?: React.CSSProperties;
}

const suitSymbols: Record<string, string> = {
  hearts: "♥",
  diamonds: "♦",
  clubs: "♣",
  spades: "♠",
};

export function Card({
  card,
  onClick,
  onDoubleClick,
  draggable,
  onDragStart,
  className = "",
  style,
}: CardProps) {
  if (!card.faceUp) {
    return (
      <div
        className={`card-back ${className}`}
        style={style}
        onClick={onClick}
      >
        <div className="card-back-inner">
          <span>♠</span>
        </div>
      </div>
    );
  }

  const red = isRed(card.suit);
  const symbol = suitSymbols[card.suit];
  const colorClass = red ? "card-red" : "card-black";

  return (
    <div
      className={`card ${className}`}
      style={style}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      draggable={draggable}
      onDragStart={onDragStart}
    >
      <div className={`card-corner ${colorClass}`}>
        <div>{card.rank}</div>
        <div>{symbol}</div>
      </div>
      <div className={`card-center ${colorClass}`}>
        {symbol}
      </div>
      <div className={`card-corner card-corner-bottom ${colorClass}`}>
        <div>{card.rank}</div>
        <div>{symbol}</div>
      </div>
    </div>
  );
}

export function EmptySlot({
  onClick,
  onDragOver,
  onDrop,
  label,
  className = "",
}: {
  onClick?: () => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDrop?: (e: React.DragEvent) => void;
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={`empty-slot ${className}`}
      onClick={onClick}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      {label && <span>{label}</span>}
    </div>
  );
}
