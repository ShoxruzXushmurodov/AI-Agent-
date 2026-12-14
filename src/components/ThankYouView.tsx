import {CheckCircle2} from 'lucide-react';
import {type CandidateInfo} from '../utils/validation';

interface ThankYouViewProps {
  candidate: CandidateInfo | null;
}

export function ThankYouView({candidate}: ThankYouViewProps) {
  return (
    <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
      <div className="bg-white border border-[#DCE4E2] rounded-2xl p-6 sm:p-10 shadow-xs text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#EBF3F4] text-[#0F4C5C] flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
        </div>

        <p className="text-sm font-medium text-[#0F4C5C] mb-2">
          AgentCraft · Test yakunlandi
        </p>

        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111C1E] tracking-tight text-balance mb-3">
          Rahmat! Javoblaringiz muvaffaqiyatli saqlandi
        </h1>

        <p className="text-base sm:text-[17px] text-[#4A5D61] leading-relaxed max-w-lg mx-auto">
          Barcha 20 ta savolga bergan javoblaringiz qabul qilindi. AgentCraft jamoasi natijalarni ko&apos;rib chiqib, tez orada Telegram orqali siz bilan bog&apos;lanadi.
        </p>

        {candidate && candidate.name && candidate.telegram && (
          <div className="mt-8 pt-6 border-t border-[#E8EEED] text-left">
            <p className="text-xs font-medium text-[#5A6E72] mb-3">
              Yuborilgan ma&apos;lumotlar
            </p>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm sm:text-base">
              <div>
                <dt className="text-[#5A6E72] text-xs">Ism va familiya</dt>
                <dd className="font-medium text-[#111C1E] mt-0.5">{candidate.name}</dd>
              </div>
              <div>
                <dt className="text-[#5A6E72] text-xs">Telegram username</dt>
                <dd className="font-medium text-[#111C1E] mt-0.5">{candidate.telegram}</dd>
              </div>
              <div>
                <dt className="text-[#5A6E72] text-xs">Viloyat</dt>
                <dd className="font-medium text-[#111C1E] mt-0.5">{candidate.region}</dd>
              </div>
              <div>
                <dt className="text-[#5A6E72] text-xs">Tuman / shahar</dt>
                <dd className="font-medium text-[#111C1E] mt-0.5">{candidate.district}</dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
