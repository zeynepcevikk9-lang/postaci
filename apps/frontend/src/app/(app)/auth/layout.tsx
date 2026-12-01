import { getT } from '@gitroom/react/translation/get.translation.service.backend';

export const dynamic = 'force-dynamic';
import { ReactNode } from 'react';
import loadDynamic from 'next/dynamic';
import { AttributionComponent } from '@gitroom/frontend/components/auth/attribution.component';
import { MantineWrapper } from '@gitroom/react/helpers/mantine.wrapper';
import { Toaster } from '@gitroom/react/toaster/toaster';
import './auth.turkuaz.scss';
const ReturnUrlComponent = loadDynamic(() => import('./return.url.component'));

// Postacı: giriş ve kayıt sayfalarının yeni tasarımı (Turkuaz palet). Solda form, sağda ürün vaadi.
// Sağdaki kart örnek gösterimdir, gerçek veri değildir.
export default async function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  const t = await getT();

  const rows: [string, string, string, string][] = [
    [
      t('auth_demo_post_1', 'Yeni sezon gömlekleri'),
      'Instagram',
      t('auth_status_published', 'Yayında'),
      'bg-[#DDF5E7] text-[#0F7B3E]',
    ],
    [
      t('auth_demo_post_2', 'Öğretmenler Günü paylaşımı'),
      'Facebook',
      t('auth_status_approval', 'Onayda'),
      'bg-[#FFF0CC] text-[#8A5A00]',
    ],
    [
      t('auth_demo_post_3', 'Yoga grubu duyurusu'),
      'TikTok',
      t('auth_status_draft', 'Taslak'),
      'bg-[#ECEAF0] text-[#5A5668]',
    ],
  ];

  return (
    <MantineWrapper>
      <Toaster />
      <div className="auth-turkuaz flex min-h-screen w-screen bg-newBgColor text-newTextColor">
        <ReturnUrlComponent />
        <AttributionComponent />
        <div className="flex flex-col flex-1 lg:flex-none lg:w-[620px] bg-newBgColorInner px-[24px] py-[48px] lg:px-[72px]">
          <div className="w-full max-w-[476px] mx-auto my-auto flex flex-col gap-[26px]">
            <div className="flex items-center gap-[10px]">
              <div
                className="w-[36px] h-[36px] rounded-[11px] bg-[#0A7F72] flex items-center justify-center"
                aria-hidden="true"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5 12.5l4.5 4.5L19 7.5"
                    stroke="#fff"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <span className="auth-display text-[26px] font-[700] leading-none">
                Postacı
              </span>
            </div>
            <div className="flex">{children}</div>
          </div>
        </div>

        <div className="hidden lg:flex flex-1 relative overflow-hidden bg-[#0A7F72] flex-col justify-center gap-[44px] px-[80px] py-[64px]">
          <div
            className="absolute -top-[150px] right-[-60px] w-[420px] h-[420px] rounded-full bg-[#12B5A3] opacity-55"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-[110px] -left-[70px] w-[220px] h-[220px] rounded-full bg-[#FFB224]"
            aria-hidden="true"
          />
          <div className="relative self-start rounded-full bg-[#FFB224] px-[14px] py-[7px] text-[13px] font-[700] text-[#0B2527]">
            {t('auth_pill', 'Ajanslar için sosyal medya planlama')}
          </div>
          <h2 className="auth-display relative text-[64px] leading-[68px] font-[700] text-white tracking-[-0.02em]">
            {t('auth_side_step_1', 'Hazırla.')}
            <br />
            {t('auth_side_step_2', 'Onaya gönder.')}
            <br />
            {t('auth_side_step_3', 'Yayınla.')}
          </h2>
          <div className="relative w-full max-w-[520px] flex flex-col gap-[16px] rounded-[24px] bg-white p-[26px] text-[#0B2527] shadow-[0_18px_40px_-8px_rgba(0,0,0,0.25)]">
            <div className="auth-display text-[18px] font-[600]">
              {t('auth_demo_title', 'Bu hafta · 3 gönderi')}
            </div>
            {rows.map(([title, network, status, chip]) => (
              <div key={title} className="flex items-center gap-[12px]">
                <div className="w-[44px] h-[44px] rounded-[12px] bg-[#EEF9F6] flex-none" />
                <div className="flex-1 min-w-0">
                  <div className="text-[15px] font-[600] truncate">{title}</div>
                  <div className="text-[13px] text-[#55726F]">{network}</div>
                </div>
                <div
                  className={`rounded-full px-[12px] py-[6px] text-[12px] font-[700] ${chip}`}
                >
                  {status}
                </div>
              </div>
            ))}
            <div className="text-[12px] text-[#55726F]">
              {t('auth_demo_note', 'Örnek gösterim')}
            </div>
          </div>
        </div>
      </div>
    </MantineWrapper>
  );
}
