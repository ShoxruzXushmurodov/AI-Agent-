import {useEffect, useState} from 'react';
import {AdminPage} from './components/AdminPage';
import {QuizStep} from './components/QuizStep';
import {RegistrationForm} from './components/RegistrationForm';
import {ThankYouView} from './components/ThankYouView';
import {type AnswerLetter, QUESTIONS} from './data/questions';
import {submitTestResult} from './firebase';
import {type CandidateInfo} from './utils/validation';

type AppStep = 'form' | 'quiz' | 'thankyou';

const SUBMITTED_KEY = 'topshirildi';
const SUBMITTED_SUMMARY_KEY = 'agentcraft_submitted_candidate';

function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

function readSubmittedState(): {isSubmitted: boolean; summary: CandidateInfo | null} {
  try {
    const flag = window.localStorage.getItem(SUBMITTED_KEY);
    if (flag === 'true') {
      const rawSummary = window.localStorage.getItem(SUBMITTED_SUMMARY_KEY);
      if (rawSummary) {
        const parsed = JSON.parse(rawSummary) as CandidateInfo;
        return {isSubmitted: true, summary: parsed};
      }
      return {isSubmitted: true, summary: null};
    }
  } catch {
    // Ignore localStorage read errors
  }
  return {isSubmitted: false, summary: null};
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (to: string) => {
    if (window.location.pathname !== to) {
      window.history.pushState({}, '', to);
      setPathname(to);
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
  };

  const initialStored = readSubmittedState();

  const [step, setStep] = useState<AppStep>(
    initialStored.isSubmitted ? 'thankyou' : 'form',
  );
  const [candidate, setCandidate] = useState<CandidateInfo>(
    initialStored.summary ?? {
      name: '',
      telegram: '',
      region: '',
      district: '',
    },
  );
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<(AnswerLetter | null)[]>(() =>
    Array.from({length: QUESTIONS.length}, () => null),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isDuplicateError, setIsDuplicateError] = useState(false);

  if (isAdminPath(pathname)) {
    return <AdminPage onBackToTest={() => navigate('/')} />;
  }

  const handleFormSubmit = (values: CandidateInfo) => {
    setCandidate(values);
    setSubmitError(null);
    setIsDuplicateError(false);
    setStep('quiz');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleSelectAnswer = (letter: AnswerLetter) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[currentQuestionIndex] = letter;
      return next;
    });
    if (submitError) {
      setSubmitError(null);
      setIsDuplicateError(false);
    }
  };

  const handleBack = () => {
    setSubmitError(null);
    setIsDuplicateError(false);
    if (currentQuestionIndex === 0) {
      setStep('form');
    } else {
      setCurrentQuestionIndex((prev) => Math.max(0, prev - 1));
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleNextOrSubmit = async () => {
    const currentAnswer = answers[currentQuestionIndex];
    if (!currentAnswer || isSubmitting) return;

    if (currentQuestionIndex < QUESTIONS.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      window.scrollTo({top: 0, behavior: 'smooth'});
      return;
    }

    if (answers.some((a) => a === null)) {
      setSubmitError('Iltimos, barcha 20 ta savolga javob bering.');
      return;
    }

    const answerString = answers.join('');
    setIsSubmitting(true);
    setSubmitError(null);
    setIsDuplicateError(false);

    try {
      await submitTestResult({
        name: candidate.name,
        telegram: candidate.telegram,
        region: candidate.region,
        district: candidate.district,
        answers: answerString,
      });

      try {
        window.localStorage.setItem(SUBMITTED_KEY, 'true');
        window.localStorage.setItem(
          SUBMITTED_SUMMARY_KEY,
          JSON.stringify(candidate),
        );
      } catch {
        // Ignore localStorage quota errors
      }

      setStep('thankyou');
      window.scrollTo({top: 0, behavior: 'smooth'});
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (
        message.includes('Missing or insufficient permissions') ||
        message.includes('permission-denied')
      ) {
        setIsDuplicateError(true);
        setSubmitError(
          `Ushbu Telegram username (${candidate.telegram}) bilan test allaqachon topshirilgan. Bir kishi testni faqat bir marta topshirishi mumkin.`,
        );
      } else {
        setSubmitError(
          "Javoblarni saqlashda internet yoki server xatoligi yuz berdi. Iltimos, qayta urinib ko'ring.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F8] text-[#111C1E]">
      <header className="border-b border-[#DCE4E2] bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <span className="font-display text-lg font-bold tracking-tight text-[#0F4C5C] whitespace-nowrap shrink-0">
            AgentCraft
          </span>
          <span className="text-sm text-[#4A5D61] whitespace-nowrap shrink-0">
            Nomzodlarni baholash testi
          </span>
        </div>
      </header>

      <main className="flex-1 flex flex-col justify-center">
        {step === 'form' && (
          <RegistrationForm
            initialValues={candidate}
            onSubmit={handleFormSubmit}
          />
        )}

        {step === 'quiz' && (
          <QuizStep
            currentIndex={currentQuestionIndex}
            answers={answers}
            isSubmitting={isSubmitting}
            submitError={submitError}
            isDuplicateError={isDuplicateError}
            onSelectAnswer={handleSelectAnswer}
            onBack={handleBack}
            onNextOrSubmit={handleNextOrSubmit}
            onEditRegistration={() => {
              setSubmitError(null);
              setIsDuplicateError(false);
              setStep('form');
              window.scrollTo({top: 0, behavior: 'smooth'});
            }}
          />
        )}

        {step === 'thankyou' && <ThankYouView candidate={candidate} />}
      </main>

      <footer className="border-t border-[#DCE4E2] bg-white py-5">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm text-[#5A6E72]">
          <span>AgentCraft</span>
          <span>Barcha javoblar maxfiy saqlanadi</span>
        </div>
      </footer>
    </div>
  );
}
