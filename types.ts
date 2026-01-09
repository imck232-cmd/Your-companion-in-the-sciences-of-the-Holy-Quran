
export type Status = "موثق جدًا" | "موثق" | "مختلف فيه" | "غير متحقق" | "غير منطبق" | "معلومة عامة";

export interface Citation {
  source_id: string;
  ref: string;
  quote: string;
}

export interface ResearchRow {
  main_science: string;
  branch: string;
  section: string;
  detail: string;
  value: string;
  status: Status;
  citations: Citation[];
}

export interface Source {
  id: string;
  name: string;
  category: string;
}

export const SOURCES_WHITELIST: Source[] = [
  { id: "ZKR", name: "الزركشي: البرهان في علوم القرآن", category: "علوم التنزيل" },
  { id: "SWT_I", name: "السيوطي: الإتقان في علوم القرآن", category: "علوم التنزيل" },
  { id: "WAHDI", name: "الواحدي: أسباب النزول", category: "علوم التنزيل" },
  { id: "SWT_LN", name: "السيوطي: لباب النقول", category: "علوم التنزيل" },
  { id: "IBNJ", name: "ابن الجزري: النشر في القراءات العشر", category: "علوم الترتيل" },
  { id: "SHAT", name: "الشاطبي: حرز الأماني", category: "علوم الترتيل" },
  { id: "TABR", name: "الطبري: جامع البيان", category: "علوم التأويل" },
  { id: "IBNK", name: "ابن كثير: تفسير القرآن العظيم", category: "علوم التأويل" },
  { id: "QRTB", name: "القرطبي: الجامع لأحكام القرآن", category: "علوم التأويل" },
  { id: "AB_ASH", name: "ابن عاشور: التحرير والتنوير", category: "علوم التأويل" },
  { id: "JRG", name: "عبد القاهر الجرجاني: دلائل الإعجاز", category: "علوم التدليل" }
];
