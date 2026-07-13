import type {
  LessonRating,
  LessonRatingKey,
  ScheduleLesson,
  School,
  Student,
  StudentLessonHistory,
  StudentTechnicalProfile,
  VocaliseItem,
} from "@/types/app";

export const schools: School[] = [
  { id: "som-vivo", name: "Escola Som Vivo", active: true },
  { id: "canto-livre", name: "Canto Livre Studio", active: true },
];

export const students: Student[] = [
  {
    id: "ana",
    name: "Ana Clara",
    phone: "(11) 98888-1020",
    level: "intermediario",
    origin: "particular",
    nextGoal: "Sustentar frases longas sem tensão cervical.",
    lastLesson: "2026-07-10",
    isActive: true,
  },
  {
    id: "bia",
    name: "Beatriz Lima",
    phone: "(11) 97777-4588",
    level: "iniciante",
    origin: "escola",
    schoolId: "som-vivo",
    schoolName: "Escola Som Vivo",
    nextGoal: "Apoio respiratório e afinação em terças.",
    lastLesson: "2026-07-09",
    isActive: true,
  },
  {
    id: "marcos",
    name: "Marcos Nunes",
    phone: "(11) 96666-2121",
    level: "avancado",
    origin: "particular",
    nextGoal: "Interpretação e dinâmica em repertório popular.",
    lastLesson: "2026-07-08",
    isActive: true,
  },
  {
    id: "julia",
    name: "Julia Prado",
    phone: "(11) 95555-7788",
    level: "intermediario",
    origin: "escola",
    schoolId: "canto-livre",
    schoolName: "Canto Livre Studio",
    nextGoal: "Transição de registros com vogais abertas.",
    lastLesson: "2026-07-05",
    isActive: true,
  },
];

export const lessonsToday: ScheduleLesson[] = [
  {
    id: "demo",
    studentId: "ana",
    studentName: "Ana Clara",
    studentOrigin: "particular",
    startsAt: "2026-07-12T14:00:00-03:00",
    endsAt: "2026-07-12T14:50:00-03:00",
    room: "Online",
    status: "em_andamento",
    focus: "Afinação, respiração e repertório.",
  },
  {
    id: "lesson-2",
    studentId: "bia",
    studentName: "Beatriz Lima",
    studentOrigin: "escola",
    schoolName: "Escola Som Vivo",
    startsAt: "2026-07-12T15:00:00-03:00",
    endsAt: "2026-07-12T15:50:00-03:00",
    room: "Estúdio",
    status: "agendada",
    focus: "Aquecimento leve e percepção rítmica.",
  },
  {
    id: "lesson-3",
    studentId: "marcos",
    studentName: "Marcos Nunes",
    studentOrigin: "particular",
    startsAt: "2026-07-12T17:00:00-03:00",
    endsAt: "2026-07-12T17:50:00-03:00",
    room: "Online",
    status: "agendada",
    focus: "Repertório e presença cênica.",
  },
];

export const initialRatings: LessonRating[] = [
  { key: "afinacao", label: "Afinacao", value: 4 },
  { key: "ritmo", label: "Ritmo", value: 3 },
  { key: "respiracao", label: "Respiracao", value: 4 },
  { key: "postura", label: "Postura", value: 5 },
  { key: "interpretacao", label: "Interpretacao", value: 3 },
];

export const initialVocalises: VocaliseItem[] = [
  { id: "sirene", name: "Sirene suave", done: true },
  { id: "lip-trill", name: "Lip trill", done: true },
  { id: "ma-me-mi", name: "Ma Me Mi Mo Mu", done: false },
  { id: "arpejos", name: "Arpejos", done: false },
  { id: "ressonancia", name: "Ressonancia nasal", done: false },
];

export const technicalProfiles: StudentTechnicalProfile[] = [
  {
    studentId: "ana",
    gender: "feminino",
    voiceType: "mezzo_soprano",
    lowestComfortableNote: "A3",
    highestComfortableNote: "E5",
    musicalStyles: ["Pop", "MPB", "Gospel"],
    mainGoal: "performance_profissional",
    technicalChallenges: [
      "apoio_respiracao",
      "tensao_corporal",
      "transicao_registro",
    ],
    customTechnicalChallenges: ["Vibrato instavel"],
    vocalHealth: {
      reflux: false,
      allergies: true,
      pathology: false,
      extraItems: ["Rouquidao em clima seco"],
      notes: "Alergias sazonais; fica rouca em semanas muito secas.",
    },
    createdAt: "2026-06-26",
    updatedAt: "2026-07-10",
  },
];

export function getTechnicalProfile(studentId: string) {
  return technicalProfiles.find((profile) => profile.studentId === studentId);
}

export const studentHistory: StudentLessonHistory[] = [
  {
    id: "hist-ana-1",
    studentId: "ana",
    date: "2026-07-10",
    focus: "Respiracao, apoio e repertorio.",
    ratings: {
      afinacao: 4,
      ritmo: 4,
      respiracao: 5,
      postura: 4,
      interpretacao: 3,
    },
    customParameters: [
      { id: "tensao-cervical", label: "Tensao cervical", value: 2 },
      { id: "sustentacao", label: "Sustentacao", value: 4 },
    ],
    vocalisesDone: 4,
    totalVocalises: 5,
    notes: "Melhor sustentacao nas frases longas. Ainda perde apoio no final.",
    audioUrl: "#",
  },
  {
    id: "hist-ana-2",
    studentId: "ana",
    date: "2026-07-03",
    focus: "Afinacao em saltos e relaxamento cervical.",
    ratings: {
      afinacao: 3,
      ritmo: 4,
      respiracao: 4,
      postura: 3,
      interpretacao: 3,
    },
    customParameters: [
      { id: "tensao-cervical", label: "Tensao cervical", value: 3 },
      { id: "sustentacao", label: "Sustentacao", value: 3 },
    ],
    vocalisesDone: 3,
    totalVocalises: 5,
    notes: "Boa resposta nos vocalises. Precisa evitar elevar ombros.",
  },
  {
    id: "hist-ana-3",
    studentId: "ana",
    date: "2026-06-26",
    focus: "Aquecimento, vogais abertas e percepcao.",
    ratings: {
      afinacao: 3,
      ritmo: 3,
      respiracao: 3,
      postura: 3,
      interpretacao: 2,
    },
    customParameters: [
      { id: "tensao-cervical", label: "Tensao cervical", value: 4 },
    ],
    vocalisesDone: 3,
    totalVocalises: 4,
    notes: "Inicio consistente. Repertorio ainda com pouca intencao.",
  },
  {
    id: "hist-bia-1",
    studentId: "bia",
    date: "2026-07-09",
    focus: "Apoio respiratorio e terças.",
    ratings: {
      afinacao: 3,
      ritmo: 2,
      respiracao: 3,
      postura: 4,
      interpretacao: 2,
    },
    customParameters: [
      { id: "percepcao-ritmica", label: "Percepcao ritmica", value: 2 },
    ],
    vocalisesDone: 3,
    totalVocalises: 5,
    notes: "Evoluiu na consciencia corporal. Ritmo ainda precisa de apoio visual.",
  },
  {
    id: "hist-marcos-1",
    studentId: "marcos",
    date: "2026-07-08",
    focus: "Repertorio popular e dinamica.",
    ratings: {
      afinacao: 5,
      ritmo: 4,
      respiracao: 4,
      postura: 4,
      interpretacao: 5,
    },
    customParameters: [
      { id: "dinamica", label: "Dinamica", value: 5 },
      { id: "presenca", label: "Presenca cenica", value: 4 },
    ],
    vocalisesDone: 5,
    totalVocalises: 5,
    notes: "Excelente interpretacao. Trabalhar microdinamicas no refrao.",
  },
  {
    id: "hist-julia-1",
    studentId: "julia",
    date: "2026-07-05",
    focus: "Transicao de registros.",
    ratings: {
      afinacao: 4,
      ritmo: 3,
      respiracao: 4,
      postura: 4,
      interpretacao: 3,
    },
    customParameters: [
      { id: "passaggio", label: "Passaggio", value: 4 },
    ],
    vocalisesDone: 4,
    totalVocalises: 5,
    notes: "Passaggio mais limpo quando reduz volume.",
  },
];

export const ratingLabels: Record<LessonRatingKey, string> = {
  afinacao: "Afinacao",
  ritmo: "Ritmo",
  respiracao: "Respiracao",
  postura: "Postura",
  interpretacao: "Interpretacao",
};

export function getStudentHistory(studentId: string) {
  return studentHistory.filter((item) => item.studentId === studentId);
}

export function averageRating(
  history: StudentLessonHistory[],
  key: LessonRatingKey,
) {
  if (history.length === 0) {
    return 0;
  }

  const total = history.reduce((sum, item) => sum + item.ratings[key], 0);
  return Number((total / history.length).toFixed(1));
}

export function overallAverage(history: StudentLessonHistory[]) {
  const keys = Object.keys(ratingLabels) as LessonRatingKey[];
  if (history.length === 0) {
    return 0;
  }

  const total = history.reduce(
    (historySum, item) =>
      historySum + keys.reduce((sum, key) => sum + item.ratings[key], 0),
    0,
  );

  return Number((total / (history.length * keys.length)).toFixed(1));
}

export function getCustomParameterAverages(history: StudentLessonHistory[]) {
  const grouped = new Map<string, { label: string; total: number; count: number }>();

  history.forEach((lesson) => {
    lesson.customParameters.forEach((parameter) => {
      const normalizedName = parameter.label.trim().toLowerCase();
      const current = grouped.get(normalizedName) ?? {
        label: parameter.label,
        total: 0,
        count: 0,
      };

      grouped.set(normalizedName, {
        label: parameter.label,
        total: current.total + parameter.value,
        count: current.count + 1,
      });
    });
  });

  return Array.from(grouped.entries()).map(([id, item]) => ({
    id,
    label: item.label,
    value: Number((item.total / item.count).toFixed(1)),
    count: item.count,
  }));
}

const BRAZIL_TIME_ZONE = "America/Sao_Paulo";

export function formatDate(value: string) {
  const date = value.includes("T")
    ? new Date(value)
    : new Date(`${value}T12:00:00-03:00`);

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    timeZone: BRAZIL_TIME_ZONE,
  })
    .format(date)
    .replace(".", "");
}

export function formatLessonTime(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: BRAZIL_TIME_ZONE,
  }).format(new Date(value));
}
