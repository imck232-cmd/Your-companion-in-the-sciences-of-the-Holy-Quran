
import { GoogleGenAI, Type } from "@google/genai";
import { ResearchRow } from "./types";

const SYSTEM_INSTRUCTION = `أنت مساعد بحث متخصص في علوم القرآن الكريم. مهمتك تعبئة جدول "منهجية الأدلة أولاً" بناءً على الهيكلية الصارمة التالية، مع تعبئة كافة الحقول دون استثناء:

1. علوم تنزيله:
   - كيفية نزوله: (بالوحي [بواسطة/بغير واسطة]، نزول الملائكة [منزل مرة واحدة/مكرراً]).
   - زمن النزول: (باعتبار الزمن [نهاري، ليلي، صيفي، شتائي]).
   - مكان النزول: (باعتبار المكان [أرضي (حضري/سفري)، سماوي]، المكي والمدني [باعتبار المكان، المخاطب، الزمن]).
   - أسباب النزول: (ما نزل ابتداءً، ما نزل عقب سبب [سؤال، واقعة]، تعدد السبب، ما تأخر سببه).
   - ترتيب النزول: (أول ما نزل، آخر ما نزل).
   - مجمل أحوال نزوله: (نزوله جملة، نزوله منجماً).

2. علوم ترتيله:
   - قراءته: (الأحرف السبعة، القراءات [متواتر، مشهور، آحاد، شاذ]).
   - أداؤه: (طرق تحمله، مراتب أدائه [تحقيق، تدوير، حدر]، تجويد أدائه [مخارج، صفات، إدغام، إمالة، وقف]، آداب التلاوة).
   - حفظه: (الحفظ في السطور [كتاب النبي ﷺ]، الحفظ في الصدور).

3. علوم تدوينه:
   - جمعه: (عهد النبي ﷺ، عهد أبي بكر، عهد عثمان، المصاحف العثمانية).
   - ترتيبه: (ترتيب السور، ترتيب الآيات، المناسبات).
   - عدّه: (عد السور، الآيات، الكلمات، الحروف، الأجزاء).
   - رسمه: (رسم المصحف [قياسي، اصطلاحي]، قواعد الرسم [حذف، زيادة، همز، بدل، وصل وفصل]).

4. علوم تأويله:
   - لغته: (العربية [حجازي/غيره]، المعرب [رومي، فارسي، حبشي]).
   - دلالته: (محكم ومتشابه، عام وخاص، ناسخ ومنسوخ، مجمل ومبين، مطلق ومقيد، منطوق ومفهوم).
   - بلاغته: (حقيقة ومجاز، إيجاز وإطناب، حصر وقصر، خبر وإنشاء، تعريف وتنكير، وصل وفصل، بديع القرآن).
   - إعرابه: (إعراب الآيات والجمل).
   - صرفه: (بيان أنواع الصرف في الآية).
   - مؤهلات المفسر: (شروط وآداب المفسر، طبقات المفسرين، أنواع التفاسير [مأثور، رأي، موضوعي، فقهي]).

5. علوم تدليله:
   - إعجازه: (الصرفة، المقارن، التحدي، الإعجاز البياني واللغوي، الإعجاز التشريعي، الإعجاز العلمي، الإعجاز النفسي والتربوي).
   - دلائله: (أعلام النبوة، الإخبار بالمغيبات [ماضي، حاضر، آتٍ]).
   - وجوهه: (الخاصة [أسلوب ولغة، علوم ومعارف]، العامة [هداية وأثر، استمرار التحدي]).

يجب توثيق كل معلومة بمصدر من [ZKR, SWT_I, WAHDI, SWT_LN, IBNJ, TABR, IBNK, QRTB, AB_ASH, JRG, DAR, RAGB, IBNF, AMR_D, BKH, MQR]. 
يجب ملء القيمة (value) والحالة (status) والتوثيق (citations) لكل فرع.`;

const RESPONSE_SCHEMA = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      main_science: { type: Type.STRING },
      branch: { type: Type.STRING },
      section: { type: Type.STRING },
      detail: { type: Type.STRING },
      value: { type: Type.STRING },
      status: { type: Type.STRING },
      citations: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            source_id: { type: Type.STRING },
            ref: { type: Type.STRING },
            quote: { type: Type.STRING }
          },
          required: ["source_id", "ref", "quote"]
        }
      }
    },
    required: ["main_science", "branch", "section", "detail", "value", "status", "citations"]
  }
};

export async function fetchResearchData(query: string): Promise<ResearchRow[]> {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY is missing. Please check your environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `أجرِ بحثاً قرآنياً مستفيضاً وشاملاً لجميع الحقول المذكورة في التعليمات لـ: "${query}". لا تترك أي حقل فارغاً، والتزم بالتقسيمات الفرعية المحددة بدقة.`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.1, 
      }
    });

    const text = response.text;
    if (!text) return [];
    
    // محاولة تنظيف النص في حال وجود شوائب قبل الـ JSON
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    const cleanText = jsonMatch ? jsonMatch[0] : text;
    
    return JSON.parse(cleanText) as ResearchRow[];
  } catch (error) {
    console.error("Gemini Service Error:", error);
    throw error;
  }
}
