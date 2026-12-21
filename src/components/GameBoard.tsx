import { Card } from "@/types/Game";
import { useState } from "react";

type Props = {
  cards: Card[];
};
//tambine vale asi directament en la fucnion { cards }: { cards: Card[] } es destrucuturado sin el type Props.
export function GameBoard({ cards }: Props) {
  const [selectedCards, setSelectedCards] = useState<string[]>([]);
  //modificar el estado si la carta no esta seleccionada
  //sino ha terminado los intentos

  const handleCardClick = (card: Card) => {
    const isCardSelected = selectedCards.includes(card.id);
    if (selectedCards.length < 2 && !isCardSelected) {
      setSelectedCards([...selectedCards, card.id]);
      //si la no hay cartas en el array mostar icono en todas si esta dentro mostrar su texto

      // console.log("Carta seleccionada:", card.id);
    } else {
      // console.log(
      //   "No se puede seleccionar más cartas o la carta ya está seleccionada.",
      // );
      return selectedCards;
    }
    //tips para entender el estado y los handlers
    /*¿Qué cambia con el tiempo? Eso es el estado.
       ¿Qué puedo calcular a partir de ese estado? Eso no se guarda, se deriva.
      ¿Qué evento lo modifica? Eso es el handler. */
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
            aria-label="card"
            className="flex aspect-square items-center justify-center rounded-xl border-2 bg-white text-slate-800 shadow-sm hover:border-blue-500"
            key={card.id}
            onClick={() => handleCardClick(card)}
          >
            {selectedCards.includes(card.id) ? card.text : "❓"}
          </button>
        ))}
      </div>
    </div>
  );
}
