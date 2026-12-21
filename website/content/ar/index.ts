/**
 * ─── ARABIC TEXT ────────────────────────────────────────────────────────────
 * Only the words: links, images, dates and technologies come from the English
 * files, so there is one place to change them. Each entry is matched by its
 * `slug` or `id`; anything missing here shows in English.
 *
 * Plain Egyptian Arabic, the way Youssef would say it. Names (Youssef, Mini
 * Youssef, projects, certificates), job titles and technical terms stay in
 * English on purpose.
 * ────────────────────────────────────────────────────────────────────────────
 */
import type { AssistantContent, Certification, ExperienceEntry, Profile, Project, SkillCategory } from "@/lib/types/content";

export const profileAr: Omit<Partial<Profile>, "about"> & { about: Partial<Profile["about"]> } = {
  headline: "بعمل AI Agents وتطبيقات LLM و RAG.",
  intro: "لسه Junior، وشغلي بـ Python و LangChain و LangGraph.",
  location: "القاهرة، مصر",
  about: {
    summary: [
      "أنا Youssef، Junior AI Engineer من القاهرة. أكتر حاجة بشتغل عليها هي الـ AI Agents وتطبيقات الـ LLM، بـ Python و LangChain و LangGraph و RAG.",
      "عملت Smilebot، وده Agent لعيادة أسنان بيحجز المواعيد وبيرد على أسئلة المرضى عن سياسة العيادة، بالمصري أو بالإنجليزي. وخلصت برنامج AI Engineer for Developers في AMIT بتقدير 98%.",
    ],
    education: [{ degree: "برنامج AI Engineer for Developers، بتقدير 98%", school: "AMIT", period: "2026" }],
    experienceSummary: "Junior AI Engineer، بعمل تطبيقات LLM و RAG و AI Agents.",
    interests: ["LLM applications", "RAG", "AI Agents", "Prompt engineering", "AI automation"],
    languages: ["العربي (لغتي الأم)", "الإنجليزي (B2)"],
  },
  focusAreas: [
    {
      title: "LLM Applications",
      description: "من الـ prompt ونداء الموديل لحد شاشة الشات اللي المستخدم بيكتب فيها.",
    },
    {
      title: "RAG Pipelines",
      description: "عشان الموديل يرد من ملفاتك إنت مش من دماغه: embeddings و vector search و query rewriting و reranking.",
    },
    {
      title: "AI Agents",
      description: "Agents بـ LangGraph بتستخدم أدوات، وبتعدي على safety check، وبتستأذن قبل ما تنفذ.",
    },
  ],
};

export const socialLabelsAr: Record<string, string> = { email: "الإيميل" };

export const navAr: Record<string, string> = {
  about: "عني",
  work: "المشاريع",
  skills: "المهارات",
  experience: "المشوار",
  certifications: "الشهادات",
  contact: "التواصل",
};

const ROLE = "التصميم والتنفيذ";

export const projectsAr: Record<string, Partial<Project>> = {
  "smilebot-dental-agent": {
    tagline: "Agent لعيادة أسنان، بيحجز المواعيد وبيرد على أسئلة المرضى بالمصري أو بالإنجليزي.",
    description:
      "ريسبشن للعيادة بس على الشات. المريض بيكتب بالمصري أو بالإنجليزي، و Smilebot بيرد عليه من سياسة العيادة، ويحجزله أو يغيّر الميعاد أو يلغيه.",
    problem: "المرضى بيسألوا نفس الأسئلة عن سياسة العيادة، وعايزين يحجزوا أو يغيّروا أو يلغوا مواعيدهم، بالمصري زي الإنجليزي.",
    solution: "Agent معمول بـ LangGraph. بيدوّر على الإجابة في سياسة العيادة بـ RAG و reranking، ومبيغيّرش أي حجز غير لما المريض يأكد.",
    architecture: {
      summary:
        "الشات معمول بـ Next.js وبيكلم API بـ Python. كل رسالة بتعدي على safety check، وبعدها موديل على Groq بيختار الأداة المناسبة، ولو السؤال عن العيادة بيدوّر في السياسة المتخزنة على Supabase pgvector. وكل شات ليه الذاكرة بتاعته.",
      stages: [
        { label: "Safety check", detail: "كل رسالة بتعدي عليه الأول" },
        { label: "الموديل والأدوات", detail: "Tool calling على Groq، ولو فشل بيحاول تاني" },
        { label: "البحث في السياسة", detail: "Query rewriting وبعدها MiniLM و pgvector، ومن 8 نتايج بياخد أحسن 3" },
        { label: "التأكيد", detail: "مفيش حجز غير بموافقة المريض" },
      ],
    },
    contributions: [
      "عملت الـ Agent اللي بيرد على المرضى بالمصري أو بالإنجليزي، وبيحجز المواعيد ويغيّرها ويلغيها.",
      "صممت الـ workflow بـ LangGraph: فيه safety check، و tool calling على Groq (gpt-oss-120b)، و retry، وتأكيد من المريض قبل أي حجز.",
      "عملت الـ RAG بـ LangChain على سياسة العيادة: MiniLM embeddings في Supabase pgvector، و query rewriting، و cross-encoder بيختار أحسن 3 من 8 نتايج.",
      "عملت شاشة الشات بـ Next.js ووصلتها بـ API بـ Python، وكل شات بيفتكر اللي اتقال فيه.",
    ],
    role: ROLE,
  },
  "portfolio-mini-youssef": {
    tagline: "الموقع اللي إنت فيه دلوقتي، ومعاه Agent بيتمشى في الصفحة وبيرد على أي سؤال عني بالعربي أو بالإنجليزي.",
    description:
      "بدل ما تدوّر في الموقع، اسأل Mini Youssef عن مشاريعي أو مهاراتي أو شهاداتي. هيرد عليك من معلومات أنا كاتبها، ويديك لينك للقسم اللي جاب منه الإجابة.",
    problem: "الـ CV بيرد على الأسئلة اللي توقعتها بس. واللي بيدخل الموقع عنده سؤال معيّن، وعايز إجابته بسرعة وباللغة اللي بيتكلمها.",
    solution: "Agent بـ RAG بيرد من بياناتي أنا بس. قبل الموديل وبعده فيه guardrails، ولو موديل خلصت حصته المجانية فيه غيره يكمّل.",
    architecture: {
      summary:
        "الموقع بيبعت الشات للسيرفر بتاعه، والسيرفر بيبعته لـ API بـ FastAPI على Vercel. الـ Agent بيجيب أقرب معلومات للسؤال من Neon pgvector، و Gemini بيكتب الرد، ولو Gemini مش متاح Groq بيكمّل مكانه.",
      stages: [
        { label: "فحص السؤال", detail: "اللي بيحاول يغيّر التعليمات مبيوصلش للموديل" },
        { label: "البحث", detail: "Gemini embeddings في Neon pgvector، وبيفهم العربي كمان" },
        { label: "الرد", detail: "Gemini الأول، و Groq احتياطي" },
        { label: "فحص الرد", detail: "أي إيميل أو لينك أو رقم مش من عندي بيتشال" },
      ],
    },
    contributions: [
      "عملت الـ RAG: قسمت المعلومات chunks، وخزنت الـ embeddings بتاعتها في Neon pgvector، وضفت query rewriting للأسئلة اللي بتكمّل على اللي قبلها.",
      "ضفت guardrails على السؤال وعلى الرد، عشان الـ Agent ميألفش بيانات تواصل وميطلّعش التعليمات بتاعته.",
      "وصلت موديلات Gemini و Groq ورا بعض وكل واحد ليه وقت محدد، فلو واحد وقع التاني بيرد.",
      "عملت الموقع بـ Next.js و TypeScript بالعربي والإنجليزي، ومعاه الشخصية اللي بتتحرك في الصفحة.",
    ],
    role: ROLE,
  },
  "gym-coach-ai-agent": {
    tagline: "Agent بتسأله عن الجيم والتمرين وبيرد عليك.",
    description: "Agent بتتكلم معاه عادي، وبيرد على أسئلتك عن الجيم والتمرين.",
    contributions: ["عملت الـ Agent اللي بيرد على أسئلة المستخدمين عن الجيم والتمرين."],
  },
};

export const skillsAr: Record<string, Partial<SkillCategory>> = {
  llm: { description: "من أول الـ prompt لحد ما الموديل يشتغل بثبات." },
  rag: { description: "عشان الردود تطلع من ملفات حقيقية مش من التخمين." },
  agents: { description: "Agents بتستخدم أدوات وبتراجع نفسها وبتسأل قبل ما تنفذ." },
  python: { description: "اللغة اللي بكتب بيها الـ Agents والـ APIs." },
  vector: { description: "المكان اللي بخزن فيه الـ embeddings وأدوّر فيه." },
  web: { description: "شاشات شات و workflows الناس تقدر تستخدمها فعلًا." },
};

export const experienceAr: Record<string, Partial<ExperienceEntry>> = {
  portfolio: {
    role: "عملت البورتفوليو ده و Mini Youssef",
    organization: "مشروع شخصي",
    summary: "موقع بالعربي والإنجليزي، ومعاه AI Agent بيرد على أسئلة الزوار عني.",
    highlights: ["RAG بـ Gemini embeddings متخزنة في Neon pgvector", "Guardrails حوالين الموديل، و Groq احتياطي لـ Gemini"],
  },
  "openai-academy-pathway": {
    summary:
      "خلصت التلات كورسات (AI Foundations و Applied AI Foundations و Agents and Workflows)، ونجحت في كل امتحان بـ 80% أو أكتر.",
  },
  smilebot: {
    role: "عملت Smilebot",
    organization: "مشروع شخصي",
    summary: "Agent لعيادة أسنان، بيحجز المواعيد وبيرد على أسئلة المرضى بالمصري أو بالإنجليزي.",
    highlights: ["Workflow بـ LangGraph فيه safety check و tool calling وتأكيد من المريض", "RAG على سياسة العيادة بـ Supabase pgvector و cross-encoder reranking"],
  },
  "amit-ai-engineer": {
    summary: "خلصته بتقدير 98%. درست فيه الـ LLMs والـ prompt engineering و LangChain والـ vector databases والـ LLMOps والـ APIs والـ RAG.",
  },
  "ibm-ai-fundamentals": { summary: "خلصت كورس Artificial Intelligence Fundamentals من IBM SkillsBuild." },
  "python-essentials-1": { summary: "خلصت كورس Python Essentials 1." },
};

export const assistantAr: Pick<AssistantContent, "welcome" | "suggestions" | "reactions"> & { cues: Record<string, string> } = {
  welcome: "أهلًا! أنا Mini Youssef. اسألني عن مشاريع Youssef أو شغله أو إزاي توصله، ولو جاي تدردش بس فأنا فاضي.",
  suggestions: ["Youssef عمل مشاريع إيه؟", "بيعرف إيه في الـ AI؟", "عنده شهادات إيه؟", "بيشتغل بإيه؟", "إزاي أكلم Youssef؟"],
  cues: {
    hero: "أهلًا، أنا Mini Youssef! نورت.",
    focus: "دي أكتر حاجات بحب أشتغل عليها.",
    about: "اتشرفت بيك! ده أنا باختصار.",
    skills: "دي عدة الشغل.",
    work: "تعالى أوريك عملت إيه.",
    experience: "المشوار لحد دلوقتي.",
    certifications: "تعبت في دول! دوس على أي واحدة.",
    contact: "مستني رسالتك. أو اسألني أنا.",
    "project-detail": "تعالى أوريك ده شغال إزاي.",
  },
  reactions: {
    greet: ["أهلًا بيك!", "إزيك؟", "أهلًا، نورت."],
    hover: ["دوس عليا لو عايز تدردش.", "محتاج حاجة؟ أنا هنا.", "اسألني أي حاجة، مبعضش!"],
    tickle: ["ههه، بتزغزغني!", "هههه، كفاية!", "ههه، خلاص بقى!"],
  },
};
