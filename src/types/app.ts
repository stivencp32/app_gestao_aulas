export type StudentLevel = "iniciante" | "intermediario" | "avancado";
export type StudentOrigin = "particular" | "escola";

export type School = {
  id: string;
  name: string;
  active: boolean;
};

export type Student = {
  id: string;
  name: string;
  phone: string;
  level: StudentLevel;
  origin: StudentOrigin;
  schoolId?: string;
  schoolName?: string;
  nextGoal: string;
  lastLesson: string;
  isActive: boolean;
};

export type VoiceType =
  | "soprano"
  | "mezzo_soprano"
  | "contralto"
  | "tenor"
  | "baritono"
  | "baixo";

export type StudentGender = "feminino" | "masculino";

export type MainGoal =
  | "hobby"
  | "igreja"
  | "performance_profissional"
  | "gravacao"
  | "tecnica_vocal"
  | "outro";

export type TechnicalChallenge =
  | "afinacao"
  | "percepcao_ritmica"
  | "apoio_respiracao"
  | "tensao_corporal"
  | "transicao_registro";

export type VocalHealthHistory = {
  reflux: boolean;
  allergies: boolean;
  pathology: boolean;
  extraItems: string[];
  notes: string;
};

export type StudentTechnicalProfile = {
  studentId: string;
  gender: StudentGender | "";
  voiceType: VoiceType | "";
  lowestComfortableNote: string;
  highestComfortableNote: string;
  musicalStyles: string[];
  mainGoal: MainGoal | "";
  technicalChallenges: TechnicalChallenge[];
  customTechnicalChallenges: string[];
  vocalHealth: VocalHealthHistory;
  createdAt: string;
  updatedAt: string;
};

export type LessonStatus =
  | "agendada"
  | "em_andamento"
  | "concluida"
  | "cancelada";

export type ScheduleLesson = {
  id: string;
  studentId: string;
  studentName: string;
  studentOrigin: StudentOrigin;
  schoolName?: string;
  startsAt: string;
  endsAt: string;
  room: string;
  status: LessonStatus;
  focus: string;
};

export type LessonRatingKey =
  | "afinacao"
  | "ritmo"
  | "respiracao"
  | "postura"
  | "interpretacao";

export type LessonRating = {
  key: LessonRatingKey;
  label: string;
  value: number;
};

export type CustomLessonParameter = {
  id: string;
  label: string;
  value: number;
};

export type VocaliseItem = {
  id: string;
  name: string;
  done: boolean;
};

export type StudentLessonHistory = {
  id: string;
  studentId: string;
  date: string;
  focus: string;
  ratings: Record<LessonRatingKey, number>;
  customParameters: CustomLessonParameter[];
  vocalisesDone: number;
  totalVocalises: number;
  notes: string;
  audioUrl?: string;
};
