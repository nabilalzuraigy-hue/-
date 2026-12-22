import React from 'react';
import { AlertTriangle, Bluetooth, CheckCircle2, Cpu, MapPin } from 'lucide-react';

export const WhatToBuyScreen: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-100">ايش أشتري؟ — دليل القطع (الأدابتر)</h1>
        <p className="text-sm text-slate-400 mt-1">
          المهندس يشتري القطعة بنفسه من السوق مرة واحدة، ويركبها على كل باصات الهايس والسيارات المدعومة.
        </p>
      </div>

      {/* Important Notice */}
      <div className="bg-amber-500/10 border border-amber-500/40 rounded-xl p-5 space-y-2">
        <div className="flex items-center gap-2 font-extrabold text-amber-300 text-base">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>تنبيه مهم جداً: التطبيق دكتور هايس هو برنامج فقط، لا يشمل القطعة!</span>
        </div>
        <p className="text-sm text-slate-200 leading-relaxed">
          اشتري <strong className="text-amber-300">ELM327 V1.5</strong> أولاً للقراءة الحية وفحص ومسح الأعطال، وإذا احتجت برمجة البخاخات وتنظيف دبة الشكمان المقفلة استخدم قطعة <strong className="text-emerald-300">ThinkDiag</strong>.
        </p>
        <p className="text-sm text-slate-300 leading-relaxed">
          <strong>لا يهم اسم القطعة المكتوب على العلبة لـ ELM327:</strong> المهم أن تكون V1.5 شريحة <span className="font-mono-tech text-amber-300">PIC18F25K80</span>. أي اسم ثاني بنفس الشريحة يشتغل مع التطبيق (مثل OBDII، KINGBOLEN، Vgate، Car Scanner).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: ELM327 */}
        <article className="bg-[#131A22] border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <div className="text-xs font-bold text-sky-400">1. للقراءة الحية والفحص فقط — اشتريها أولاً</div>
              <h2 className="text-xl font-extrabold text-slate-100 mt-1">ELM327 بلوتوث</h2>
            </div>
            <Bluetooth className="w-8 h-8 text-sky-400" />
          </div>

          <div className="space-y-2.5 text-sm text-slate-200">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
              <span>
                <strong>النوع الصح:</strong> ELM327 V1.5 — شريحة <span className="font-mono-tech text-amber-300">PIC18F25K80</span> — بلوتوث.
              </span>
            </div>
            <div className="flex items-start gap-2 text-rose-300">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-1" />
              <span>
                <strong>تحذير:</strong> لا تشتري V2.1 الرخيص المزور، لأنه لا يقرأ كمبيوتر الهايس صح.
              </span>
            </div>
            <div>
              <strong>الوظيفة:</strong> قراءة الأعطال، القراءة الحية، ومسح الأعطال فقط. <span className="text-rose-300">لا يبرمج بخاخ أبداً.</span>
            </div>
            <div>
              <strong>السعر التقريبي في اليمن:</strong> <span className="font-mono-tech text-amber-300 font-bold">12,000 - 14,000 ريال</span>
            </div>
            <div className="bg-[#0B0F14] border border-slate-800 rounded-lg p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-amber-300">
                <MapPin className="w-4 h-4" />
                <span>وين تجدها في صنعاء:</span>
              </div>
              <p className="text-slate-300">
                مول نور اليمن للتكنولوجيا في شارع صخر، سوق الزهراوي عند ميجا بوكس، متجر ستارماكس في شعوب.
              </p>
              <p className="text-xs text-emerald-300 font-semibold">
                نصيحة: جربها عند البائع قبل الدفع، وتأكد أنها تقرأ باص هايس.
              </p>
            </div>
          </div>
        </article>

        {/* Card 2: ThinkDiag */}
        <article className="bg-[#131A22] border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <div className="text-xs font-bold text-emerald-400">2. للفحص + برمجة البخاخات والدبة</div>
              <h2 className="text-xl font-extrabold text-slate-100 mt-1">ThinkDiag للبرمجة المتقدمة</h2>
            </div>
            <Cpu className="w-8 h-8 text-emerald-400" />
          </div>

          <div className="space-y-2.5 text-sm text-slate-200">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
              <span>
                <strong>النوع المعتمد:</strong> <span className="font-mono-tech text-emerald-300">THINKDIAG OBD2</span> — يدعم البرمجة والاختبارات النشطة.
              </span>
            </div>
            <div>
              <strong>الوظيفة:</strong> قراءة الأعطال + القراءة الحية + برمجة البخاخ (30 حرف) + تعليم البخاخات + تنظيف دبة الشكمان المقفلة.
            </div>
            <div className="bg-[#0B0F14] border border-slate-800 rounded-lg p-3.5 space-y-1.5">
              <div className="font-bold text-emerald-300">مميزات القطعة في الورشة:</div>
              <p className="text-slate-300">
                تعمل بالبلوتوث مباشرة مع التلفون، وتوفر أوامر ثنائية الاتجاه لبرمجة بخاخات الديزل 1KD / 2KD / 1GD وتنظيف دبة الشكمان.
              </p>
              <div className="font-mono-tech text-xs bg-[#131A22] border border-slate-700 rounded px-3 py-2 text-amber-300 select-all" dir="ltr">
                THINKDIAG OBD2 Bluetooth Scanner
              </div>
            </div>
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-xs text-emerald-200 font-semibold">
              ملاحظة: جميع أوامر البرمجة في التطبيق محمية ببوابة أمان للتأكد من البطارية وتطابق الكود قبل الإرسال.
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};
