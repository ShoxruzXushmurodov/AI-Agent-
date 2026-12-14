import {useEffect} from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
} from 'lucide-react';
import {
  type AnswerLetter,
  QUESTION_GROUPS,
  QUESTIONS,
} from '../data/questions';

interface QuizStepProps {
  currentIndex: number;
  answers: (AnswerLetter | null)[];
  isSubmitting: boolean;
  submitError: string | null;
  isDuplicateError: boolean;
  onSelectAnswer: (letter: AnswerLetter) => void;
  onBack: () => void;
  onNextOrSubmit: () => void;
  onEditRegistration: () => void;
}

export function QuizStep({
  currentIndex,
  answers,
  isSubmitting,
  submitError,
  isDuplicateError,
  onSelectAnswer,
  onBack,
  onNextOrSubmit,
  onEditRegistration,
}: QuizStepProps) {
  const question = QUESTIONS[currentIndex];
  const selectedAnswer = answers[currentIndex];
  const isLastQuestion = currentIndex === QUESTIONS.length - 1;
  const progressPercent = Math.round(((currentIndex + 1) / QUESTIONS.length) * 100);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isSubmitting) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      const key = event.key.toUpperCase();
      if (key === 'A' || key === 'B' || key === 'C' || key === 'D') {
        onSelectAnswer(key as AnswerLetter);
      } else if (event.key === '1') {
        onSelectAnswer('A');
      } else if (event.key === '2') {
        onSelectAnswer('B');
      } else if (event.key === '3') {
        onSelectAnswer('C');
      } else if (event.key === '4') {
        onSelectAnswer('D');
      } else if (event.key === 'Enter' && selectedAnswer) {
        event.preventDefault();
        onNextOrSubmit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSubmitting, onNextOrSubmit, onSelectAnswer, selectedAnswer]);

  const formattedCurrent = String(currentIndex + 1).padStart(2, '0');
  const formattedTotal = String(QUESTIONS.length).padStart(2, '0');

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 lg:py-12">
      <div className="mb-6 sm:mb-8">
        <div className="flex items-center justify-between gap-4 mb-3">
          <button
            type="button"
            onClick={onBack}
            disabled={isSubmitting}
            className="min-h-[48px] px-3.5 -ml-2 rounded-xl text-[#111C1E] hover:bg-[#E7EEEE] active:bg-[#DCE6E6] disabled:opacity-50 font-medium text-base inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C5C]"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            <span>Orqaga</span>
          </button>

          <div className="flex items-center gap-3 text-sm sm:text-base text-[#4A5D61] font-mono tabular-nums">
            <span className="font-semibold text-[#111C1E]">
              {formattedCurrent} / {formattedTotal}
            </span>
            <span aria-hidden="true" className="text-[#B6C5C4]">
              ·
            </span>
            <span>{progressPercent}%</span>
          </div>
        </div>

        <div
          role="progressbar"
          aria-valuenow={currentIndex + 1}
          aria-valuemin={1}
          aria-valuemax={QUESTIONS.length}
          aria-label={`Savol ${currentIndex + 1} / ${QUESTIONS.length}`}
          className="w-full h-2.5 bg-[#E1E9E8] rounded-full overflow-hidden"
        >
          <div
            className="h-full bg-[#0F4C5C] rounded-full transition-all duration-200 ease-out"
            style={{width: `${progressPercent}%`}}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-4 bg-white border border-[#DCE4E2] rounded-2xl p-6">
          <p className="text-xs font-medium text-[#5A6E72] mb-4">
            Bo&apos;limlar
          </p>
          <ol className="space-y-3">
            {QUESTION_GROUPS.map((group) => {
              const isCurrent = group.index === question.groupIndex;
              const isCompleted = group.index < question.groupIndex;
              return (
                <li
                  key={group.index}
                  className={`flex items-center justify-between gap-3 py-1.5 text-sm transition-colors ${
                    isCurrent
                      ? 'text-[#0F4C5C] font-semibold'
                      : isCompleted
                        ? 'text-[#111C1E]'
                        : 'text-[#73868A]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-xs tabular-nums shrink-0 w-5">
                      {String(group.index).padStart(2, '0')}.
                    </span>
                    <span className="truncate">{group.title}</span>
                  </span>
                  {isCompleted && (
                    <Check
                      className="w-4 h-4 text-[#0F4C5C] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </li>
              );
            })}
          </ol>
        </aside>

        <section className="lg:col-span-8 bg-white border border-[#DCE4E2] rounded-2xl p-5 sm:p-8 shadow-xs">
          <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-[#0F4C5C] mb-3">
            <span>{question.groupIndex}-bo&apos;lim</span>
            <span aria-hidden="true" className="text-[#B6C5C4]">
              ·
            </span>
            <span>{question.groupTitle}</span>
          </div>

          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#111C1E] leading-snug text-balance mb-6 sm:mb-7">
            {question.id}. {question.question}
          </h2>

          <div
            role="radiogroup"
            aria-label={question.question}
            className="space-y-3"
          >
            {question.options.map((option) => {
              const isSelected = selectedAnswer === option.letter;
              return (
                <button
                  key={option.letter}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={isSubmitting}
                  onClick={() => onSelectAnswer(option.letter)}
                  className={`w-full min-h-[56px] px-4 py-3.5 sm:px-5 sm:py-4 rounded-xl border text-left flex items-center gap-3.5 sm:gap-4 transition-all cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C5C] ${
                    isSelected
                      ? 'bg-[#EBF3F4] border-[#0F4C5C] ring-1 ring-[#0F4C5C]'
                      : 'bg-[#FBFDFD] border-[#D6E0DF] hover:border-[#0F4C5C]/50 hover:bg-[#F3F7F7]'
                  }`}
                >
                  <span
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg font-mono text-sm sm:text-base font-semibold flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-[#0F4C5C] text-white'
                        : 'bg-[#EAF0EF] text-[#111C1E]'
                    }`}
                  >
                    {option.letter}
                  </span>

                  <span className="flex-1 text-base sm:text-[17px] text-[#111C1E] leading-snug font-medium">
                    {option.text}
                  </span>

                  <span
                    className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-[#0F4C5C] border-[#0F4C5C] text-white'
                        : 'border-[#C4D1D0] bg-white'
                    }`}
                    aria-hidden="true"
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  </span>
                </button>
              );
            })}
          </div>

          {submitError && (
            <div
              role="alert"
              className="mt-6 p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B]"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-sm sm:text-base leading-relaxed">
                  <p className="font-medium">{submitError}</p>
                  {isDuplicateError && (
                    <button
                      type="button"
                      onClick={onEditRegistration}
                      className="mt-2 inline-flex items-center min-h-[44px] px-3 py-1.5 rounded-lg bg-white border border-[#FCA5A5] text-[#991B1B] font-semibold text-sm hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                    >
                      Telegram username&apos;ni tahrirlash
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="mt-7 pt-6 border-t border-[#E8EEED] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
            <button
              type="button"
              onClick={onBack}
              disabled={isSubmitting}
              className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded-xl border border-[#CFDAD8] bg-white hover:bg-[#F3F7F7] text-[#111C1E] font-medium text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C5C]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{currentIndex === 0 ? "Ma'lumotlarga qaytish" : 'Oldingi savol'}</span>
            </button>

            <button
              type="button"
              onClick={onNextOrSubmit}
              disabled={!selectedAnswer || isSubmitting}
              className="w-full sm:w-auto sm:min-w-[210px] min-h-[52px] px-6 py-3 rounded-xl bg-[#0F4C5C] hover:bg-[#0A3A47] disabled:bg-[#B8C7C6] disabled:cursor-not-allowed active:scale-[0.99] text-white font-semibold text-base inline-flex items-center justify-center gap-2 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C5C]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                  <span>Saqlanmoqda...</span>
                </>
              ) : isLastQuestion ? (
                <>
                  <span>Testni yakunlash</span>
                  <Check className="w-5 h-5" aria-hidden="true" />
                </>
              ) : (
                <>
                  <span>Keyingi savol</span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
