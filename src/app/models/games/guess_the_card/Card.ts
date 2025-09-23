export interface Card {
    id: string;
    suit: 'hearts' | 'diamonds' | 'clubs' | 'spades';
    value: number;  // 1-13 (As = 1, J = 11, Q = 12, K = 13)
    name: string;
    imageUrl: string;
}