import type { Player, RoundScoreInput } from "../types/game";

export function calculateRoundScore({
  placementCorrect,
  artistCorrect,
  titleCorrect,
  doubleOrNothing
}: RoundScoreInput): number {
  let correctCount = 0;
  if (placementCorrect) correctCount++;
  if (artistCorrect) correctCount++;
  if (titleCorrect) correctCount++;

  if (doubleOrNothing) {
    if (correctCount === 3) {
      return 30; // Double points for guessing everything correctly
    } else {
      // Lose 5 points per incorrect guess
      return (3 - correctCount) * -5;
    }
  }

  // Artist and title only count when the song is in the right spot.
  if (!placementCorrect) return 0;
  return correctCount * 5;
}

export function getNextPlayerIndex(players: Player[], currentPlayerIndex: number): number {
  if (players.length === 0) return 0;
  return (currentPlayerIndex + 1) % players.length;
}

/**
 * Everyone but the current player, going round the table so that the next player bets last.
 * They already hold the phone when their own turn starts.
 */
export function getBettingOrder(players: Player[], currentPlayerIndex: number): Player[] {
  return players
    .slice(1)
    .map((_, offset) => players[(currentPlayerIndex - offset - 1 + players.length) % players.length]);
}

export function getWinner(players: Player[], targetScore: number): Player | null {
  return players.find((player) => player.score >= targetScore) ?? null;
}
