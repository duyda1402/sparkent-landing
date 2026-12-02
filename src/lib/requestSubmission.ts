import { useRef, useState } from 'react';
import type { BookingServiceType } from './BookingContext';
import type { Lang } from './LanguageContext';

type RequestKind = 'booking' | 'contact';
type RequestFields = Record<string, string>;
type RequestError = 'invalid' | 'unconfirmed';

const bookingServices: Record<BookingServiceType, { label: string; prefix: string }> = {
  recording: { label: 'Thu âm & sản xuất', prefix: 'REC' },
  piano: { label: 'Học Piano', prefix: 'PIA' },
  vocal: { label: 'Học thanh nhạc & thử giọng', prefix: 'VOC' },
  guitar: { label: 'Học Guitar', prefix: 'GUI' },
  producer: { label: 'Học Music Producer', prefix: 'PRD' },
  mixmaster: { label: 'Học Mix & Master', prefix: 'MIX' },
};

const contactAreas: Record<string, string> = {
  STUDIO: 'Spark Studio · Thu âm, sản xuất, media',
  ACADEMY: 'Spark Academy · Đào tạo, phát triển nghệ sĩ',
  LABEL: 'Spark Label · Gửi bản demo, phát hành',
  COLLAB: 'Hợp tác thương hiệu & sáng tạo',
};

// These are the responder IDs and entry keys from each Google Form's pre-filled link.
const forms = {
  booking: {
    id: '1FAIpQLSdOzShM6T1krjhIC-dYHk55g7tlJcOr-MJ9p-swZ_3gGmq2rw',
    entries: {
      reference: 'entry.393833207',
      service: 'entry.1304058699',
      name: 'entry.1999534469',
      email: 'entry.33655560',
      phone: 'entry.186713731',
      slot: 'entry.1823644993',
      details: 'entry.1226520330',
    },
  },
  contact: {
    id: '1FAIpQLSd3tppcm6FvfBR2dReLhPoZybE6BjhO3lFqXI2gY2b0MoKx7Q',
    entries: {
      reference: 'entry.1015340426',
      name: 'entry.486948705',
      email: 'entry.246685119',
      interest: 'entry.1106812714',
      message: 'entry.88586989',
    },
  },
};

function createBookingAnswers(fields: RequestFields, service: string, reference: string) {
  const { entries } = forms.booking;
  const details = [
    ['Hình thức, dịch vụ cụ thể hoặc mục tiêu', fields.focus],
    ['Trình độ hoặc kinh nghiệm', fields.experience],
    ['Thời lượng', fields.duration],
    ['Số người tham gia', fields.people],
    ['Độ tuổi hoặc năm sinh', fields.age],
    ['Liên kết bản thu mẫu', fields.sampleLink],
    ['Ghi chú dự án hoặc mục tiêu', fields.message],
  ].filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`).join('\n');

  return new URLSearchParams({
    [entries.reference]: reference,
    [entries.service]: service,
    [entries.name]: fields.name,
    [entries.email]: fields.email,
    [entries.phone]: fields.phone,
    [entries.slot]: `${fields.date} · ${fields.time} (GMT+7)`,
    [entries.details]: details,
  });
}

function createContactAnswers(fields: RequestFields, interest: string, reference: string) {
  const { entries } = forms.contact;
  return new URLSearchParams({
    [entries.reference]: reference,
    [entries.name]: fields.name,
    [entries.email]: fields.email,
    [entries.interest]: interest,
    [entries.message]: fields.message,
  });
}

export function useRequestSubmission(kind: RequestKind) {
  const [reference, setReference] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<RequestError | null>(null);
  const pending = useRef(false);
  const lastAttempt = useRef<{ key: string; reference: string } | null>(null);

  async function submit(fields: RequestFields) {
    if (pending.current) return;
    setSubmitError(null);
    const values = Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, value.trim()]));
    const service = bookingServices[values.service as BookingServiceType];
    const interest = contactAreas[values.lookingFor];
    const validBooking = service?.prefix && values.phone && values.date && values.time && values.focus;
    const validContact = typeof interest === 'string' && values.message;
    if (!values.name || !values.email || !(kind === 'booking' ? validBooking : validContact)) {
      setSubmitError('invalid');
      return;
    }

    pending.current = true;
    setIsSubmitting(true);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20_000);
    try {
      const key = JSON.stringify(values);
      if (lastAttempt.current?.key !== key) {
        const prefix = kind === 'booking' ? service.prefix : 'LHE';
        const suffix = crypto.randomUUID().replace(/-/g, '').slice(-16).toUpperCase();
        lastAttempt.current = { key, reference: `SPK-${prefix}-${suffix}` };
      }
      const requestReference = lastAttempt.current.reference;
      const answers = kind === 'booking'
        ? createBookingAnswers(values, service.label, requestReference)
        : createContactAnswers(values, interest, requestReference);

      // Google Forms accepts this native form POST. Its cross-origin response is opaque.
      await fetch(`https://docs.google.com/forms/d/e/${forms[kind].id}/formResponse`, {
        method: 'POST',
        mode: 'no-cors',
        credentials: 'omit',
        body: answers,
        signal: controller.signal,
      });
      setReference(requestReference);
    } catch {
      setSubmitError('unconfirmed');
    } finally {
      window.clearTimeout(timeout);
      pending.current = false;
      setIsSubmitting(false);
    }
  }

  function clearReceipt() {
    setReference('');
    lastAttempt.current = null;
  }

  return { submit, reference, clearReceipt, isSubmitting, submitError };
}

export function requestErrorText(error: RequestError, lang: Lang) {
  if (error === 'invalid') {
    return lang === 'vi' ? 'Vui lòng kiểm tra lại các trường bắt buộc.' : 'Please check the required fields.';
  }
  return lang === 'vi'
    ? 'Chưa xác nhận được việc gửi. Vui lòng kiểm tra kết nối hoặc liên hệ info@sparkent.vn.'
    : 'We could not confirm the submission. Please check your connection or contact info@sparkent.vn.';
}
