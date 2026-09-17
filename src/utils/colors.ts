export enum CardColor {
  Blue,
  Red,
  Green,
  Yellow,
  Purple,
  Pink,
}

export const CardColorOptions = Object.values(CardColor)
  .filter((entry) => !Number.isFinite(entry))
  .map((entry) => CardColor[entry]);

export function colorClass(color: CardColor): { bg: string; title: string; text: string } {
  switch (color) {
    case CardColor.Blue:
      return { bg: 'bg-blue-700', title: 'text-blue-700', text: 'text-blue-500' };
    case CardColor.Red:
      return { bg: 'bg-red-700', title: 'text-red-700', text: 'text-red-500' };
    case CardColor.Green:
      return { bg: 'bg-green-700', title: 'text-green-700', text: 'text-green-500' };
    case CardColor.Yellow:
      return { bg: 'bg-amber-600', title: 'text-amber-600', text: 'text-amber-500' };
    case CardColor.Purple:
      return { bg: 'bg-purple-800', title: 'text-purple-800', text: 'text-purple-600' };
    case CardColor.Pink:
      return { bg: 'bg-pink-600', title: 'text-pink-600', text: 'text-pink-500' };
  }
}
