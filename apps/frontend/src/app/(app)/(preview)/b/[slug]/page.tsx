// Postacı: herkese açık bio link sayfası. Giriş gerekmez; yalnızca yayındaki sayfa görünür.
import { internalFetch } from '@gitroom/helpers/utils/internal.fetch';
export const dynamic = 'force-dynamic';
import { Metadata } from 'next';
import { getT } from '@gitroom/react/translation/get.translation.service.backend';
import { BioPublicLinks } from '@gitroom/frontend/components/bio/bio.public.client';

export const metadata: Metadata = {
  title: 'Bio link',
  description: '',
  robots: { index: true, follow: true },
};

const DEFAULT_COLOR = '#0B7A75';

export default async function BioPage(props: {
  params: Promise<{
    slug: string;
  }>;
}) {
  const { slug } = await props.params;
  const t = await getT();
  const response = await internalFetch(
    `/public/bio/${encodeURIComponent(slug)}`
  );

  if (!response.ok) {
    return (
      <div className="bg-newBgColor text-newTextColor fixed start-0 top-0 w-full h-full flex justify-center items-center text-[20px] px-[20px] text-center">
        {t('bio_not_found', 'This page does not exist')}
      </div>
    );
  }

  const page = await response.json();

  return (
    <div className="bg-newBgColor text-newTextColor min-h-screen">
      <div className="mx-auto w-full max-w-[520px] px-[20px] py-[40px] flex flex-col items-center gap-[24px]">
        <div className="flex flex-col items-center gap-[12px] text-center">
          {!!page.avatar && (
            <img
              src={page.avatar}
              alt=""
              className="w-[96px] h-[96px] rounded-full object-cover"
            />
          )}
          <h1 className="text-[24px] font-[700] break-words">{page.title}</h1>
          {!!page.description && (
            <p className="text-[15px] text-textItemBlur whitespace-pre-line break-words">
              {page.description}
            </p>
          )}
        </div>
        <BioPublicLinks
          links={page.links}
          color={page.color || DEFAULT_COLOR}
        />
      </div>
    </div>
  );
}
