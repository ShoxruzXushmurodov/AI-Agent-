import {useCallback, useEffect, useMemo, useState} from 'react';
import {onAuthStateChanged, type User} from 'firebase/auth';
import {type DocumentSnapshot} from 'firebase/firestore';
import {
  AlertCircle,
  ArrowLeft,
  Download,
  Eye,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import {QUESTIONS} from '../data/questions';
import {
  ADMIN_EMAIL,
  auth,
  fetchTestResultsPage,
  isAuthorizedAdmin,
  signInAdminWithGoogle,
  signOutAdmin,
  type StoredTestResult,
} from '../firebase';
import {downloadResultsCsv, formatUzbekDateTime} from '../utils/csv';

interface AdminPageProps {
  onBackToTest: () => void;
}

export function AdminPage({onBackToTest}: AdminPageProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [results, setResults] = useState<StoredTestResult[]>([]);
  const [lastDoc, setLastDoc] = useState<DocumentSnapshot | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingResults, setLoadingResults] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCandidate, setSelectedCandidate] =
    useState<StoredTestResult | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const authorized = isAuthorizedAdmin(user);

  const loadInitialResults = useCallback(async () => {
    setLoadingResults(true);
    setFetchError(null);
    try {
      const page = await fetchTestResultsPage();
      setResults(page.items);
      setLastDoc(page.lastDoc);
      setHasMore(page.hasMore);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (message.includes('Missing or insufficient permissions')) {
        setFetchError(
          "Firestore xavfsizlik qoidalari o'qishga ruxsat bermadi. Qoidalar yangilanganini tekshiring.",
        );
      } else {
        setFetchError(
          "Ma'lumotlarni yuklashda xatolik yuz berdi. Qayta urinib ko'ring.",
        );
      }
    } finally {
      setLoadingResults(false);
    }
  }, []);

  const loadMoreResults = async () => {
    if (!lastDoc || loadingMore) return;
    setLoadingMore(true);
    try {
      const page = await fetchTestResultsPage(lastDoc);
      setResults((prev) => [...prev, ...page.items]);
      setLastDoc(page.lastDoc);
      setHasMore(page.hasMore);
    } catch {
      setFetchError("Qo'shimcha yozuvlarni yuklashda xatolik yuz berdi.");
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    if (!authReady || !authorized) {
      setResults([]);
      setLastDoc(null);
      setHasMore(false);
      return;
    }
    void loadInitialResults();
  }, [authReady, authorized, loadInitialResults]);

  useEffect(() => {
    if (!selectedCandidate) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCandidate(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [selectedCandidate]);

  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInAdminWithGoogle();
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('popup-closed-by-user')) {
        setAuthError('Kirish oynasi yopildi. Qaytadan urinib ko‘ring.');
      } else if (msg.includes('popup-blocked')) {
        setAuthError(
          'Brauzer kirish oynasini blokladi. Pop-up ruxsatini yoqib qayta urinib ko‘ring.',
        );
      } else {
        setAuthError('Google orqali kirishda xatolik yuz berdi.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signOutAdmin();
    } finally {
      setAuthLoading(false);
    }
  };

  const filteredResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return results;
    return results.filter((item) => {
      return (
        item.name.toLowerCase().includes(q) ||
        item.telegram.toLowerCase().includes(q) ||
        item.region.toLowerCase().includes(q) ||
        item.district.toLowerCase().includes(q) ||
        item.answers.toLowerCase().includes(q)
      );
    });
  }, [results, searchQuery]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F6F8F8] flex items-center justify-center p-4">
        <div className="flex items-center gap-3 text-[#4A5D61] text-base">
          <Loader2 className="w-5 h-5 animate-spin text-[#0F4C5C]" aria-hidden="true" />
          <span>Tekshirilmoqda...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F6F8F8] flex flex-col">
        <header className="border-b border-[#DCE4E2] bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
            <span className="font-display text-lg font-bold tracking-tight text-[#0F4C5C] whitespace-nowrap shrink-0">
              AgentCraft
            </span>
            <button
              type="button"
              onClick={onBackToTest}
              className="min-h-[44px] px-3 text-sm font-medium text-[#4A5D61] hover:text-[#111C1E] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Test sahifasi</span>
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-md bg-white border border-[#DCE4E2] rounded-2xl p-6 sm:p-8 shadow-xs">
            <p className="text-sm font-medium text-[#0F4C5C] mb-2">
              Admin panel
            </p>
            <h1 className="font-display text-2xl font-bold text-[#111C1E] mb-2">
              Tizimga kirish
            </h1>
            <p className="text-sm sm:text-base text-[#4A5D61] leading-relaxed mb-6">
              Nomzodlarning natijalarini ko&apos;rish uchun ruxsat etilgan Google akkaunt bilan kiring.
            </p>

            {authError && (
              <div
                role="alert"
                className="mb-5 p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-sm flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={authLoading}
              className="w-full min-h-[52px] px-5 py-3 bg-[#0F4C5C] hover:bg-[#0A3A47] disabled:opacity-60 text-white text-base font-semibold rounded-xl transition-colors flex items-center justify-center gap-2.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C5C]"
            >
              {authLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                  <span>Kirilmoqda...</span>
                </>
              ) : (
                <span>Google bilan kirish</span>
              )}
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="min-h-screen bg-[#F6F8F8] flex flex-col">
        <header className="border-b border-[#DCE4E2] bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
            <span className="font-display text-lg font-bold tracking-tight text-[#0F4C5C] whitespace-nowrap shrink-0">
              AgentCraft
            </span>
            <button
              type="button"
              onClick={onBackToTest}
              className="min-h-[44px] px-3 text-sm font-medium text-[#4A5D61] hover:text-[#111C1E] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Test sahifasi</span>
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-md bg-white border border-[#DCE4E2] rounded-2xl p-6 sm:p-8 shadow-xs text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center mx-auto mb-5">
              <ShieldAlert className="w-7 h-7" aria-hidden="true" />
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111C1E] mb-2">
              Kirish ruxsati yo&apos;q
            </h1>
            <p className="text-sm sm:text-base text-[#4A5D61] leading-relaxed mb-2">
              Siz hozir <span className="font-medium text-[#111C1E]">{user.email}</span> akkaunti bilan kirgansiz.
            </p>
            <p className="text-sm text-[#5A6E72] leading-relaxed mb-6">
              Ushbu admin sahifa faqat <span className="font-medium text-[#111C1E]">{ADMIN_EMAIL}</span> akkaunti uchun ochiq.
            </p>

            <div className="space-y-3">
              <button
                type="button"
                onClick={async () => {
                  await handleSignOut();
                  await handleGoogleSignIn();
                }}
                disabled={authLoading}
                className="w-full min-h-[48px] px-5 py-3 bg-[#0F4C5C] hover:bg-[#0A3A47] disabled:opacity-60 text-white text-base font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Boshqa Google akkaunt bilan kirish
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={authLoading}
                className="w-full min-h-[48px] px-5 py-3 bg-white hover:bg-[#F3F7F7] border border-[#CFDAD8] text-[#111C1E] text-base font-medium rounded-xl transition-colors cursor-pointer"
              >
                Chiqish
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8F8] text-[#111C1E] flex flex-col">
      <header className="border-b border-[#DCE4E2] bg-white sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToTest}
              className="font-display text-lg font-bold tracking-tight text-[#0F4C5C] whitespace-nowrap shrink-0 cursor-pointer"
            >
              AgentCraft
            </button>
            <span aria-hidden="true" className="text-[#B6C5C4]">
              /
            </span>
            <span className="text-sm font-medium text-[#4A5D61] whitespace-nowrap shrink-0">
              Admin
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <span className="hidden sm:inline text-sm text-[#4A5D61] truncate max-w-[240px]">
              {user.email}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={authLoading}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CFDAD8] bg-white hover:bg-[#F3F7F7] text-sm font-medium text-[#111C1E] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Chiqish</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111C1E] tracking-tight">
              Arizachilar natijalari
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-[#4A5D61] tabular-nums">
              <span>Jami yuklangan: {results.length} ta</span>
              <span aria-hidden="true" className="text-[#B6C5C4]">
                ·
              </span>
              <span>Ko&apos;rsatilmoqda: {filteredResults.length} ta</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={() => void loadInitialResults()}
              disabled={loadingResults}
              className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#CFDAD8] bg-white hover:bg-[#F3F7F7] disabled:opacity-60 text-[#111C1E] text-sm sm:text-base font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={`w-4 h-4 ${loadingResults ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Yangilash</span>
            </button>

            <button
              type="button"
              onClick={() => downloadResultsCsv(filteredResults)}
              disabled={loadingResults || filteredResults.length === 0}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0F4C5C] hover:bg-[#0A3A47] disabled:bg-[#B8C7C6] disabled:cursor-not-allowed text-white text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>CSV yuklab olish</span>
            </button>
          </div>
        </div>

        <div className="mb-5">
          <div className="relative">
            <Search
              className="w-5 h-5 text-[#5A6E72] pointer-events-none absolute left-4 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ism, Telegram, viloyat yoki tuman bo'yicha qidirish..."
              aria-label="Arizachilarni qidirish"
              className="w-full min-h-[48px] pl-11 pr-11 py-3 bg-white border border-[#CFDAD8] hover:border-[#9EB2B0] focus:border-[#0F4C5C] rounded-xl text-base text-[#111C1E] placeholder:text-[#8A9A9D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C5C]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Qidiruvni tozalash"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#5A6E72] hover:text-[#111C1E] absolute right-1 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {fetchError && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5 text-sm sm:text-base">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{fetchError}</span>
            </div>
            <button
              type="button"
              onClick={() => void loadInitialResults()}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#FCA5A5] text-[#991B1B] font-medium text-sm hover:bg-[#FEE2E2] transition-colors cursor-pointer shrink-0"
            >
              Qayta urinish
            </button>
          </div>
        )}

        {loadingResults ? (
          <div className="bg-white border border-[#DCE4E2] rounded-2xl overflow-hidden">
            <div className="divide-y divide-[#E8EEED]">
              {Array.from({length: 6}).map((_, idx) => (
                <div
                  key={idx}
                  className="px-4 sm:px-6 py-4 flex items-center justify-between gap-4 animate-pulse"
                >
                  <div className="h-4 bg-[#E6ECEB] rounded w-1/4" />
                  <div className="h-4 bg-[#E6ECEB] rounded w-1/6" />
                  <div className="hidden md:block h-4 bg-[#E6ECEB] rounded w-1/6" />
                  <div className="h-4 bg-[#E6ECEB] rounded w-1/4" />
                </div>
              ))}
            </div>
          </div>
        ) : filteredResults.length === 0 ? (
          <div className="bg-white border border-[#DCE4E2] rounded-2xl p-8 sm:p-12 text-center">
            <h2 className="font-display text-lg sm:text-xl font-semibold text-[#111C1E] mb-2">
              {results.length === 0
                ? 'Hali hech kim test topshirmagan'
                : "Qidiruv bo'yicha natija topilmadi"}
            </h2>
            <p className="text-sm sm:text-base text-[#4A5D61] mb-6 max-w-md mx-auto">
              {results.length === 0
                ? "Nomzodlar testni yakunlaganidan so'ng barcha natijalar shu jadvalda ko'rinadi."
                : `"${searchQuery}" so'rovi bo'yicha hech qanday yozuv topilmadi.`}
            </p>
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0F4C5C] hover:bg-[#0A3A47] text-white text-sm sm:text-base font-semibold transition-colors cursor-pointer"
              >
                Qidiruvni tozalash
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void loadInitialResults()}
                className="min-h-[48px] px-5 py-2.5 rounded-xl border border-[#CFDAD8] bg-white hover:bg-[#F3F7F7] text-[#111C1E] text-sm sm:text-base font-medium transition-colors cursor-pointer"
              >
                Qayta tekshirish
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="hidden md:block bg-white border border-[#DCE4E2] rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#DCE4E2] bg-[#F8FAFA] text-xs font-semibold text-[#4A5D61]">
                      <th className="py-3.5 px-4 w-12 tabular-nums">#</th>
                      <th className="py-3.5 px-4">Ism</th>
                      <th className="py-3.5 px-4">Telegram</th>
                      <th className="py-3.5 px-4">Viloyat</th>
                      <th className="py-3.5 px-4">Tuman</th>
                      <th className="py-3.5 px-4">Javoblar</th>
                      <th className="py-3.5 px-4 text-right">Sana</th>
                      <th className="py-3.5 px-4 w-14 text-right">
                        <span className="sr-only">Batafsil</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EEED] text-sm">
                    {filteredResults.map((row, index) => (
                      <tr
                        key={row.id}
                        className="hover:bg-[#F6F9F9] transition-colors"
                      >
                        <td className="py-3.5 px-4 font-mono text-xs text-[#5A6E72] tabular-nums">
                          {index + 1}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-[#111C1E]">
                          {row.name}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-[#0F4C5C]">
                          {row.telegram}
                        </td>
                        <td className="py-3.5 px-4 text-[#37484C]">{row.region}</td>
                        <td className="py-3.5 px-4 text-[#37484C]">{row.district}</td>
                        <td className="py-3.5 px-4 font-mono text-xs tracking-wider text-[#111C1E] tabular-nums">
                          {row.answers}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-[#4A5D61] text-right whitespace-nowrap tabular-nums">
                          {formatUzbekDateTime(row.createdAt)}
                        </td>
                        <td className="py-2 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedCandidate(row)}
                            aria-label={`${row.name} javoblarini ko'rish`}
                            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-[#4A5D61] hover:text-[#0F4C5C] hover:bg-[#EBF3F4] transition-colors cursor-pointer"
                          >
                            <Eye className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="md:hidden bg-white border border-[#DCE4E2] rounded-2xl divide-y divide-[#E8EEED]">
              {filteredResults.map((row) => (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => setSelectedCandidate(row)}
                  className="w-full text-left p-4 hover:bg-[#F6F9F9] transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3 mb-1.5">
                    <div>
                      <p className="font-semibold text-base text-[#111C1E]">
                        {row.name}
                      </p>
                      <p className="font-mono text-sm text-[#0F4C5C]">
                        {row.telegram}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-[#5A6E72] tabular-nums shrink-0 pt-0.5">
                      {formatUzbekDateTime(row.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-[#4A5D61] mb-2">
                    {row.region} · {row.district}
                  </p>
                  <p className="font-mono text-xs tracking-wider text-[#111C1E] bg-[#F4F7F7] px-3 py-2 rounded-lg break-all tabular-nums">
                    {row.answers}
                  </p>
                </button>
              ))}
            </div>

            {hasMore && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={() => void loadMoreResults()}
                  disabled={loadingMore}
                  className="min-h-[48px] px-6 py-3 rounded-xl border border-[#CFDAD8] bg-white hover:bg-[#F3F7F7] text-[#111C1E] text-sm sm:text-base font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  {loadingMore && (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  )}
                  <span>Ko&apos;proq yuklash</span>
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {selectedCandidate && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="candidate-modal-title"
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setSelectedCandidate(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[85vh] bg-white border border-[#DCE4E2] rounded-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 sm:px-6 py-4 border-b border-[#E8EEED] flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h2
                  id="candidate-modal-title"
                  className="font-display text-lg sm:text-xl font-bold text-[#111C1E] truncate"
                >
                  {selectedCandidate.name}
                </h2>
                <p className="text-sm text-[#4A5D61] flex flex-wrap items-center gap-2 mt-0.5">
                  <span className="font-mono text-[#0F4C5C]">
                    {selectedCandidate.telegram}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {selectedCandidate.region}, {selectedCandidate.district}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-xs tabular-nums">
                    {formatUzbekDateTime(selectedCandidate.createdAt)}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCandidate(null)}
                aria-label="Oynani yopish"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#4A5D61] hover:bg-[#F3F7F7] hover:text-[#111C1E] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-y-auto px-5 sm:px-6 py-4 divide-y divide-[#E8EEED]">
              {QUESTIONS.map((q, idx) => {
                const chosenLetter = selectedCandidate.answers[idx] ?? '';
                const chosenOption = q.options.find(
                  (opt) => opt.letter === chosenLetter,
                );
                return (
                  <div key={q.id} className="py-3.5 first:pt-1 last:pb-1">
                    <p className="text-xs text-[#5A6E72] mb-1">
                      {q.groupIndex}-bo&apos;lim · {q.groupTitle}
                    </p>
                    <p className="text-sm sm:text-base font-medium text-[#111C1E] mb-1.5">
                      {q.id}. {q.question}
                    </p>
                    <p className="text-sm text-[#0F4C5C] font-medium">
                      <span className="font-mono font-semibold mr-1.5">
                        {chosenLetter || '—'})
                      </span>
                      {chosenOption?.text ?? "Javob topilmadi"}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
