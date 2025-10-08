export interface GameBase {
  user_id: string;
  username: string;
  game_id: number;
  score: number;
  created_at: string;
  extra_data?: any;
}