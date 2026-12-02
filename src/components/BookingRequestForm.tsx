import type { FormEvent } from 'react';
import type { BookingServiceType } from '@/lib/BookingContext';
import type { Lang } from '@/lib/LanguageContext';
import { requestErrorText, type useRequestSubmission } from '@/lib/requestSubmission';

type Option = readonly [vi: string, en: string];
type ChoiceField = readonly [name: string, label: Option, options: readonly Option[]];

const bookingChoices: Record<BookingServiceType, readonly ChoiceField[]> = {
  recording: [
    ['focus', ['Dịch vụ thu âm & sản xuất', 'Recording & production service'], [
      ['Thu âm', 'Recording'], ['Sản xuất âm nhạc', 'Music Production'],
      ['Mix & Master', 'Mix & Master'], ['Full Production', 'Full Production'],
    ]],
    ['duration', ['Thời lượng', 'Duration'], [
      ['2 giờ', '2 hours'], ['4 giờ (nửa ngày)', '4 hours (half day)'], ['8 giờ (cả ngày)', '8 hours (full day)'],
    ]],
    ['people', ['Số người tham gia', 'Number of participants'], [
      ['1', '1'], ['2', '2'], ['3–5', '3–5'], ['6+ (ban nhạc)', '6+ (band)'],
    ]],
  ],
  piano: [
    ['focus', ['Hình thức đăng ký', 'Enrollment option'], [
      ['Học thử Piano', 'Piano trial lesson'], ['Đăng ký khóa Piano', 'Enroll in a piano course'],
    ]],
    ['experience', ['Trình độ hiện tại', 'Current experience'], [
      ['Người mới bắt đầu', 'Beginner'], ['Trung cấp (đã biết chơi)', 'Intermediate'],
      ['Nâng cao / chuyên nghiệp', 'Advanced / professional'],
    ]],
  ],
  vocal: [
    ['focus', ['Hình thức đăng ký', 'Session type'], [
      ['Thử giọng', 'Voice audition'], ['Học thanh nhạc', 'Vocal lessons'],
    ]],
  ],
  guitar: [
    ['focus', ['Loại đàn guitar', 'Guitar type'], [
      ['Acoustic Guitar', 'Acoustic Guitar'], ['Electric Guitar', 'Electric Guitar'], ['Classical Guitar', 'Classical Guitar'],
    ]],
    ['experience', ['Trình độ hiện tại', 'Current experience'], [
      ['Chưa từng chơi đàn', 'Absolute beginner'], ['Đã tự học đệm hát', 'Self-taught / chords'],
      ['Lead / Solo ngẫu hứng', 'Lead / improvisation'],
    ]],
  ],
  producer: [
    ['focus', ['Mục tiêu học tập', 'Learning goal'], [
      ['Hoàn thiện track đầu tay', 'Finish your first track'], ['Sound Design & Beatmaking', 'Sound Design & Beatmaking'],
      ['Trở thành Music Producer độc lập', 'Become an independent music producer'],
    ]],
    ['experience', ['Kinh nghiệm sản xuất', 'Production experience'], [
      ['Người mới bắt đầu', 'Beginner'], ['Đã tự làm beat / demo', 'Self-taught / demo maker'],
      ['Muốn chuyên nghiệp hóa', 'Advanced aspiring producer'],
    ]],
  ],
  mixmaster: [
    ['focus', ['Mục tiêu học tập', 'Learning goal'], [
      ['Làm chủ mixing & không gian', 'Mixing & spatial depth'], ['Mastering tiêu chuẩn phát hành', 'Release-ready mastering'],
      ['Toàn diện Mix & Master', 'Complete Mix & Master'],
    ]],
    ['experience', ['Kinh nghiệm mix & master', 'Mix & master experience'], [
      ['Mới tìm hiểu âm học', 'Beginner / audio basics'], ['Đã tự mix demo', 'Self-taught mixing'],
      ['Producer / kỹ thuật viên', 'Producer / audio engineer'],
    ]],
  ],
};

const timeSlots = ['09:00 - 11:00', '14:00 - 16:00', '16:30 - 18:30', '19:00 - 21:00'];
const inputClass = 'w-full rounded-md border border-[#D1D1D6] bg-white px-3 py-2.5 text-sm text-[#0A0A0A] focus:border-[#7C3AED] focus:outline-none';
const labelClass = 'mb-2 block font-mono text-xs font-semibold text-[#4A4A4A]';

function getBookingDates(lang: Lang) {
  const today = Date.now() + 7 * 60 * 60 * 1000;
  const format = new Intl.DateTimeFormat(lang === 'vi' ? 'vi-VN' : 'en', {
    weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC',
  });
  return Array.from({ length: 14 }, (_, index) => {
    const date = new Date(today + (index + 1) * 24 * 60 * 60 * 1000);
    return { value: date.toISOString().slice(0, 10), label: format.format(date) };
  });
}

interface BookingRequestFormProps {
  lang: Lang;
  service: BookingServiceType;
  services: readonly { id: BookingServiceType; titleVi: string; titleEn: string }[];
  onServiceChange: (service: BookingServiceType) => void;
  submission: ReturnType<typeof useRequestSubmission>;
}

export function BookingRequestForm({ lang, service, services, onServiceChange, submission }: BookingRequestFormProps) {
  const { submit, reference, isSubmitting, submitError } = submission;
  const vi = lang === 'vi';
  const languageIndex = vi ? 0 : 1;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (reference) return;
    const fields: Record<string, string> = {};
    for (const [key, value] of new FormData(event.currentTarget)) fields[key] = String(value);
    void submit(fields);
  }

  return (
    <form className="mx-auto max-w-3xl" onSubmit={handleSubmit} aria-busy={isSubmitting}>
      <h2 id="spark-booking-title" className="font-condensed text-3xl font-extrabold uppercase md:text-5xl">
        {vi ? 'Yêu cầu đặt lịch' : 'Booking request'}
      </h2>
      <p className="mb-7 mt-2 text-sm leading-relaxed text-[#555555]">
        {vi ? 'Chọn dịch vụ và thời gian mong muốn. Spark sẽ liên hệ để xác nhận lịch.' : 'Choose a service and your preferred time. Spark will contact you to confirm the appointment.'}
      </p>
      <fieldset className="space-y-6" disabled={isSubmitting || Boolean(reference)}>
        <label className={labelClass}>
          {vi ? 'Loại yêu cầu' : 'Request type'}
          <select
            className={`mt-2 ${inputClass}`}
            name="service"
            value={service}
            onChange={(event) => onServiceChange(event.target.value as BookingServiceType)}
          >
            {services.map((item) => (
              <option key={item.id} value={item.id}>{vi ? item.titleVi : item.titleEn}</option>
            ))}
          </select>
        </label>
        <div key={service} className="grid gap-4 sm:grid-cols-2">
          {bookingChoices[service].map(([name, label, options]) => (
            <label className={labelClass} key={name}>
              {label[languageIndex]}
              <select className={`mt-2 ${inputClass}`} name={name} required>
                {options.map((option) => <option key={option[0]} value={option[0]}>{option[languageIndex]}</option>)}
              </select>
            </label>
          ))}
          {service === 'vocal' && (
            <label className={labelClass}>
              {vi ? 'Liên kết bản thu mẫu (không bắt buộc)' : 'Vocal sample link (optional)'}
              <input
                className={`mt-2 ${inputClass}`}
                name="sampleLink"
                type="url"
                pattern="https?://.+"
                maxLength={2048}
                placeholder="https://"
                title={vi ? 'Nhập liên kết bắt đầu bằng https:// hoặc http://' : 'Enter a link starting with https:// or http://'}
              />
              <span className="mt-1.5 block font-sans text-xs font-normal text-[#555555]">
                {vi ? 'Dùng liên kết mà đội ngũ Spark có quyền mở.' : 'Use a link the Spark team can open.'}
              </span>
            </label>
          )}
        </div>
        <div className="grid gap-4 border-t border-[#E5E5E5] pt-6 sm:grid-cols-2">
          <label className={labelClass}>
            {vi ? 'Ngày mong muốn *' : 'Preferred date *'}
            <select className={`mt-2 ${inputClass}`} name="date" required defaultValue="">
              <option value="" disabled>{vi ? 'Chọn ngày' : 'Choose a date'}</option>
              {getBookingDates(lang).map((date) => <option key={date.value} value={date.value}>{date.label}</option>)}
            </select>
          </label>
          <label className={labelClass}>
            {vi ? 'Khung giờ mong muốn (giờ Việt Nam) *' : 'Preferred time (Vietnam time) *'}
            <select className={`mt-2 ${inputClass}`} name="time" required defaultValue="">
              <option value="" disabled>{vi ? 'Chọn khung giờ' : 'Choose a time'}</option>
              {timeSlots.map((time) => <option key={time}>{time}</option>)}
            </select>
          </label>
          <label className={labelClass}>
            {vi ? 'Họ và tên *' : 'Full name *'}
            <input className={`mt-2 ${inputClass}`} name="name" autoComplete="name" required maxLength={200} />
          </label>
          <label className={labelClass}>
            Email *
            <input className={`mt-2 ${inputClass}`} type="email" name="email" autoComplete="email" required maxLength={254} />
          </label>
          <label className={labelClass}>
            {vi ? 'Số điện thoại *' : 'Phone number *'}
            <input className={`mt-2 ${inputClass}`} type="tel" name="phone" autoComplete="tel" required maxLength={40} />
          </label>
          <label className={labelClass}>
            {vi ? 'Độ tuổi / năm sinh' : 'Age / birth year'}
            <input className={`mt-2 ${inputClass}`} name="age" inputMode="numeric" maxLength={12} />
          </label>
        </div>
        <label className={labelClass}>
          {vi ? 'Ghi chú dự án hoặc mục tiêu' : 'Project notes or goals'}
          <textarea className={`mt-2 ${inputClass}`} name="message" rows={3} maxLength={5000} />
        </label>
        {submitError && <p role="alert" className="text-sm text-red-700">{requestErrorText(submitError, lang)}</p>}
        <button
          type="submit"
          className="w-full rounded-full bg-[#0A0A0A] px-8 py-3.5 font-condensed text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-[#7C3AED] disabled:opacity-60 sm:w-auto"
        >
          {isSubmitting ? (vi ? 'Đang gửi…' : 'Sending…') : (vi ? 'Gửi yêu cầu đặt lịch →' : 'Send booking request →')}
        </button>
      </fieldset>
    </form>
  );
}
