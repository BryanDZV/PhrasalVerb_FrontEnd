import { Card } from "@/types/Game";
import { useState } from "react";
import { submitMove } from "@/lib/api";

type Props = {
  cards: Card[];
  gameId: string;
  onResetGame: () => void; // Propiedad  para reiniciar el juego
};
//tambine vale asi directament en la fucnion { cards }: { cards: Card[] } es destrucuturado sin el type Props.
export function GameBoard({ cards, gameId, onResetGame }: Props) {
  const [selectedCardsIds, setSelectedCardsIds] = useState<string[]>([]);
  const [matchedCardsIds, setMatchedCardsIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const isGameFinished =
    cards.length > 0 && matchedCardsIds.length === cards.length;

  // Comprueba si la carta está seleccionada en el turno actual.
  const isSelected = (cardId: string) => selectedCardsIds.includes(cardId);

  // Comprueba si la carta ya forma parte de una pareja acertada.
  const isMatched = (cardId: string) => matchedCardsIds.includes(cardId);

  // Una carta se muestra si está seleccionada ahora o si ya fue acertada.
  const isVisible = (cardId: string) => isSelected(cardId) || isMatched(cardId);

  // Oculta las cartas seleccionadas después de un segundo.
  const clearSelectionAfterDelay = () => {
    setTimeout(() => {
      setSelectedCardsIds([]);
    }, 1000);
  };

  const handleCardClick = async (card: Card) => {
    // Solo acepta otra carta si hay menos de dos seleccionadas y esta no está visible.
    // isVisible también impide volver a elegir una carta que ya fue acertada.
    if (selectedCardsIds.length < 2 && !isVisible(card.id)) {
      setError(null); // Limpiar el error al empezar una jugada válida.
      const newIds = [...selectedCardsIds, card.id];
      setSelectedCardsIds(newIds);

      if (newIds.length === 2) {
        try {
          const result = await submitMove(gameId, newIds[0], newIds[1]);
          if (result.match) {
            setMatchedCardsIds((currentIds) => [...currentIds, ...newIds]);
          }
          clearSelectionAfterDelay();
        } catch (error: unknown) {
          console.error("Error al validar la jugada:", error);
          setError("No se pudo validar la jugada. Crea una partida nueva.");
          setSelectedCardsIds([]);
        }
      }
    }
  };

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">Gameboard</h1>
      {/* Mostrar el error si existe */}
      {error && (
        <p role="alert" className="mt-4 font-medium text-red-700">
          {error}
        </p>
      )}
      {isGameFinished && (
        <div className="mt-4">
          <p role="status" className="mb-2 font-medium text-green-700">
            ¡Felicidades! Has acertado todas las parejas.
          </p>
          <button
            type="button"
            className="rounded-lg bg-blue-500 px-4 py-2 font-bold text-white hover:bg-blue-700"
            onClick={onResetGame}
          >
            Volver al inicio
          </button>
        </div>
      )}
      <div className="mx-auto grid max-w-2xl grid-cols-2 gap-4">
        {cards.map((card) => (
          <button
            type="button"
            aria-pressed={isVisible(card.id)}
            disabled={isMatched(card.id)}
            className="flex aspect-square items-center justify-center rounded-xl border-2 bg-white text-slate-800 shadow-sm hover:border-blue-500"
            key={card.id}
            onClick={() => handleCardClick(card)}
          >
            {isVisible(card.id) ? card.text : "?"}
          </button>
        ))}
      </div>
    </div>
  );
}
