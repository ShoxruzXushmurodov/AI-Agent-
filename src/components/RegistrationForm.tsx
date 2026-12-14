import {type FormEvent, useState} from 'react';
import {AlertCircle, ArrowRight, ChevronDown} from 'lucide-react';
import {UZBEKISTAN_REGIONS} from '../data/regions';
import {
  type CandidateErrors,
  type CandidateInfo,
  validateCandidateInfo,
  validateDistrict,
  validateName,
  validateRegion,
  validateTelegram,
} from '../utils/validation';

interface RegistrationFormProps {
  initialValues: CandidateInfo;
  onSubmit: (values: CandidateInfo) => void;
}

export function RegistrationForm({initialValues, onSubmit}: RegistrationFormProps) {
  const [values, setValues] = useState<CandidateInfo>(initialValues);
  const [errors, setErrors] = useState<CandidateErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof CandidateInfo, boolean>>>({});

  const validateSingleField = (field: keyof CandidateInfo, val: string): string | undefined => {
    switch (field) {
      case 'name':
        return validateName(val);
      case 'telegram':
        return validateTelegram(val);
      case 'region':
        return validateRegion(val);
      case 'district':
        return validateDistrict(val);
    }
  };

  const handleChange = (field: keyof CandidateInfo, val: string) => {
    setValues((prev) => ({...prev, [field]: val}));
    if (touched[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: validateSingleField(field, val),
      }));
    }
  };

  const handleBlur = (field: keyof CandidateInfo) => {
    setTouched((prev) => ({...prev, [field]: true}));
    setErrors((prev) => ({
      ...prev,
      [field]: validateSingleField(field, values[field]),
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const allErrors = validateCandidateInfo(values);
    setErrors(allErrors);
    setTouched({name: true, telegram: true, region: true, district: true});

    if (Object.keys(allErrors).length === 0) {
      onSubmit({
        name: values.name.trim(),
        telegram: values.telegram.trim().toLowerCase(),
        region: values.region,
        district: values.district.trim(),
      });
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-5 lg:pt-4">
          <p className="text-sm font-medium text-[#0F4C5C] mb-3">
            AgentCraft · Nomzodlar uchun test
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#111C1E] tracking-tight leading-tight text-balance mb-4">
            Jamoamizga qo&apos;shilishdan oldin qisqa testni topshiring
          </h1>
          <p className="text-base sm:text-[17px] text-[#4A5D61] leading-relaxed mb-8">
            Test 7 ta yo&apos;nalish bo&apos;yicha 20 ta savoldan iborat. Natijalar fikrlash tarzingiz va jamoadagi yondashuvingizni tushunish uchun xizmat qiladi.
          </p>

          <div className="border-t border-[#DCE4E2] pt-6 space-y-5">
            <div className="flex items-start gap-4">
              <span className="font-mono text-sm font-semibold text-[#0F4C5C] tabular-nums pt-0.5">
                01
              </span>
              <div>
                <h2 className="font-display text-base font-semibold text-[#111C1E]">
                  Ma&apos;lumotlaringizni kiriting
                </h2>
                <p className="text-sm text-[#4A5D61] mt-0.5 leading-relaxed">
                  Aloqa uchun ism-familiya, Telegram username va hududingizni ko&apos;rsating.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <span className="font-mono text-sm font-semibold text-[#0F4C5C] tabular-nums pt-0.5">
                02
              </span>
              <div>
                <h2 className="font-display text-base font-semibold text-[#111C1E]">
                  20 ta savolga javob bering
                </h2>
                <p className="text-sm text-[#4A5D61] mt-0.5 leading-relaxed">
                  Har bir sahifada bittadan savol. Kerak bo&apos;lsa, oldingi savolga qaytib javobni o&apos;zgartirishingiz mumkin.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <span className="font-mono text-sm font-semibold text-[#0F4C5C] tabular-nums pt-0.5">
                03
              </span>
              <div>
                <h2 className="font-display text-base font-semibold text-[#111C1E]">
                  Bir martalik topshirish
                </h2>
                <p className="text-sm text-[#4A5D61] mt-0.5 leading-relaxed">
                  Har bir Telegram username bilan testni faqat bir marta topshirish mumkin.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-white border border-[#DCE4E2] rounded-2xl p-6 sm:p-8 shadow-xs"
          >
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#111C1E] mb-1.5">
              Nomzod ma&apos;lumotlari
            </h2>
            <p className="text-sm sm:text-base text-[#4A5D61] mb-6">
              Barcha maydonlarni to&apos;ldiring va testni boshlang.
            </p>

            <div className="space-y-5">
              <div>
                <label
                  htmlFor="candidate-name"
                  className="block text-[15px] font-medium text-[#111C1E] mb-2"
                >
                  Ism va familiya
                </label>
                <input
                  id="candidate-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Masalan: Sardorbek Karimov"
                  value={values.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  onBlur={() => handleBlur('name')}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'name-error' : undefined}
                  className={`w-full min-h-[48px] px-4 py-3 text-base text-[#111C1E] bg-[#FBFDFD] rounded-xl border transition-colors placeholder:text-[#8A9A9D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C5C] ${
                    errors.name
                      ? 'border-[#B91C1C] bg-[#FEF2F2]/40'
                      : 'border-[#CFDAD8] hover:border-[#9EB2B0] focus:border-[#0F4C5C]'
                  }`}
                />
                {errors.name && (
                  <p
                    id="name-error"
                    role="alert"
                    className="mt-2 flex items-start gap-1.5 text-sm text-[#B91C1C]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{errors.name}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="candidate-telegram"
                  className="block text-[15px] font-medium text-[#111C1E] mb-2"
                >
                  Telegram username
                </label>
                <input
                  id="candidate-telegram"
                  name="telegram"
                  type="text"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="@username"
                  value={values.telegram}
                  onChange={(e) => handleChange('telegram', e.target.value)}
                  onBlur={() => handleBlur('telegram')}
                  aria-invalid={Boolean(errors.telegram)}
                  aria-describedby={
                    errors.telegram ? 'telegram-error telegram-hint' : 'telegram-hint'
                  }
                  className={`w-full min-h-[48px] px-4 py-3 text-base text-[#111C1E] bg-[#FBFDFD] rounded-xl border transition-colors placeholder:text-[#8A9A9D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C5C] ${
                    errors.telegram
                      ? 'border-[#B91C1C] bg-[#FEF2F2]/40'
                      : 'border-[#CFDAD8] hover:border-[#9EB2B0] focus:border-[#0F4C5C]'
                  }`}
                />
                <p id="telegram-hint" className="mt-1.5 text-xs sm:text-sm text-[#5A6E72]">
                  @ bilan boshlansin, 5–32 ta lotin harfi, raqam yoki _
                </p>
                {errors.telegram && (
                  <p
                    id="telegram-error"
                    role="alert"
                    className="mt-2 flex items-start gap-1.5 text-sm text-[#B91C1C]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{errors.telegram}</span>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="candidate-region"
                    className="block text-[15px] font-medium text-[#111C1E] mb-2"
                  >
                    Viloyat
                  </label>
                  <div className="relative">
                    <select
                      id="candidate-region"
                      name="region"
                      value={values.region}
                      onChange={(e) => handleChange('region', e.target.value)}
                      onBlur={() => handleBlur('region')}
                      aria-invalid={Boolean(errors.region)}
                      aria-describedby={errors.region ? 'region-error' : undefined}
                      className={`w-full min-h-[48px] pl-4 pr-10 py-3 text-base appearance-none bg-[#FBFDFD] rounded-xl border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C5C] ${
                        !values.region ? 'text-[#8A9A9D]' : 'text-[#111C1E]'
                      } ${
                        errors.region
                          ? 'border-[#B91C1C] bg-[#FEF2F2]/40'
                          : 'border-[#CFDAD8] hover:border-[#9EB2B0] focus:border-[#0F4C5C]'
                      }`}
                    >
                      <option value="">Viloyatni tanlang</option>
                      {UZBEKISTAN_REGIONS.map((region) => (
                        <option key={region} value={region} className="text-[#111C1E]">
                          {region}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-5 h-5 text-[#5A6E72] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>
                  {errors.region && (
                    <p
                      id="region-error"
                      role="alert"
                      className="mt-2 flex items-start gap-1.5 text-sm text-[#B91C1C]"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{errors.region}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="candidate-district"
                    className="block text-[15px] font-medium text-[#111C1E] mb-2"
                  >
                    Tuman yoki shahar
                  </label>
                  <input
                    id="candidate-district"
                    name="district"
                    type="text"
                    placeholder="Masalan: Chilonzor tumani"
                    value={values.district}
                    onChange={(e) => handleChange('district', e.target.value)}
                    onBlur={() => handleBlur('district')}
                    aria-invalid={Boolean(errors.district)}
                    aria-describedby={errors.district ? 'district-error' : undefined}
                    className={`w-full min-h-[48px] px-4 py-3 text-base text-[#111C1E] bg-[#FBFDFD] rounded-xl border transition-colors placeholder:text-[#8A9A9D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C5C] ${
                      errors.district
                        ? 'border-[#B91C1C] bg-[#FEF2F2]/40'
                        : 'border-[#CFDAD8] hover:border-[#9EB2B0] focus:border-[#0F4C5C]'
                    }`}
                  />
                  {errors.district && (
                    <p
                      id="district-error"
                      role="alert"
                      className="mt-2 flex items-start gap-1.5 text-sm text-[#B91C1C]"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{errors.district}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#E8EEED]">
              <button
                type="submit"
                className="w-full min-h-[52px] px-6 py-3.5 bg-[#0F4C5C] hover:bg-[#0A3A47] active:scale-[0.99] text-white text-base font-semibold rounded-xl transition-all flex items-center justify-center gap-2.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C5C]"
              >
                <span>Testni boshlash</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
