export interface TriviaAnswer {
  id: string; // uuid
  question_id: string; // uuid de la pregunta
  answer_label: string; // ej: "A", "B"...
  answer_text: string;
  is_correct: boolean;
}