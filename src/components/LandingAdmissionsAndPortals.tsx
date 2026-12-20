import { useState } from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2, MapPin, Phone, Users } from 'lucide-react';
import { getTodayIST } from '../core/dateUtils';
import { getEffectiveCampusFacts } from '../core/factCheckEngine';
import { validateIndianWhatsappPhone } from '../core/manualShareEngine';
import type { SchoolStore } from '../state/useSchoolStore';
import type { AdmissionApplication } from '../types/school';
import type { NavSection } from './DashboardView';

interface Props {
  store: SchoolStore;
  isHi: boolean;
  onEnterWorkspace: (section?: NavSection) => void;
  variantTone?: 'campus' | 'motion' | 'horizon';
  kickerOverride?: string;
  titleOverride?: string;
  subtitleOverride?: string;
}

export function LandingAdmissionsAndPortals({
  store,
  isHi,
  onEnterWorkspace,
  variantTone = 'campus',
  kickerOverride,
  titleOverride,
  subtitleOverride,
}: Props) {
  const { state, language, submitPublicAdmissionEnquiry } = store;
  const campusFacts = getEffectiveCampusFacts(state.config);

  const [studentName, setStudentName] = useState('');
  const [dob, setDob] = useState('');
  const [applyingClass, setApplyingClass] = useState('Class 1');
  const [guardianName, setGuardianName] = useState('');
  const [phone, setPhone] = useState('');
  const [villageAddress, setVillageAddress] = useState('');
  const [whatsappAvailable, setWhatsappAvailable] = useState(false);
  const [dpdpConsentAccepted, setDpdpConsentAccepted] = useState(false);
  const [updatesOptIn, setUpdatesOptIn] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedApp, setSubmittedApp] = useState<AdmissionApplication | null>(null);

  const maxDob = getTodayIST();

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!studentName.trim() || !guardianName.trim()) {
      setFormError(
        isHi
          ? 'कृपया छात्र और अभिभावक दोनों का पूरा नाम दर्ज करें।'
          : 'Please enter both the student name and parent/guardian name.'
      );
      return;
    }

    if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
      setFormError(
        isHi
          ? 'कृपया छात्र की सही जन्मतिथि (Date of Birth) दर्ज करें।'
          : 'Please enter the student’s compulsory Date of Birth.'
      );
      return;
    }

    const phoneCheck = validateIndianWhatsappPhone(phone);
    if (!phoneCheck.valid) {
      setFormError(
        isHi
          ? 'कृपया 10 अंकों का सही भारतीय मोबाइल नंबर दर्ज करें (6–9 से शुरू)।'
          : 'Please enter a valid 10-digit Indian mobile number starting with 6–9.'
      );
      return;
    }

    if (!dpdpConsentAccepted) {
      setFormError(
        isHi
          ? 'कृपया आगे बढ़ने के लिए अभिभावक गोपनीयता सहमति (Consent) स्वीकार करें।'
          : 'Please tick the Parent/Guardian Privacy & Data Consent box to submit.'
      );
      return;
    }

    const consentPurposes: ('admissions_processing' | 'communications_whatsapp_sms')[] = ['admissions_processing'];
    if (updatesOptIn) consentPurposes.push('communications_whatsapp_sms');

    const created = submitPublicAdmissionEnquiry({
      studentName,
      dob,
      applyingClass,
      fatherName: guardianName,
      primaryPhone: phoneCheck.localTenDigits || phone,
      address: villageAddress,
      whatsappAvailable: whatsappAvailable && updatesOptIn,
      preferredLanguage: language,
      consentPurposes,
      consentNoticeVersion: 'DPDP-2026.1',
      consentUpdatesOptIn: updatesOptIn,
    });

    setSubmittedApp(created);
    setStudentName('');
    setDob('');
    setGuardianName('');
    setPhone('');
    setVillageAddress('');
    setWhatsappAvailable(false);
    setDpdpConsentAccepted(false);
    setUpdatesOptIn(false);
  };

  const isMotion = variantTone === 'motion';
  const isHorizon = variantTone === 'horizon';

  const sectionBgClass = isMotion
    ? 'bg-[#F3F7F4] border-t border-[#D8E2DC] text-[#0A2417]'
    : isHorizon
      ? 'bg-[#F3F6F2] border-t border-[#D5DED7]'
      : 'bg-gradient-to-b from-[#F4F9FD] to-[#EBF5FB]';

  const cardSurfaceClass = isMotion
    ? 'bg-white rounded-2xl border border-[#D8E2DC] shadow-[0_12px_36px_-22px_rgba(6,43,25,0.16)]'
    : isHorizon
      ? 'bg-white rounded-xl border border-[#D5DED7] shadow-sm'
      : 'bg-white rounded-[28px] border border-[#DFECF6] shadow-[0_14px_40px_-18px_rgba(26,46,76,0.14)]';

  const portalWrapperClass = isMotion
    ? 'bg-[#062B19] text-white rounded-2xl border border-[#145334] p-6 sm:p-8 space-y-5'
    : isHorizon
      ? 'bg-white rounded-xl border border-[#D5DED7] p-6 space-y-4 shadow-sm'
      : 'bg-white rounded-[24px] border border-[#DFECF6] p-6 space-y-4 shadow-[0_12px_32px_-16px_rgba(26,46,76,0.1)]';

  const headingFontClass = isMotion
    ? 'font-tech-display font-bold text-[#0A2417] tracking-[-0.03em] leading-[1.08]'
    : isHorizon
      ? 'font-display font-extrabold text-[#083024]'
      : 'font-display font-extrabold text-[#1A2E4C]';
  const kickerColorClass = isMotion
    ? 'font-mono-tabular text-xs font-medium text-[#0D6A3B]'
    : isHorizon
      ? 'text-[#0D4D3B]'
      : 'text-[#F25C38]';
  const submitBtnClass = isMotion
    ? 'bg-[#0D6A3B] hover:bg-[#09522D] !text-white rounded-lg shadow-sm'
    : isHorizon
      ? 'bg-[#083024] hover:bg-[#0D4D3B] text-white rounded-lg'
      : 'bg-gradient-to-r from-[#FF784E] to-[#F25C38] hover:from-[#F76A3F] hover:to-[#E24E2A] text-white rounded-full shadow-[0_10px_24px_rgba(242,92,56,0.28)]';

  const inputClass = isMotion
    ? 'w-full px-3.5 py-2.5 text-sm bg-[#F8FAF8] border border-[#D8E2DC] rounded-lg text-[#0A2417] focus:bg-white focus:outline-none focus:border-[#0D6A3B] focus:ring-2 focus:ring-emerald-100'
    : 'w-full px-4 py-2.5 text-sm bg-[#F6FAFD] border border-[#D4E4F2] rounded-xl text-[#1A2E4C] focus:bg-white focus:outline-none focus:border-[#215568]';

  const labelClass = isMotion
    ? 'block font-dm text-xs font-semibold text-[#1A3828] mb-1.5'
    : 'block text-xs font-bold text-[#1A2E4C] mb-1.5';

  return (
    <section id={isMotion ? 'admissions-desk' : 'admissions'} className={`relative py-16 sm:py-20 lg:py-24 ${sectionBgClass}`}>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className={isMotion ? 'max-w-2xl mb-12 space-y-3' : 'text-center max-w-2xl mx-auto mb-12 space-y-2.5'}>
          <p className={isMotion ? kickerColorClass : `text-xs font-bold tracking-wide ${kickerColorClass}`}>
            {kickerOverride ??
              (isHi
                ? `प्रवेश सत्र ${state.config.activeSession} · नर्सरी – कक्षा IX एवं कक्षा XI प्रवेश खुला है`
                : `Admissions ${state.config.activeSession} · Open for Nursery – Class IX & Class XI`)}
          </p>
          <h2 className={`${isMotion ? 'text-[30px] sm:text-[42px]' : 'text-3xl sm:text-4xl tracking-tight'} ${headingFontClass}`}>
            {titleOverride ?? (isHi ? 'ऑनलाइन प्रवेश पूछताछ एवं डिजिटल पोर्टल' : 'Start Your Admission Enquiry')}
          </h2>
          <p className={`text-sm sm:text-base leading-relaxed ${isMotion ? 'font-dm text-[#3E5649]' : 'text-[#526B84]'}`}>
            {subtitleOverride ??
              (isHi
                ? 'अपना आवेदन सीधे आई.टी.आई. रामपुर, कोरबा कार्यालय के प्रवेश इनबॉक्स में भेजें या अभिभावक, शिक्षक व प्रशासन पोर्टल खोलें।'
                : 'Submit your enquiry directly to our I.T.I. Rampur, Korba admissions office, or sign in to the Parent, Teacher, or School Admin portal.')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 Cols: Live Admission Enquiry Form */}
          <div className={`lg:col-span-7 p-6 sm:p-8 ${cardSurfaceClass}`}>
            {submittedApp ? (
              <div className="space-y-5 py-2" data-testid="enquiry-confirmation">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className={`w-6 h-6 shrink-0 mt-0.5 ${isMotion ? 'text-[#0D6A3B]' : 'text-emerald-600'}`} />
                  <div className="space-y-1">
                    <p className={`text-xs font-bold ${isMotion ? 'text-[#0D6A3B]' : 'text-emerald-700'}`}>
                      {isHi ? 'प्रवेश पूछताछ सुरक्षित रूप से दर्ज हुई' : 'Admission Enquiry Saved & Office Alerted'}
                    </p>
                    <h3 className={`text-2xl ${isMotion ? 'font-tech-display font-bold text-[#0A2417]' : 'font-display font-extrabold text-[#1A2E4C]'}`}>
                      {submittedApp.studentName} — {submittedApp.applyingClass}
                    </h3>
                    <p className={`text-sm ${isMotion ? 'text-[#3E5649]' : 'text-[#486581]'}`}>
                      {isHi ? 'आवेदन क्रमांक:' : 'Application Reference:'}{' '}
                      <strong className={`font-mono-tabular ${isMotion ? 'text-[#0A2417]' : 'text-[#1A2E4C]'}`}>{submittedApp.applicationNo}</strong>
                    </p>
                  </div>
                </div>

                <p className={`text-sm leading-relaxed ${isMotion ? 'text-[#3E5649]' : 'text-[#486581]'}`}>
                  {isHi
                    ? 'आपकी पूछताछ विद्यालय के ऑनलाइन डेटाबेस में सुरक्षित हो गई है और कोरबा कार्यालय को अलर्ट भेज दिया गया है। सत्यापन के लिए कर्मचारी शीघ्र संपर्क करेंगे।'
                    : 'Your enquiry has been recorded in the school’s cloud admissions inbox and an instant alert has been raised for the I.T.I. Rampur, Korba admissions desk.'}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSubmittedApp(null)}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold transition-colors whitespace-nowrap shrink-0 min-h-[44px] ${
                      isMotion
                        ? 'text-white bg-[#0D6A3B] hover:bg-[#09522D] rounded-lg'
                        : 'text-white bg-[#215568] hover:bg-[#194454] rounded-full'
                    }`}
                  >
                    <span>{isHi ? 'नया आवेदन भरें' : 'Submit Another Enquiry'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('parent_portal')}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[44px] ${
                      isMotion
                        ? 'text-[#0A2417] border border-[#D8E2DC] hover:bg-[#F3F7F4] rounded-lg'
                        : 'text-[#1A2E4C] bg-[#EEF6FC] hover:bg-[#DCEAF7] rounded-full'
                    }`}
                  >
                    <span>{isHi ? 'अभिभावक पोर्टल खोलें' : 'Open Parent Portal'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleEnquirySubmit} noValidate className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-black/5">
                  <div>
                    <h3 className={isMotion ? 'font-tech-display text-2xl font-bold text-[#0A2417] leading-tight tracking-[-0.02em]' : 'font-display text-xl font-extrabold text-[#1A2E4C]'}>
                      {isHi ? 'प्रवेश पूछताछ फ़ॉर्म' : 'Admission Enquiry Form'}
                    </h3>
                    <p className={`text-xs mt-1 ${isMotion ? 'font-dm text-[#5C7367]' : 'text-[#526B84]'}`}>
                      {isMotion
                        ? isHi
                          ? 'DOB अनिवार्य · आधार वैकल्पिक'
                          : 'DOB required · Aadhaar optional'
                        : isHi
                          ? 'तारांकित (*) जानकारी और जन्मतिथि अनिवार्य है · आधार अनिवार्य नहीं'
                          : 'Fields marked * including Date of Birth are required · Aadhaar is never mandatory'}
                    </p>
                  </div>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className={`px-4 py-3 text-xs font-semibold text-red-900 bg-red-50 border border-red-200 ${isMotion ? 'rounded-lg' : 'rounded-2xl'}`}
                  >
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="enq-student-name" className={labelClass}>
                      {isHi ? 'छात्र / छात्रा का पूरा नाम *' : 'Student Full Name *'}
                    </label>
                    <input
                      id="enq-student-name"
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder={isHi ? 'उदा. रोहन साहू' : 'e.g. Rohan Sahu'}
                      className={inputClass}
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="enq-dob" className={labelClass}>
                      {isHi ? 'जन्मतिथि (Date of Birth) *' : 'Date of Birth *'}
                    </label>
                    <input
                      id="enq-dob"
                      type="date"
                      value={dob}
                      max={maxDob}
                      onChange={(e) => setDob(e.target.value)}
                      className={inputClass}
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="enq-class" className={labelClass}>
                      {isHi ? 'प्रवेश हेतु कक्षा *' : 'Applying for Class *'}
                    </label>
                    <select
                      id="enq-class"
                      value={applyingClass}
                      onChange={(e) => setApplyingClass(e.target.value)}
                      className={inputClass}
                    >
                      {state.config.classes.map((cls) => (
                        <option key={cls} value={cls}>
                          {cls}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="enq-guardian-name" className={labelClass}>
                      {isHi ? 'पिता / माता / अभिभावक का नाम *' : 'Parent / Guardian Name *'}
                    </label>
                    <input
                      id="enq-guardian-name"
                      type="text"
                      value={guardianName}
                      onChange={(e) => setGuardianName(e.target.value)}
                      placeholder={isHi ? 'उदा. महेश कुमार साहू' : 'e.g. Mahesh Kumar Sahu'}
                      className={inputClass}
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="enq-phone" className={labelClass}>
                      {isHi ? '10 अंकों का मोबाइल नंबर *' : '10-Digit Mobile Number *'}
                    </label>
                    <input
                      id="enq-phone"
                      type="tel"
                      inputMode="numeric"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9000000009"
                      className={`${inputClass} font-mono-tabular`}
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="enq-address" className={labelClass}>
                      {isHi ? 'ग्राम / वार्ड एवं पता' : 'Village / Ward & Address'}
                    </label>
                    <input
                      id="enq-address"
                      type="text"
                      value={villageAddress}
                      onChange={(e) => setVillageAddress(e.target.value)}
                      placeholder={isHi ? 'आई.टी.आई. रामपुर, कोरबा, छत्तीसगढ़ 495677' : 'I.T.I. Rampur, Korba, Chhattisgarh 495677'}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="space-y-2.5 pt-1">
                  <div
                    className={`p-3.5 border space-y-2.5 text-xs ${
                      isMotion
                        ? 'font-dm text-[#1A3828] bg-[#F3F7F4] border-[#D8E2DC] rounded-xl'
                        : 'text-[#1A2E4C] bg-[#F5FAFE] border-[#D8E7F3] rounded-2xl'
                    }`}
                  >
                    <p className="font-bold text-[11px] uppercase tracking-wider opacity-85">
                      {isHi
                        ? 'उद्देश्य-विशेष गोपनीयता सूचना (DPDP-2026.1)'
                        : 'Purpose-Specific Privacy Notice (DPDP-2026.1)'}
                    </p>

                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        id="enq-dpdp-consent"
                        type="checkbox"
                        checked={dpdpConsentAccepted}
                        onChange={(e) => setDpdpConsentAccepted(e.target.checked)}
                        className={`w-4 h-4 mt-0.5 shrink-0 ${isMotion ? 'accent-[#0D6A3B] rounded' : 'accent-[#215568] rounded'}`}
                        required
                      />
                      <span className="leading-relaxed">
                        <strong>{isHi ? 'अनिवार्य — प्रवेश पूछताछ एवं परामर्श: ' : 'Required — Admission Enquiry Processing: '}</strong>
                        {isHi
                          ? 'मैं कानूनी माता-पिता/अभिभावक के रूप में सेंट जेवियर्स पब्लिक स्कूल, कोरबा को इस डेटा का उपयोग केवल प्रवेश पूछताछ, परामर्श व पंजीकरण हेतु करने की सहमति देता/देती हूँ। आधार वैकल्पिक है।'
                          : "As parent/legal guardian, I consent to St. Xavier's Public School, Korba using these details solely for admission counselling and registration. Aadhaar is strictly optional."}
                      </span>
                    </label>

                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        id="enq-updates-consent"
                        type="checkbox"
                        checked={updatesOptIn}
                        onChange={(e) => {
                          setUpdatesOptIn(e.target.checked);
                          if (e.target.checked) setWhatsappAvailable(true);
                        }}
                        className={`w-4 h-4 mt-0.5 shrink-0 ${isMotion ? 'accent-[#0D6A3B] rounded' : 'accent-[#215568] rounded'}`}
                      />
                      <span className="leading-relaxed">
                        <strong>{isHi ? 'वैकल्पिक — WhatsApp/SMS सूचनाएँ: ' : 'Optional — WhatsApp / SMS Updates: '}</strong>
                        {isHi
                          ? 'प्रवेश अनुवर्ती सूचनाएँ, तिथियाँ और परिसर भ्रमण संदेश मेरे नंबर पर WhatsApp/SMS द्वारा भेजे जा सकते हैं (कभी भी वापस लिया जा सकता है)।'
                          : 'Send admission follow-ups, dates, and campus visit updates to my number via WhatsApp/SMS. Optional and withdrawable anytime.'}
                      </span>
                    </label>

                    <p className="text-[11px] opacity-80 border-t border-black/10 pt-2">
                      {isHi
                        ? 'छात्र फ़ोटो/मीडिया: प्रवेश के बाद भी किसी छात्र की वास्तविक तस्वीर या वीडियो अलग सत्यापित अभिभावक सहमति के बिना प्रकाशित नहीं किए जाते।'
                        : 'Student photos & media: No real student photograph or video is published without separate verifiable parental consent recorded after admission.'}
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  className={`inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-semibold text-white transition-all whitespace-nowrap shrink-0 min-h-[46px] ${submitBtnClass}`}
                >
                  <span>{isHi ? 'प्रवेश पूछताछ जमा करें' : 'Submit Admission Enquiry'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>

          {/* Right 5 Cols: Digital School OS Portals */}
          <div className="lg:col-span-5 space-y-4">
            <div className={portalWrapperClass}>
              <div className={`space-y-1.5 ${isMotion ? 'pb-4 border-b border-white/10' : ''}`}>
                <p className={isMotion ? 'font-mono-tabular text-xs font-medium text-[#E4BE54]' : 'text-xs font-bold text-[#215568]'}>
                  {isHi ? 'अभिभावक सेवाएँ एवं परिसर मार्गदर्शन' : 'Family Resources & Campus Visits'}
                </p>
                <h3 className={isMotion ? 'font-tech-display text-2xl font-bold text-white leading-tight tracking-[-0.02em]' : 'font-display text-xl font-extrabold text-[#1A2E4C]'}>
                  {isHi ? 'परिवार पोर्टल एवं प्रवेश सहायता' : 'Connect With St. Xavier’s Korba'}
                </h3>
              </div>

              <div className={isMotion ? 'divide-y divide-white/10' : 'space-y-3'}>
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('parent_portal')}
                  className={
                    isMotion
                      ? 'w-full text-left py-4 flex items-start justify-between gap-3 group hover:bg-white/5 rounded-xl -mx-2 px-2 transition-colors'
                      : 'w-full text-left p-4 rounded-2xl bg-[#F4F9FD] hover:bg-[#E7F3FB] border border-[#DFECF6] transition-colors flex items-start justify-between gap-3 group'
                  }
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={
                        isMotion
                          ? 'w-9 h-9 rounded-lg bg-[#0D6A3B]/60 border border-[#18A058]/40 text-[#E4BE54] flex items-center justify-center shrink-0 mt-0.5'
                          : 'w-10 h-10 rounded-xl bg-[#DDF2F5] text-[#1A6475] flex items-center justify-center shrink-0'
                      }
                    >
                      <Users className="w-4 h-4" />
                    </span>
                    <div>
                      <p className={isMotion ? 'font-tech-display text-base font-bold text-white leading-snug' : 'text-sm font-extrabold text-[#1A2E4C]'}>
                        {isHi ? 'अभिभावक एवं छात्र पोर्टल' : 'Parent & Student Portal'}
                      </p>
                      <p className={`text-xs mt-0.5 leading-relaxed ${isMotion ? 'font-dm text-emerald-100/75' : 'text-[#526B84]'}`}>
                        {isMotion
                          ? isHi
                            ? 'Google, फ़ोन या विद्यार्थी ID से लॉगिन'
                            : 'Attendance, receipts & circulars.'
                          : isHi
                            ? 'दैनिक गृहकार्य, परीक्षा समय-सारणी और आधिकारिक परिपत्र देखें — Google या पंजीकृत मोबाइल / विद्यार्थी ID से जुड़ें।'
                            : 'Access attendance, homework, fee receipts & circulars — link via Google Sign-In, Registered Phone, or Student ID.'}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className={`w-4 h-4 shrink-0 mt-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${isMotion ? 'text-[#E4BE54]' : 'text-[#215568]'}`} />
                </button>

                <a
                  href={`tel:+91${(state.config.phone || '8602000199').replace(/\D/g, '').slice(-10)}`}
                  className={
                    isMotion
                      ? 'w-full text-left py-4 flex items-start justify-between gap-3 group hover:bg-white/5 rounded-xl -mx-2 px-2 transition-colors'
                      : 'w-full text-left p-4 rounded-2xl bg-[#FFFBF2] hover:bg-[#FCECD7]/70 border border-[#F5E4C8] transition-colors flex items-start justify-between gap-3 group'
                  }
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={
                        isMotion
                          ? 'w-9 h-9 rounded-lg bg-[#0D6A3B]/60 border border-[#18A058]/40 text-[#E4BE54] flex items-center justify-center shrink-0 mt-0.5'
                          : 'w-10 h-10 rounded-xl bg-[#FCECD7] text-[#B45309] flex items-center justify-center shrink-0'
                      }
                    >
                      <Phone className="w-4 h-4" />
                    </span>
                    <div>
                      <p className={isMotion ? 'font-tech-display text-base font-bold text-white leading-snug' : 'text-sm font-extrabold text-[#1A2E4C]'}>
                        {isHi ? 'प्रवेश परामर्श व परिसर भ्रमण' : 'Book a Campus Tour'}
                      </p>
                      <p className={`text-xs mt-0.5 leading-relaxed ${isMotion ? 'font-dm text-emerald-100/75' : 'text-[#526B84]'}`}>
                        {isMotion
                          ? isHi
                            ? `${campusFacts.labsCount} लैब · ${campusFacts.libraryAreaSqm} वर्ग मी. पुस्तकालय · खेल मैदान`
                            : `${campusFacts.labsCount} labs · ${campusFacts.libraryAreaSqm} m² library · turf.`
                          : isHi
                            ? `सोमवार–शनिवार ${campusFacts.labsCount} विज्ञान लैब, ${campusFacts.libraryAreaSqm} वर्ग मी. पुस्तकालय व कक्षाओं के भ्रमण हेतु कॉल करें।`
                            : `Visit I.T.I. Rampur, Korba to tour our ${campusFacts.labsCount} science labs, ${campusFacts.libraryAreaSqm} sq.m. library & sports grounds.`}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className={`w-4 h-4 shrink-0 mt-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${isMotion ? 'text-[#E4BE54]' : 'text-[#B45309]'}`} />
                </a>

                <div
                  className={
                    isMotion
                      ? 'w-full text-left pt-4 flex items-start gap-3'
                      : 'w-full text-left p-4 rounded-2xl bg-[#F6F9F7] border border-[#DCE7E0] flex items-start gap-3'
                  }
                >
                  <span
                    className={
                      isMotion
                        ? 'w-9 h-9 rounded-lg bg-white/8 border border-white/15 text-emerald-200 flex items-center justify-center shrink-0 mt-0.5'
                        : 'w-10 h-10 rounded-xl bg-[#E3F1E9] text-[#0D4D3B] flex items-center justify-center shrink-0'
                    }
                  >
                    <MapPin className="w-4 h-4" />
                  </span>
                  <div className="space-y-1">
                    <p className={isMotion ? 'font-tech-display text-base font-bold text-white leading-snug' : 'text-sm font-extrabold text-[#1A2E4C] flex items-center gap-1.5'}>
                      <span>{isHi ? 'सीबीएसई संबद्धता एवं परिसर पता' : 'CBSE Affiliation & Campus Desk'}</span>
                    </p>
                    <p className={`text-xs leading-relaxed ${isMotion ? 'font-dm text-emerald-100/75' : 'text-[#526B84]'}`}>
                      {isMotion
                        ? isHi
                          ? `CBSE ${campusFacts.cbseAffiliationNo} · कोड ${campusFacts.schoolCode} · स्था. ${campusFacts.foundedYear}`
                          : `CBSE ${campusFacts.cbseAffiliationNo} · Code ${campusFacts.schoolCode} · Est. ${campusFacts.foundedYear}`
                        : isHi
                          ? `संबद्धता क्र. ${campusFacts.cbseAffiliationNo} · विद्यालय कोड ${campusFacts.schoolCode} · नर्सरी से कक्षा XII (स्था. ${campusFacts.foundedYear})।`
                          : `Affiliation No. ${campusFacts.cbseAffiliationNo} · School Code ${campusFacts.schoolCode} · Nursery through Class XII (Est. ${campusFacts.foundedYear}).`}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
