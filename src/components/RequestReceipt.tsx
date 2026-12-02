import { useEffect, useId, useRef } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';

interface RequestReceiptProps {
  kind: 'booking' | 'contact';
  reference: string;
  onClose: () => void;
}

export function RequestReceipt({ kind, reference, onClose }: RequestReceiptProps) {
  const { lang } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const isBooking = kind === 'booking';

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-[#E5E5E5] bg-white p-7 text-center text-[#0A0A0A] shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm sm:p-10"
    >
      <CheckCircle2 size={40} className="mx-auto text-[#7C3AED]" aria-hidden="true" />
      <h2 id={titleId} className="mt-5 font-condensed text-3xl font-extrabold uppercase leading-tight">
        {lang === 'vi'
          ? (isBooking ? 'Cảm ơn bạn đã gửi yêu cầu đặt lịch' : 'Cảm ơn bạn đã liên hệ với Spark')
          : (isBooking ? 'Thank you for your booking request' : 'Thank you for contacting Spark')}
      </h2>
      <p id={descriptionId} className="mt-3 text-sm leading-relaxed text-[#555555]">
        {lang === 'vi'
          ? (isBooking
            ? 'Bạn có thể lưu mã bên dưới để tiện trao đổi với Spark về yêu cầu và thời gian mong muốn.'
            : 'Bạn có thể lưu mã bên dưới để đối chiếu khi trao đổi với đội ngũ Spark về nội dung đã gửi.')
          : (isBooking
            ? 'Save the reference below so you can quote it when discussing your request and preferred time with Spark.'
            : 'Save the reference below so you can quote it when following up with Spark about your inquiry.')}
      </p>
      <p className="mt-5 text-xs text-[#555555]">
        {lang === 'vi' ? 'Mã yêu cầu' : 'Request ID'}
        <span className="mt-1 block select-all font-mono font-bold tracking-wider text-[#6D28D9]">{reference}</span>
      </p>
      <button
        type="button"
        onClick={onClose}
        className="mt-6 rounded-full bg-[#0A0A0A] px-8 py-3 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-[#7C3AED]"
      >
        {lang === 'vi' ? 'Đóng' : 'Close'}
      </button>
    </dialog>
  );
}
