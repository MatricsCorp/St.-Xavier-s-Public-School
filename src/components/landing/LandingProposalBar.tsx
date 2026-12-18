import { Languages } from 'lucide-react';
import { LANDING_VARIANT_LIST, type LandingVariantId } from '../../core/landingVariants';
import type { Language } from '../../types/school';

interface Props {
  activeVariantId: LandingVariantId;
  onSelectVariant: (id: LandingVariantId) => void;
  language: Language;
  onToggleLanguage: () => void;
}

export function LandingProposalBar({
  activeVariantId,
  onSelectVariant,
  language,
  onToggleLanguage,
}: Props) {
  const isHi = language === 'hi';

  return (
    <div
      role="region"
      aria-label={isHi ? 'वेबसाइट डिज़ाइन प्रस्ताव चयन' : 'Website Design Proposal Switcher'}
      className="no-print bg-[#0F172A] text-slate-200 border-b border-slate-800"
    >
      <div className="max-w-[1280px] mx-auto px-3.5 sm:px-6 lg:px-8 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-300 shrink-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-white whitespace-nowrap">
              {isHi ? 'प्रबंधन प्रस्ताव' : 'Management Preview'}
            </span>
            <span className="hidden md:inline text-slate-500" aria-hidden="true">
              ·
            </span>
            <span className="hidden md:inline text-slate-400">
              {isHi ? '3 थीम व लेआउट विकल्प' : 'Compare 3 themes, layouts & content editions'}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label="Switch landing page language between English and Hindi"
            className="sm:hidden inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[30px]"
          >
            <Languages className="w-3.5 h-3.5 text-amber-400" />
            <span>{isHi ? 'English' : 'हिन्दी'}</span>
          </button>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 max-w-full">
          <div
            role="group"
            aria-label={isHi ? 'लैंडिंग पृष्ठ प्रारूप' : 'Landing page proposals'}
            className="inline-flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg w-full sm:w-auto"
          >
            {LANDING_VARIANT_LIST.map((variant) => {
              const selected = variant.id === activeVariantId;
              return (
                <button
                  key={variant.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelectVariant(variant.id)}
                  className={`inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 py-1.5 text-[11px] sm:text-xs font-semibold rounded-md transition-colors whitespace-nowrap flex-1 sm:flex-initial min-h-[32px] ${
                    selected
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                  }`}
                >
                  <span className="font-mono-tabular text-[11px] opacity-70">{variant.code}</span>
                  <span>{isHi ? variant.nameHi : variant.nameEn}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label="Switch landing page language between English and Hindi"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[32px]"
          >
            <Languages className="w-3.5 h-3.5 text-amber-400" />
            <span>{isHi ? 'English' : 'हिन्दी'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
