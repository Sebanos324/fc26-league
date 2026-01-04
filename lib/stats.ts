// lib/stats.ts
type Player = {
  id: number;
  name: string;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  wins: number;
  draws: number;
  losses: number;
};

type Match = {
  id: number;
  player1: number;
  player2: number;
  goals1: number;
  goals2: number;
  date: string;
};

export function getTable(matches: Match[], players: Player[]): Player[] {
  // Reset statystyk
  const table = players.map(p => ({
    ...p,
    points: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    wins: 0,
    draws: 0,
    losses: 0,
  }));

  matches.forEach(m => {
    const p1 = table.find(p => p.id === m.player1);
    const p2 = table.find(p => p.id === m.player2);
    if (!p1 || !p2) return;

    p1.goalsFor += m.goals1;
    p1.goalsAgainst += m.goals2;
    p2.goalsFor += m.goals2;
    p2.goalsAgainst += m.goals1;

    if (m.goals1 > m.goals2) {
      p1.wins += 1;
      p2.losses += 1;
      p1.points += 3;
    } else if (m.goals1 < m.goals2) {
      p2.wins += 1;
      p1.losses += 1;
      p2.points += 3;
    } else {
      p1.draws += 1;
      p2.draws += 1;
      p1.points += 1;
      p2.points += 1;
    }
  });

  // Sortowanie według punktów i bramek
  return table.sort((a, b) => b.points - a.points || (b.goalsFor - b.goalsAgainst) - (a.goalsFor - a.goalsAgainst));
}
