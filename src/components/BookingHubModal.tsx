import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, X } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';
import { useBookingModal, type BookingServiceType } from '@/lib/BookingContext';
import { ASSETS } from '@/lib/data';
import { useRequestSubmission } from '@/lib/requestSubmission';
import { BookingRequestForm } from './BookingRequestForm';
import { RequestReceipt } from './RequestReceipt';

const servicesInfo = [
  {
    id: 'recording' as BookingServiceType,
    num: '01',
    titleVi: 'THU ÂM & SẢN XUẤT',
    titleEn: 'RECORDING & PRODUCTION',
    subVi: 'SPARK STUDIO · THU ÂM, MIX & MASTER, FULL PRODUCTION',
    subEn: 'SPARK STUDIO · RECORDING, MIX & MASTER, FULL PRODUCTION',
    descVi: 'Không gian chuẩn âm học quốc tế, Neve console, micro Neumann M149 và hệ thống giám sát Genelec SAM.',
    descEn: 'Acoustic-treated live rooms, Neve signal paths, Neumann M149 microphones, and Genelec SAM monitoring.',
    image: ASSETS.studioMain,
  },
  {
    id: 'piano' as BookingServiceType,
    num: '02',
    titleVi: 'HỌC PIANO',
    titleEn: 'PIANO LESSONS',
    subVi: 'SPARK ACADEMY · HỌC THỬ HOẶC ĐĂNG KÝ KHÓA HỌC CHÍNH THỨC',
    subEn: 'SPARK ACADEMY · TRIAL LESSON OR FORMAL COURSE ENROLLMENT',
    descVi: 'Đào tạo cảm thụ phím đàn, hòa thanh đương đại và kỹ thuật biểu diễn trên đàn Grand Piano tiêu chuẩn hòa nhạc.',
    descEn: 'Articulate touch, contemporary harmonic reflex, and performance dynamics on concert-grade grand pianos.',
    image: ASSETS.studioAcoustic,
  },
  {
    id: 'vocal' as BookingServiceType,
    num: '03',
    titleVi: 'HỌC THANH NHẠC & THỬ GIỌNG',
    titleEn: 'VOCAL LESSONS & AUDITION',
    subVi: 'THỬ GIỌNG NGHỆ SĨ HOẶC LUYỆN THANH CHUYÊN NGHIỆP',
    subEn: 'ARTIST AUDITION OR PROFESSIONAL VOCAL COACHING',
    descVi: 'Kiểm tra chất giọng trực tiếp trong buồng thu âm, làm chủ kỹ thuật hơi thở và định hình bản sắc giọng độc bản.',
    descEn: 'Studio booth assessment, diaphragmatic breath support, vocal range expansion, and signature timbre development.',
    image: ASSETS.artistMinh,
  },
  {
    id: 'guitar' as BookingServiceType,
    num: '04',
    titleVi: 'HỌC GUITAR',
    titleEn: 'GUITAR LESSONS',
    subVi: 'SPARK ACADEMY · ACOUSTIC, ELECTRIC, CLASSICAL',
    subEn: 'SPARK ACADEMY · ACOUSTIC, ELECTRIC, CLASSICAL',
    descVi: 'Phương pháp fingerstyle, đệm hát đương đại, solo ngẫu hứng và kỹ thuật thu âm guitar chuẩn studio thương mại.',
    descEn: 'Fingerstyle arrangement, contemporary rhythm backing, expressive soloing, and live tracking workflows.',
    image: ASSETS.artistLyra,
  },
  {
    id: 'producer' as BookingServiceType,
    num: '05',
    titleVi: 'HỌC MUSIC PRODUCER',
    titleEn: 'MUSIC PRODUCER PROGRAM',
    subVi: 'SPARK ACADEMY · MUSIC PRODUCER',
    subEn: 'SPARK ACADEMY · MUSIC PRODUCER',
    descVi: 'Học cách biến ý tưởng thành một sản phẩm âm nhạc hoàn chỉnh — từ sáng tạo, arrangement, sound selection đến production.',
    descEn: 'Learn how to turn an idea into a complete music production — from concept and arrangement to sound selection and production.',
    image: ASSETS.studioMain,
  },
  {
    id: 'mixmaster' as BookingServiceType,
    num: '06',
    titleVi: 'HỌC MIX & MASTER',
    titleEn: 'MIX & MASTER PROGRAM',
    subVi: 'SPARK ACADEMY · MIX & MASTER',
    subEn: 'SPARK ACADEMY · MIX & MASTER',
    descVi: 'Làm chủ quá trình hoàn thiện âm thanh — từ mixing, xử lý vocal, dynamics và spatial depth đến mastering.',
    descEn: 'Master the final stages of music production — from balance, processing, space and dynamics to a release-ready master.',
    image: ASSETS.studioMastering,
  },
];


export function BookingHubModal() {
  const { isOpen, activeService, closeBooking } = useBookingModal();
  return isOpen ? <BookingDialog key={activeService ?? 'all'} initialService={activeService} onClose={closeBooking} /> : null;
}

function BookingDialog({ initialService, onClose }: { initialService: BookingServiceType | null; onClose: () => void }) {
  const { lang } = useLanguage();
  const [selectedService, setSelectedService] = useState(initialService);
  const dialog = useRef<HTMLDialogElement>(null);
  const submission = useRequestSubmission('booking');
  const { isSubmitting, reference } = submission;

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  function dismiss() {
    if (!isSubmitting) onClose();
  }

  return (
    <>
      <dialog
        ref={dialog}
        aria-labelledby="spark-booking-title"
        onCancel={(event) => {
          event.preventDefault();
          dismiss();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dismiss();
        }}
        className="m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-6xl overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-0 text-[#0A0A0A] shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-md"
      >
        <div className="flex max-h-[92dvh] flex-col">
          <header className="flex items-center justify-between gap-3 border-b border-[#E5E5E5] bg-[#F6F6F4] px-5 py-4 md:px-10">
            <div className="flex flex-wrap items-center gap-3">
              {selectedService && (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setSelectedService(null)}
                  className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs font-bold uppercase tracking-wider text-[#555555] hover:bg-black/5 disabled:opacity-50"
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  {lang === 'vi' ? 'Quay lại' : 'Back'}
                </button>
              )}
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#7C3AED]">Spark Booking System</span>
            </div>
            <div className="flex items-center gap-3">
              <a href="tel:+84911534666" className="hidden rounded-full border border-[#D9D9D9] bg-white px-3 py-1 font-mono text-[11px] font-bold text-[#555555] sm:inline">
                Hotline · 0911 534 666
              </a>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={dismiss}
                aria-label={lang === 'vi' ? 'Đóng đặt lịch' : 'Close booking'}
                className="rounded-full p-2 text-[#555555] hover:bg-black/5 disabled:opacity-50"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
          </header>
          <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto px-5 py-7 md:px-12 md:py-10">
            {selectedService ? (
              <BookingRequestForm
                lang={lang}
                service={selectedService}
                services={servicesInfo}
                onServiceChange={setSelectedService}
                submission={submission}
              />
            ) : (
              <div className="space-y-12">
                <div className="text-center max-w-2xl mx-auto">
                  <span className="font-condensed text-xs tracking-[0.32em] uppercase text-[#7C3AED] font-bold block mb-4">
                    {lang === 'vi' ? 'HỆ THỐNG ĐẶT LỊCH TRỰC TUYẾN' : 'ONLINE BOOKING CONCIERGE'}
                  </span>
                  <h2 id="spark-booking-title" className="font-condensed font-extrabold text-3xl md:text-6xl uppercase tracking-[-0.015em] text-[#0A0A0A] leading-[0.92]">
                    {lang === 'vi' ? 'ĐẶT LỊCH CÙNG SPARK.' : 'BOOK A SESSION WITH SPARK.'}
                  </h2>
                  <p className="mt-4 font-condensed text-xs md:text-sm text-[#666666] tracking-[0.24em] uppercase font-semibold">
                    {lang === 'vi'
                      ? 'Chọn trải nghiệm bạn muốn bắt đầu cùng Spark.'
                      : 'Choose how you want to start with Spark.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {servicesInfo.map((srv) => (
                    <motion.div
                      key={srv.id}
                      whileHover={{ y: -4 }}
                      transition={{ duration: 0.3 }}
                      className="group relative cursor-pointer overflow-hidden rounded-xl bg-white border border-[#E5E5E5] hover:border-[#7C3AED] transition-all duration-300 p-6 flex flex-col justify-between min-h-[310px] shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_30px_rgba(124,58,237,0.12)]"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedService(srv.id)}
                        aria-label={lang === 'vi' ? srv.titleVi : srv.titleEn}
                        className="absolute inset-0 z-20 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#7C3AED]"
                      />
                      <div className="absolute inset-0 z-0 opacity-10 group-hover:opacity-20 transition-opacity duration-700">
                        <img src={srv.image} alt="" className="w-full h-full object-cover filter contrast-125 group-hover:scale-105 transition-transform duration-700" />
                      </div>

                      <div className="relative z-10 space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono tracking-widest text-[#7C3AED] font-bold">
                            {srv.num}
                          </span>
                          <span className="text-[10px] tracking-[0.22em] uppercase text-[#8E8E93] font-mono font-semibold">
                            AVAILABLE NOW
                          </span>
                        </div>

                        <div>
                          <h3 className="font-condensed text-2xl md:text-3xl font-extrabold tracking-[-0.01em] uppercase text-[#0A0A0A] group-hover:text-[#7C3AED] transition-colors leading-tight">
                            {lang === 'vi' ? srv.titleVi : srv.titleEn}
                          </h3>
                          <p className="mt-1 font-condensed text-[12px] tracking-[0.26em] uppercase text-[#7C3AED] font-bold">
                            {lang === 'vi' ? srv.subVi : srv.subEn}
                          </p>
                        </div>

                        <p className="text-xs text-[#666666] font-normal leading-relaxed max-w-md">
                          {lang === 'vi' ? srv.descVi : srv.descEn}
                        </p>
                      </div>

                      <div className="relative z-10 pt-6 border-t border-[#E5E5E5] flex items-center justify-between font-condensed text-xs tracking-[0.26em] uppercase text-[#0A0A0A] font-bold group-hover:text-[#7C3AED] transition-colors">
                        <span>{lang === 'vi' ? 'BẮT ĐẦU ĐẶT LỊCH' : 'SELECT & PROCEED'}</span>
                        <span className="transition-transform duration-300 group-hover:translate-x-1.5 text-[#7C3AED]">→</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </dialog>
      {reference && <RequestReceipt kind="booking" reference={reference} onClose={onClose} />}
    </>
  );
}
