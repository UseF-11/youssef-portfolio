/**
 * ─── ARABIC TEXT ────────────────────────────────────────────────────────────
 * Only the words: links, images, dates and technologies come from the English
 * files, so there is one place to change them. Each entry is matched by its
 * `slug` or `id`; anything missing here shows in English.
 * Technology and certificate names stay in English on purpose.
 * ────────────────────────────────────────────────────────────────────────────
 */
import type { AssistantContent, Certification, ExperienceEntry, Profile, Project, SkillCategory } from "@/lib/types/content";

export const profileAr: Omit<Partial<Profile>, "about"> & { about: Partial<Profile["about"]> } = {
  name: "يوسف",
  avatarName: "ميني يوسف",
  title: "مهندس ذكاء اصطناعي",
  headline: "أبني تطبيقات LLM وأنظمة RAG ووكلاء ذكاء اصطناعي.",
  intro: "مهندس ذكاء اصطناعي مبتدئ، أعمل بـ Python و LangChain/LangGraph وتقنيات استرجاع المعلومات (RAG).",
  location: "القاهرة، مصر",
  about: {
    summary: [
      "أنا يوسف، مهندس ذكاء اصطناعي مبتدئ. أركز على بناء تطبيقات تعتمد على نماذج اللغة الكبيرة (LLMs) ووكلاء ذكاء اصطناعي باستخدام Python و LangChain/LangGraph و RAG.",
      "بنيت Smilebot، وكيل ذكي لعيادة أسنان يحجز المواعيد ويجيب عن أسئلة سياسة العيادة بالعامية المصرية أو الإنجليزية عن طريق نظام RAG مع إعادة ترتيب النتائج. وأتممت برنامج AI Engineer for Developers في AMIT بتقدير 98%.",
    ],
    education: [{ degree: "برنامج AI Engineer for Developers بتقدير 98%", school: "AMIT", period: "2026" }],
    experienceSummary: "مهندس ذكاء اصطناعي مبتدئ، أبني تطبيقات LLM وأنظمة RAG ووكلاء ذكاء اصطناعي.",
    interests: ["تطبيقات LLM", "RAG", "وكلاء الذكاء الاصطناعي", "هندسة الأوامر (Prompt engineering)", "أتمتة العمل بالذكاء الاصطناعي"],
    languages: ["العربية (اللغة الأم)", "الإنجليزية (فوق المتوسط، B2)"],
  },
  focusAreas: [
    {
      title: "تطبيقات LLM",
      description: "هندسة الأوامر وتطبيقات مبنية على نماذج اللغة، من استدعاء النموذج حتى واجهة المحادثة.",
    },
    {
      title: "أنظمة RAG",
      description: "تضمين النصوص، والبحث المتجهي، وإعادة صياغة السؤال وترتيب النتائج، لتأتي الإجابات من مصادر حقيقية.",
    },
    {
      title: "وكلاء ذكيون",
      description: "مسارات عمل بـ LangGraph تستدعي الأدوات، وتفحص الأمان، وتطلب تأكيد الإنسان قبل التنفيذ.",
    },
  ],
};

export const socialLabelsAr: Record<string, string> = { email: "الإيميل", linkedin: "LinkedIn", github: "GitHub" };

export const navAr: Record<string, string> = {
  about: "عني",
  work: "أعمالي",
  skills: "المهارات",
  experience: "الخبرات",
  certifications: "الشهادات",
  contact: "التواصل",
};

export const projectsAr: Record<string, Partial<Project>> = {
  "smilebot-dental-agent": {
    tagline: "وكيل ذكي لعيادة أسنان يحجز المواعيد ويجيب عن أسئلة سياسة العيادة بالعامية المصرية أو الإنجليزية.",
    description:
      "موظف استقبال افتراضي لعيادة أسنان في مصر. يتحدث المرضى معه بالعامية المصرية أو الإنجليزية، فيجيب من سياسة العيادة ويحجز المواعيد ويغيّرها ويلغيها.",
    problem: "يسأل المرضى العيادة الأسئلة نفسها عن سياستها، ويحتاجون إلى حجز المواعيد أو تغييرها أو إلغائها، بالعامية المصرية كما بالإنجليزية.",
    solution: "وكيل مبني بـ LangGraph يستدعي الأدوات، ويجيب من سياسة العيادة عن طريق نظام RAG مع إعادة ترتيب النتائج، ويطلب تأكيد المريض قبل أي تغيير في الحجز.",
    architecture: {
      summary:
        "صفحة محادثة بـ Next.js تتصل بـ API مكتوب بـ Python يشغّل مسار عمل LangGraph: فحص أمان، ثم نموذج على Groq يستدعي الأدوات، ثم بحث في سياسة العيادة على Supabase pgvector. ولكل جلسة ذاكرة محادثة خاصة بها.",
      stages: [
        { label: "فحص الأمان", detail: "كل رسالة تُفحص أولًا" },
        { label: "النموذج والأدوات", detail: "استدعاء أدوات على Groq مع إعادة المحاولة" },
        { label: "البحث في السياسة", detail: "إعادة صياغة السؤال، وبحث MiniLM في pgvector، ثم اختيار أفضل 3 من 8" },
        { label: "التأكيد", detail: "موافقة الإنسان قبل أي حجز" },
      ],
    },
    contributions: [
      "بنيت موظف استقبال افتراضيًا يجيب عن أسئلة المرضى بالعامية المصرية أو الإنجليزية، ويحجز المواعيد ويغيّرها ويلغيها.",
      "صممت مسار عمل بـ LangGraph فيه فحص أمان، واستدعاء أدوات على Groq (gpt-oss-120b)، وإعادة محاولة، وتأكيد من الإنسان قبل أي حجز.",
      "نفّذت نظام RAG بـ LangChain على سياسة العيادة: تضمينات MiniLM في Supabase pgvector، وإعادة صياغة السؤال، وإعادة ترتيب أفضل 8 نتائج بـ cross-encoder للوصول إلى 3.",
      "طوّرت واجهة محادثة بـ Next.js متصلة بـ API مكتوب بـ Python، مع ذاكرة لكل جلسة.",
    ],
    role: "تصميم وتنفيذ",
  },
  "portfolio-mini-youssef": {
    title: "البورتفوليو وميني يوسف",
    tagline: "الموقع الذي تتصفحه الآن، ومعه وكيل ذكي يمشي على الصفحة ويجيب عن الأسئلة عني بالعربية أو الإنجليزية.",
    description:
      "موقع شخصي بلغتين، يعيش فيه وكيل ذكاء اصطناعي. تسأل ميني يوسف عن مشاريعي أو مهاراتي أو شهاداتي، فيجيب من قاعدة المعرفة الخاصة بي ويضع روابط للأقسام التي اعتمد عليها.",
    problem: "السيرة الذاتية تجيب فقط عن الأسئلة التي توقّعتها. ومن يزور الموقع يريد إجابة سريعة عن سؤاله هو، بلغته هو.",
    solution: "وكيل RAG بـ Python يجيب من بياناتي الحقيقية فقط، تحيط به قواعد حماية قبل النموذج وبعده، وتوجد نماذج احتياطية ليظل يرد عندما تنتهي حصة أحدها المجانية.",
    architecture: {
      summary:
        "يرسل الموقع المحادثة إلى مسار على الخادم، ومنه إلى API بـ FastAPI على Vercel برمز سري. يبحث الوكيل عن الأجزاء الأقرب للسؤال في Neon pgvector، ثم يكتب نموذج Gemini الإجابة، وتستلم نماذج Groq المهمة إذا لم يتوفر.",
      stages: [
        { label: "فحص السؤال", detail: "رسائل تغيير القواعد لا تصل إلى النموذج" },
        { label: "البحث", detail: "تضمينات Gemini في Neon pgvector، من العربية إلى الإنجليزية مباشرة" },
        { label: "الإجابة", detail: "Gemini أولًا، ثم Groq كاحتياطي" },
        { label: "فحص الرد", detail: "حذف أي إيميل أو رابط أو رقم غير معروف" },
      ],
    },
    contributions: [
      "بنيت نظام RAG: قاعدة معرفة مقسّمة إلى أجزاء، وتضمينات Gemini مخزّنة في Neon pgvector، وإعادة صياغة لأسئلة المتابعة.",
      "أضفت قواعد حماية للمدخلات والمخرجات، حتى لا يخترع الوكيل بيانات تواصل ولا يكشف تعليماته.",
      "ربطت سلسلة من نماذج Gemini و Groq بمهلة زمنية لكل نموذج، فيرد الوكيل حتى عندما يتوقف أحدها.",
      "طوّرت الموقع بـ Next.js و TypeScript بالإنجليزية والعربية، بصفحات ثابتة وشخصية متحركة ترشد الزائر.",
    ],
    role: "تصميم وتنفيذ",
  },
  "gym-coach-ai-agent": {
    tagline: "وكيل محادثة يجيب عن الأسئلة المتعلقة بالجيم والتمرين.",
    description: "وكيل محادثة بالذكاء الاصطناعي يجيب عن أسئلة المستخدمين المتعلقة بالجيم والتمرين.",
    technologies: ["وكيل ذكاء اصطناعي"],
    contributions: ["بنيت وكيل محادثة بالذكاء الاصطناعي يجيب عن أسئلة المستخدمين المتعلقة بالجيم والتمرين."],
  },
};

export const skillsAr: Record<string, Partial<SkillCategory>> = {
  llm: { name: "الذكاء الاصطناعي و LLMs", description: "البناء على نماذج اللغة الكبيرة، من كتابة الأوامر حتى تشغيلها بثبات." },
  rag: { name: "استرجاع المعلومات (RAG)", description: "إجابات مبنية على مستندات حقيقية، لا على التخمين." },
  agents: { name: "وكلاء الذكاء الاصطناعي", description: "وكلاء يستخدمون الأدوات، ويراجعون أنفسهم، ويسألون قبل التنفيذ." },
  python: { description: "اللغة التي تقف وراء الوكلاء والـ APIs التي يعملون عليها." },
  vector: { name: "قواعد البيانات المتجهية", description: "تخزين التضمينات والبحث فيها لاسترجاع المعلومات." },
  web: { name: "الويب والأتمتة", description: "واجهات محادثة ومسارات عمل يستطيع الناس استخدامها فعلًا." },
};

export const experienceAr: Record<string, Partial<ExperienceEntry>> = {
  portfolio: {
    role: "بناء هذا البورتفوليو وميني يوسف",
    organization: "مشروع شخصي",
    summary: "موقع بالإنجليزية والعربية، ومعه وكيل ذكاء اصطناعي يجيب عن أسئلة الزوار من قاعدة المعرفة الخاصة بي.",
    highlights: [
      "نظام RAG بتضمينات Gemini مخزّنة في Neon pgvector",
      "قواعد حماية حول النموذج، و Groq احتياطي لنماذج Gemini",
    ],
  },
  "openai-academy-pathway": {
    role: "مسار Apply AI at Work",
    summary: "أتممت دورات المسار الثلاث (AI Foundations و Applied AI Foundations و Agents and Workflows)، واجتزت كل اختبار بنسبة 80% أو أكثر.",
  },
  smilebot: {
    role: "بناء Smilebot، وكيل ذكي لعيادة أسنان",
    organization: "مشروع شخصي",
    summary: "موظف استقبال افتراضي بلغتين يحجز المواعيد ويجيب عن أسئلة سياسة العيادة عن طريق نظام RAG مع إعادة ترتيب النتائج.",
    highlights: [
      "مسار عمل بـ LangGraph فيه فحص أمان واستدعاء أدوات وخطوة تأكيد من الإنسان",
      "نظام RAG على سياسة العيادة بـ Supabase pgvector وإعادة ترتيب بـ cross-encoder",
    ],
  },
  "amit-ai-engineer": {
    role: "برنامج AI Engineer for Developers",
    summary: "أتممته بتقدير 98%، ويشمل نماذج اللغة وهندسة الأوامر، و LangChain، وقواعد البيانات المتجهية، و LLMOps، والـ APIs، وبنية RAG.",
  },
  "ibm-ai-fundamentals": {
    role: "أساسيات الذكاء الاصطناعي",
    summary: "أتممت دورة Artificial Intelligence Fundamentals من IBM SkillsBuild.",
  },
  "python-essentials-1": { summary: "أتممت دورة Python Essentials 1." },
};

/** Certificate names and issuers stay exactly as printed on the certificate. */
export const certificateCategoriesAr: Record<Certification["category"], string> = {
  "AI Engineering": "هندسة الذكاء الاصطناعي",
  "AI Foundations": "أساسيات الذكاء الاصطناعي",
  "Programming & Systems": "البرمجة والأنظمة",
};

export const assistantAr: Pick<AssistantContent, "welcome" | "suggestions" | "reactions"> & { cues: Record<string, string> } = {
  welcome:
    "أهلًا، أنا ميني يوسف! مبسوط إنك هنا. اسألني عن مشاريع يوسف ومهاراته وشهاداته وإزاي توصله، أو تعالى ندردش شوية.",
  suggestions: ["يوسف عمل مشاريع ايه؟", "ايه مهاراته في الذكاء الاصطناعي؟", "وريني شهاداته", "بيستخدم أنهي تقنيات؟", "ازاي أكلم يوسف؟"],
  cues: {
    hero: "أهلًا، أنا ميني يوسف! نوّرت الموقع.",
    focus: "دي أكتر حاجات بحب أبنيها.",
    about: "اتشرفت بيك! دي نبذة عني.",
    skills: "دي الأدوات اللي بحب أشتغل بيها.",
    work: "تعالى شوف مشاريع الـ AI بتاعتي!",
    experience: "دي رحلتي لحد دلوقتي.",
    certifications: "فخور بدول. دوس على أي واحدة وشوفها عن قرب.",
    contact: "يسعدني أسمع منك! أو اسألني أنا.",
    "project-detail": "تعالى أوريك المشروع ده شغال إزاي.",
  },
  reactions: {
    greet: ["أهلًا بيك!", "إزيك يا صاحبي؟", "أهلًا! نوّرت."],
    hover: ["دوس عليا لو عايز تدردش.", "محتاج مساعدة؟ أنا موجود.", "اسألني أي حاجة، مش بعض!"],
    tickle: ["ههه، بتزغزغني!", "هههه، دمك خفيف.", "ههه، كفاية بقى!"],
  },
};
