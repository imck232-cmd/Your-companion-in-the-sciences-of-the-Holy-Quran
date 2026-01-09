
import React, { useState, useMemo } from 'react';
import { fetchResearchData } from './geminiService';
import { ResearchRow, Status, SOURCES_WHITELIST } from './types';
import StatusBadge from './components/StatusBadge';

// الهيكلية الكاملة والشاملة لعلوم القرآن كما وردت في الطلب
const MASTER_STRUCTURE = [
  {
    main: "علوم تنزيله",
    branches: [
      { name: "كيفية نزوله", sub: "بالوحي (بواسطة / بغير واسطة)، نزول الملائكة (منزّل مرة واحدة / مكرراً)." },
      { name: "زمن النزول", sub: "باعتبار الزمن (النهاري، الليلي، الصيفي، الشتائي)." },
      { name: "مكان النزول", sub: "باعتبار المكان (أرضي [حضري/سفري]، سماوي)، المكي والمدني (باعتبار المكان، باعتبار المخاطب، باعتبار الزمن)." },
      { name: "أسباب النزول", sub: "ما نزل ابتداءً، ما نزل عقب سبب (سؤال، واقعة)، تعدد السبب والمناسبة، ما تأخر سببه." },
      { name: "ترتيب النزول", sub: "أول ما نزل، آخر ما نزل." },
      { name: "مجمل أحوال نزوله", sub: "نزوله جملة، نزوله منجماً (مفرد/مشيع)." }
    ]
  },
  {
    main: "علوم ترتيله",
    branches: [
      { name: "قراءته", sub: "الأحرف السبعة، القراءات (المتواتر، المشهور، الآحاد، الشاذ)." },
      { name: "أداؤه", sub: "طرق تحمله، مراتب أدائه (التحقيق، التدوير، الحدر)، تجويد أدائه (مخارج الحروف وصفاتها، الإدغام، الإمالة، الوقف والابتداء)، آداب تلاوته." },
      { name: "حفظه", sub: "الحفظ في السطور (كتاب النبي ﷺ)، الحفظ في الصدور (طبقات الحفاظ)." }
    ]
  },
  {
    main: "علوم تدوينه",
    branches: [
      { name: "جمعه", sub: "الجمع في عهد النبي ﷺ، عهد أبي بكر، عهد عثمان، المصاحف العثمانية." },
      { name: "ترتيبه", sub: "ترتيب السور، ترتيب الآيات، المناسبات (بين الآية والآية، بين السورة والسورة)." },
      { name: "عدّه", sub: "عد السور، عد آياته وفواصله، عد كلماته، عد حروفه، عد أجزائه." },
      { name: "رسمه", sub: "رسم المصحف (قياسي، اصطلاحي)، قواعد الرسم (الحذف، الزيادة، الهمز، البدل، الوصل والفصل)، فرشه وتعليله." }
    ]
  },
  {
    main: "علوم تأويله",
    branches: [
      { name: "لغته", sub: "العربية (أصلي، معرب)." },
      { name: "دلالته", sub: "المحكم والمتشابه، العام والخاص، الناسخ والمنسوخ، المجمل والمبين، المطلق والمقيد، المنطوق والمفهوم." },
      { name: "بلاغته", sub: "الحقيقة والمجاز، الإيجاز والإطناب، أسلوب الحصر والقصر، الخبر والإنشاء، التعريف والتنكير، الوصل والفصل، بديع القرآن." },
      { name: "إعرابه", sub: "إعراب الآيات والجمل." },
      { name: "صرفه", sub: "بيان كل أنواع الصرف في الآية." },
      { name: "مؤهلات المفسر", sub: "شروط التفسير، آداب المفسر، طبقات المفسرين، أنواع التفاسير (بالمأثور، بالرأي، الموضوعي، الفقهي)." }
    ]
  },
  {
    main: "علوم تدليله",
    branches: [
      { name: "إعجازه", sub: "الإعجاز الذاتي، المقارن، التحدي به، الإعجاز البياني واللغوي، التشريعي، العلمي، النفسي والتربوي." },
      { name: "دلائله", sub: "أعلام النبوة، الإخبار بالمغيبات (الماضي، الحاضر، الآتي)." },
      { name: "وجوهه", sub: "الخاصة (أسلوبه ولغته، علومه ومعارفه)، العامة (هدايته وأثره، استمرار التحدي به)." }
    ]
  }
];

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<ResearchRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'concise' | 'extended'>('concise');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const data = await fetchResearchData(query);
      setResults(data);
    } catch (err) {
      setError("تعذر استكمال البحث العلمي. يرجى التحقق من المدخلات والمحاولة ثانية.");
    } finally {
      setLoading(false);
    }
  };

  const filteredResults = useMemo(() => {
    if (filter === 'all') return results;
    return results.filter(row => row.main_science === filter);
  }, [results, filter]);

  const extendedResults = useMemo(() => {
    const final: Array<{ main_science: string; branch: string; section: string; data: ResearchRow | null }> = [];
    
    MASTER_STRUCTURE.forEach(mainGroup => {
      if (filter !== 'all' && mainGroup.main !== filter) return;

      mainGroup.branches.forEach(branch => {
        const found = results.find(r => 
          (r.main_science.includes(mainGroup.main) || mainGroup.main.includes(r.main_science)) && 
          (r.branch.includes(branch.name) || branch.name.includes(r.branch))
        );
        
        final.push({
          main_science: mainGroup.main,
          branch: branch.name,
          section: branch.sub,
          data: found || null
        });
      });
    });
    
    return final;
  }, [results, filter]);

  const handlePrint = () => {
    if (results.length === 0) return;
    window.print();
  };

  const handleShareWhatsApp = () => {
    if (results.length === 0) return;

    const scienceEmojis: Record<string, string> = {
      "علوم تنزيله": "📖",
      "علوم ترتيله": "🎙️",
      "علوم تدوينه": "✍️",
      "علوم تأويله": "💡",
      "علوم تدليله": "🛡️"
    };

    const statusIcons: Record<string, string> = {
      "موثق جدًا": "✅",
      "موثق": "🔵",
      "مختلف فيه": "⚠️",
      "غير متحقق": "🔍",
      "غير منطبق": "⚪"
    };

    let message = `📜 *استمارة بحث: رفيقك في علوم القرآن*\n`;
    message += `🎯 *الموضوع:* ${query}\n`;
    message += `──────────────────\n\n`;

    const dataToShare = viewMode === 'concise' ? results : extendedResults.map(r => r.data).filter(d => d !== null);

    // Limit entries for WhatsApp constraints
    dataToShare.slice(0, 15).forEach((row) => {
      if (!row) return;
      const emoji = scienceEmojis[row.main_science] || "🔸";
      const statusIcon = statusIcons[row.status] || "🔹";
      
      message += `${emoji} *${row.main_science}* (${row.branch})\n`;
      message += `📝 ${row.value.substring(0, 300)}${row.value.length > 300 ? '...' : ''}\n`;
      message += `${statusIcon} *الحالة:* ${row.status}\n\n`;
    });

    message += `──────────────────\n`;
    message += `👨‍🏫 *إعداد المستشار:* إبراهيم دخان\n`;
    message += `📲 *للتواصل:* wa.me/967780804012\n`;
    message += `✨ _تم الاستخراج عبر برنامج: رفيقك في علوم القرآن_`;

    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fafafa] text-slate-900 leading-relaxed overflow-x-hidden">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-30 no-print shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-24 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-slate-100 rounded-lg lg:hidden">
              <i className="fa-solid fa-bars text-xl"></i>
            </button>
            <div className="flex items-center gap-4">
              <div className="bg-emerald-800 p-3 rounded-2xl text-white shadow-xl">
                <i className="fa-solid fa-mosque text-3xl"></i>
              </div>
              <div className="flex flex-col">
                <h1 className="text-xl font-black text-slate-800 tracking-tight leading-none mb-1">رفيقك في علوم القرآن</h1>
                <p className="text-[11px] text-slate-600 font-bold">إعداد المستشار الإداري والتربوي إبراهيم دخان</p>
                <a 
                  href="https://wa.me/967780804012" 
                  target="_blank" 
                  className="text-[10px] text-emerald-700 flex items-center gap-1 hover:underline font-bold mt-1"
                >
                  <i className="fa-brands fa-whatsapp text-xs"></i> للتواصل عبر الواتس: 967780804012
                </a>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={handleShareWhatsApp}
              disabled={results.length === 0}
              className="p-3 bg-emerald-50 text-emerald-700 rounded-xl hover:bg-emerald-100 transition-all border border-emerald-100 disabled:opacity-40"
              title="مشاركة عبر واتساب"
            >
              <i className="fa-brands fa-whatsapp text-xl"></i>
            </button>
            <button 
              onClick={handlePrint}
              disabled={results.length === 0}
              className="px-6 py-3 bg-emerald-800 text-white rounded-xl flex items-center gap-2 hover:bg-emerald-900 transition-all shadow-lg disabled:opacity-40 font-bold"
            >
              <i className="fa-solid fa-file-pdf"></i>
              <span className="hidden sm:inline">تصدير PDF</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className={`fixed inset-y-0 right-0 z-40 w-72 bg-white border-l transform transition-transform lg:relative lg:translate-x-0 no-print ${sidebarOpen ? 'translate-x-0 shadow-2xl' : 'translate-x-full'}`}>
          <div className="p-6 h-full flex flex-col">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-5">تصفية العلوم الخمسة</h3>
            <nav className="space-y-1.5 mb-8">
              <button onClick={() => setFilter('all')} className={`w-full text-right px-4 py-3 rounded-xl text-sm transition-all ${filter === 'all' ? 'bg-emerald-800 text-white font-bold' : 'hover:bg-slate-50'}`}>كافة العلوم</button>
              {MASTER_STRUCTURE.map(s => (
                <button key={s.main} onClick={() => setFilter(s.main)} className={`w-full text-right px-4 py-3 rounded-xl text-sm transition-all ${filter === s.main ? 'bg-emerald-800 text-white font-bold' : 'hover:bg-slate-50'}`}>{s.main}</button>
              ))}
            </nav>
            <div className="mt-auto bg-slate-50 p-4 rounded-xl border border-slate-200">
              <h4 className="text-xs font-bold mb-2">منهجية العمل</h4>
              <p className="text-[10px] text-slate-500 leading-relaxed italic mb-3">تعبئة كامل الحقول الفنية والموضوعية بناءً على التقسيمات المعتمدة في علوم القرآن.</p>
              <div className="pt-3 border-t border-slate-200">
                <p className="text-[10px] text-slate-600 font-bold mb-1">المعد: إبراهيم دخان</p>
                <a href="https://wa.me/967780804012" target="_blank" className="text-[10px] text-emerald-700 flex items-center gap-1 font-bold">
                   <i className="fa-brands fa-whatsapp"></i> تواصل مباشر
                </a>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
          <div className="max-w-6xl mx-auto space-y-8">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 no-print">
              <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2"><i className="fa-solid fa-magnifying-glass text-emerald-600"></i> ابدأ بحثك العلمي الموثق</h2>
              <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
                <input 
                  type="text" value={query} onChange={(e) => setQuery(e.target.value)} 
                  placeholder="أدخل النص (مثلاً: سورة الملك، آية الكرسي...)"
                  className="flex-1 pr-6 pl-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-600 transition-all outline-none text-lg"
                />
                <button type="submit" disabled={loading} className="bg-emerald-800 text-white px-10 py-4 rounded-2xl font-bold hover:bg-emerald-900 transition-all flex items-center justify-center gap-3 disabled:bg-slate-300">
                  {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-wand-magic-sparkles"></i>}
                  <span>توليد الاستمارة</span>
                </button>
              </form>
            </div>

            {error && <div className="bg-red-50 border border-red-200 text-red-800 p-5 rounded-2xl flex items-center gap-4"><i className="fa-solid fa-triangle-exclamation text-xl"></i><p>{error}</p></div>}
            
            {loading && <div className="text-center py-20"><div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-emerald-800 border-t-transparent mb-4"></div><p className="text-slate-500 font-bold">جاري تعبئة الحقول الخمسة وتقسيماتها الفرعية...</p></div>}

            {!loading && results.length > 0 && (
              <div className="space-y-6">
                {/* أزرار اختيار وضع العرض */}
                <div className="flex gap-4 no-print border-b pb-4">
                   <button 
                    onClick={() => setViewMode('concise')}
                    className={`px-6 py-2 rounded-full font-bold transition-all border-2 ${viewMode === 'concise' ? 'bg-emerald-800 text-white border-emerald-800 shadow-lg' : 'bg-white text-emerald-800 border-emerald-800 hover:bg-emerald-50'}`}
                   >
                     الجدول المختصر
                   </button>
                   <button 
                    onClick={() => setViewMode('extended')}
                    className={`px-6 py-2 rounded-full font-bold transition-all border-2 ${viewMode === 'extended' ? 'bg-emerald-800 text-white border-emerald-800 shadow-lg' : 'bg-white text-emerald-800 border-emerald-800 hover:bg-emerald-50'}`}
                   >
                     الجدول الموسع
                   </button>
                </div>

                <div className="hidden print-only mb-10 text-center border-b-4 border-black pb-8">
                  <h1 className="text-4xl font-black mb-2">برنامج رفيقك في علوم القرآن - استمارة بحث</h1>
                  <h2 className="text-2xl font-bold text-emerald-900">الموضوع: {query}</h2>
                  <div className="mt-4">
                    <p className="text-md font-bold">إعداد المستشار الإداري والتربوي إبراهيم دخان</p>
                    <p className="text-sm mt-1 opacity-60">تاريخ الإصدار: {new Date().toLocaleDateString('ar-EG')}</p>
                  </div>
                </div>

                <div className="bg-white border-2 border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                  <table className="w-full text-sm border-collapse data-table">
                    <thead className="bg-slate-50 border-b-2 border-slate-300">
                      <tr>
                        <th className="px-4 py-4 text-right font-black text-slate-900 w-32 border-l border-slate-200">العلم الرئيسي</th>
                        <th className="px-4 py-4 text-right font-black text-slate-900 w-48 border-l border-slate-200">الفرع (القسم)</th>
                        <th className="px-6 py-4 text-right font-black text-slate-900">التفاصيل والتقسيمات الفرعية (الحالة - القيمة - التوثيق)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y-2 divide-slate-100">
                      {viewMode === 'concise' ? (
                        filteredResults.map((row, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50">
                            <td className="px-4 py-6 align-top font-bold text-emerald-900 bg-emerald-50/10 border-l border-slate-200">{row.main_science}</td>
                            <td className="px-4 py-6 align-top border-l border-slate-200">
                              <div className="font-bold text-slate-800">{row.branch}</div>
                              <div className="text-[10px] text-slate-400 mt-2 leading-tight opacity-70 italic">{row.section}</div>
                            </td>
                            <td className="px-6 py-6 align-top">
                              <div className="space-y-4">
                                <p className="text-lg text-slate-900 quran-font leading-relaxed">{row.value}</p>
                                <div className="flex items-center gap-2"><span className="text-[10px] font-bold text-slate-400 uppercase">الحالة:</span><StatusBadge status={row.status as any} /></div>
                                {row.citations.length > 0 && (
                                  <div className="mt-4 pt-4 border-t border-dashed border-slate-200">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                      {row.citations.map((cite, cIdx) => (
                                        <div key={cIdx} className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs shadow-sm">
                                          <div className="font-black text-emerald-800 mb-1">[{cite.source_id}] ({cite.ref})</div>
                                          <p className="text-slate-600 italic">"{cite.quote}"</p>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        extendedResults.map((row, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50">
                            <td className="px-4 py-6 align-top font-bold text-emerald-900 bg-emerald-50/10 border-l border-slate-200">{row.main_science}</td>
                            <td className="px-4 py-6 align-top border-l border-slate-200">
                              <div className="font-bold text-slate-800">{row.branch}</div>
                              <div className="text-[10px] text-slate-400 mt-2 leading-tight opacity-70 italic">{row.section}</div>
                            </td>
                            <td className="px-6 py-6 align-top">
                              {row.data ? (
                                <div className="space-y-4">
                                  <p className="text-lg text-slate-900 quran-font leading-relaxed">{row.data.value}</p>
                                  <div className="flex items-center gap-2"><span className="text-[10px] font-bold text-slate-400 uppercase">الحالة:</span><StatusBadge status={row.data.status as any} /></div>
                                  {row.data.citations.length > 0 && (
                                    <div className="mt-4 pt-4 border-t border-dashed border-slate-200">
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {row.data.citations.map((cite, cIdx) => (
                                          <div key={cIdx} className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs shadow-sm">
                                            <div className="font-black text-emerald-800 mb-1">[{cite.source_id}] ({cite.ref})</div>
                                            <p className="text-slate-600 italic">"{cite.quote}"</p>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div className="text-red-400 font-bold italic py-4">لم يتم العثور عليه في المصادر لهذا النص</div>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {!loading && results.length === 0 && !error && (
              <div className="text-center py-32 bg-white rounded-3xl border-4 border-dashed border-slate-100">
                <i className="fa-solid fa-kaaba text-7xl text-slate-100 mb-8"></i>
                <h3 className="text-2xl font-bold text-slate-400">ابدأ رحلة البحث والتوثيق مع رفيقك</h3>
                <p className="text-slate-400 mt-3 max-w-lg mx-auto">سيقوم النظام بمسح شامل لعلوم التنزيل، الترتيل، التدوين، التأويل، والتدليل وتعبئة كافة التقسيمات الفرعية بالأدلة الموثقة.</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
