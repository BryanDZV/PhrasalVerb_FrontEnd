import type { Game, GameMode, MoveResult } from "@/types/Game";
import { apiUrl } from "@/lib/config";
//funcion para crear partida
export async function createGame(mode: GameMode, pairs: number): Promise<Game> {
  //urlSearchParams te da una url tipo
  //api/games?mode=TRANSLATION&pairs=1
  const params = new URLSearchParams({
    mode,
    pairs: String(pairs),
  });

  const res = await fetch(`${apiUrl}/api/games?${params.toString()}`, {
    method: "POST",
  });

  if (!res.ok) {
    throw new Error(`Error creando partida: ${res.status} ${res.statusText}`);
  }

  return res.json();
}
export async function submitMove(
  gameId: string,
  firstCardId: string,
  secondCardId: string,
): Promise<MoveResult> {
  const res = await fetch(`${apiUrl}/api/games/${gameId}/moves`, {
    method: "POST",
    body: JSON.stringify({
      firstCardId,
      secondCardId,
    }),
    headers: {
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    const details = await res.text();
    throw new Error(
      `Error enviando movimiento: ${res.status} ${res.statusText}${details ? ` - ${details}` : ""}`,
    );
  }
  //console.log("Movimiento enviado con éxito");
  return res.json();
}
