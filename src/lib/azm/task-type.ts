export const TASK_TYPES = ["programming", "mathematics", "memorization", "reading", "writing", "language", "science", "project", "general"] as const;
export type TaskType = (typeof TASK_TYPES)[number];

const TERMS: Record<Exclude<TaskType, "general">, string[]> = {
  programming: ["programming", "code", "coding", "flutter", "python", "javascript", "typescript", "برمجة", "كود", "فلاتر", "بايثون"],
  mathematics: ["math", "mathematics", "algebra", "calculus", "statistics", "رياضيات", "جبر", "تفاضل", "إحصاء", "احصاء"],
  memorization: ["memorize", "memorization", "quran", "قرآن", "القران", "حفظ", "تجويد"],
  reading: ["read", "reading", "study", "review", "قراءة", "دراسة", "مراجعة", "مذاكرة"],
  writing: ["write", "writing", "research", "report", "essay", "بحث", "كتابة", "تقرير"],
  language: ["language", "english", "arabic", "vocabulary", "grammar", "لغة", "إنجليزي", "انجليزي", "مفردات", "قواعد"],
  science: ["science", "physics", "chemistry", "biology", "engineering", "علوم", "فيزياء", "كيمياء", "أحياء", "هندسة"],
  project: ["project", "build", "develop", "launch", "مشروع", "تطوير", "بناء", "إطلاق"],
};

export function inferTaskType(...values: unknown[]): TaskType {
  const text = values.filter((v) => typeof v === "string").join(" ").toLowerCase();
  for (const [type, words] of Object.entries(TERMS) as Array<[Exclude<TaskType, "general">, string[]]>) {
    if (words.some((word) => text.includes(word))) return type;
  }
  return "general";
}

export function normalizeTaskType(raw: unknown, ...fallback: unknown[]): TaskType {
  return typeof raw === "string" && (TASK_TYPES as readonly string[]).includes(raw) ? raw as TaskType : inferTaskType(...fallback);
}

const MOTIVATION: Record<TaskType, Record<"ar" | "en", string[]>> = {
  programming: { ar: ["كل مشكلة تحلها اليوم تقرّبك من أن تصبح مهندسًا أقوى غدًا.", "لا تترك سطرًا لم تفهمه؛ فالإتقان يبدأ من التفاصيل."], en: ["Every problem you solve today makes you a stronger engineer tomorrow.", "Do not skip a line you do not understand; mastery starts in the details."] },
  mathematics: { ar: ["كل مسألة تفهمها توسّع قدرتك على التفكير.", "ابحث عن الفكرة التي توصلك إلى الإجابة، لا عن الإجابة وحدها."], en: ["Every problem you understand expands your ability to reason.", "Find the idea that leads to the answer, not just the answer."] },
  memorization: { ar: ["القليل المتقن خير من الكثير المنقطع.", "ثبّت ما تعلمته اليوم بالمراجعة الهادئة."], en: ["A small amount mastered consistently is better than much left unfinished.", "Strengthen what you learned today with calm review."] },
  reading: { ar: ["صفحة تفهمها بوعي خير من صفحات تمر عليها دون أثر."], en: ["One page understood carefully is worth more than pages skimmed without learning."] },
  writing: { ar: ["الفكرة الجيدة تحتاج تركيزًا يمنحها وقتها."], en: ["A good idea needs focused time to take shape."] },
  language: { ar: ["كل كلمة تتقنها تضيف أداة جديدة إلى قدرتك على التواصل."], en: ["Every word you master adds another tool to your ability to communicate."] },
  science: { ar: ["الفهم يبدأ بسؤال دقيق وتجربة منضبطة."], en: ["Understanding begins with a precise question and a disciplined experiment."] },
  project: { ar: ["لا تنتظر اكتمال الطريق؛ أنجز الخطوة التي أمامك."], en: ["Do not wait for the whole path to clear; complete the next step."] },
  general: { ar: ["أنجز الخطوة التالية فقط، ثم قيّم تقدمك بصدق."], en: ["Complete the next step, then assess your progress honestly."] },
};

export function taskMotivation(rawType: unknown, lang: "ar" | "en", ...context: unknown[]): string {
  const maybeSalt = context.length && typeof context[context.length - 1] === "number" ? Number(context.pop()) : 0;
  const type = normalizeTaskType(rawType, ...context);
  const pool = MOTIVATION[type][lang];
  return pool[Math.abs(maybeSalt) % pool.length] ?? MOTIVATION.general[lang][0]!;
}
