import { TriviaAnswer } from "./TriviaAnswer";

export interface TriviaQuestion {
  id: string; // uuid
  question: string;
  explanation?: string | null;
  tip?: string | null;
  category?: string[];
  image_url?: string | null;
  answers?: TriviaAnswer[];
}