import { Card } from "@/types/Game";
import { useState } from "react";
import { submitMove } from "@/lib/api";

type Props = {
  cards: Card[];
  gameId: string;
};
//tambine vale asi directament en la fucnion { cards }: { cards: Card[] } es destrucuturado sin el type Props.
export function GameBoard({ cards, gameId }: Props) {
  const [selectedCardsIds, setSelectedCardsIds] = useState<string[]>([]);
  //modificar el estado si la carta no esta seleccionada
  //sino ha terminado los intentos//estado para guardar las cartas acertadas
  //estado para guardar las cartas acertadas
  const [matchedCardsIds, setMatchedCardsIds] = useState<string[]>([]);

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

  //funcion para manejar el click en la carta
  const handleCardClick = async (card: Card) => {
    // console.log("Carta seleccionada:", card.id);

    // Solo acepta otra carta si hay menos de dos seleccionadas y esta no está visible.
    // isVisible también impide volver a elegir una carta que ya fue acertada.
    if (selectedCardsIds.length < 2 && !isVisible(card.id)) {
      //estado para guardar las cartas seleccionadas
      const newIds = [...selectedCardsIds, card.id];
      setSelectedCardsIds(newIds);

      if (newIds.length === 2) {
        try {
          const result = await submitMove(gameId, newIds[0], newIds[1]);
          console.log("Respuesta del movimiento:", result);
          console.log("¿Pareja correcta?", result.match);
          if (result.match) {
            //si es pareja ,guardo en la acertadas y limpo estado para siguientes intentos
            setMatchedCardsIds((currentIds) => [...currentIds, ...newIds]);
          } //si no es pareja correcta,limpiar el estado de cartas seleccionadas despues de 1 segundo y tambien si es pareja
          clearSelectionAfterDelay();
        } catch (error: unknown) {
          console.error("Error enviando movimiento:", error);
          setSelectedCardsIds([]);
        }
      }
    } else {
      console.log(
        "No se puede seleccionar más cartas o la carta ya está seleccionada.",
      );
    }
  };

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">Gameboard</h1>
      <p>Seleccionadas: {selectedCardsIds.length}</p>
      {/*tablero */}
      <div className="mx-auto grid max-w-2xl grid-cols-2 gap-4">
        {/*carta */}
        {/* Las acertadas se deshabilitan; el handler protege las seleccionadas del turno. */}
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
