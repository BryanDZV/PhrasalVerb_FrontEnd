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
  //sino ha terminado los intentos

  const handleCardClick = async (card: Card) => {
    const isCardSelected = selectedCardsIds.includes(card.id);
    // console.log("Carta seleccionada:", card.id);

    if (selectedCardsIds.length < 2 && !isCardSelected) {
      const newIds = [...selectedCardsIds, card.id];
      setSelectedCardsIds(newIds);

      if (newIds.length === 2) {
        try {
          const result = await submitMove(gameId, newIds[0], newIds[1]);
          console.log("Respuesta del movimiento:", result);
          console.log("¿Pareja correcta?", result.match);
        } catch (error: unknown) {
          console.error("Error enviando movimiento:", error);
        }
      }
    } else {
      // console.log(
      //   "No se puede seleccionar más cartas o la carta ya está seleccionada.",
      // );
    }
  };

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">Gameboard</h1>
      {/*tablero */}
      <div className="mx-auto grid max-w-2xl grid-cols-2 gap-4">
        {/*carta */}
        {cards.map((card) => (
          <button
            type="button"
            aria-pressed={selectedCardsIds.includes(card.id)}
            className="flex aspect-square items-center justify-center rounded-xl border-2 bg-white text-slate-800 shadow-sm hover:border-blue-500"
            key={card.id}
            onClick={() => handleCardClick(card)}
          >
            {selectedCardsIds.includes(card.id) ? card.text : "❓"}
          </button>
        ))}
      </div>
    </div>
  );
}
