'use client';

// Postacı: herkese açık bio link sayfasının düğmeleri. Tıklama sayacı arka planda
// gönderilir; sayaç hata verse bile ziyaretçi bağlantıya gider.

import { FC, useCallback } from 'react';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';

export interface PublicBioLink {
  id: string;
  title: string;
  url: string;
}

export const BioPublicLinks: FC<{ links: PublicBioLink[]; color: string }> = ({
  links,
  color,
}) => {
  const fetch = useFetch();

  const count = useCallback(
    (id: string) => () => {
      fetch(`/public/bio/click/${id}`, { method: 'POST' }).catch(() => {});
    },
    []
  );

  return (
    <div className="flex flex-col gap-[12px] w-full">
      {links.map((link) => (
        <a
          key={link.id}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          onClick={count(link.id)}
          style={{ backgroundColor: color }}
          className="block w-full text-center text-white text-[16px] font-[600] rounded-[12px] px-[16px] py-[14px] break-words hover:opacity-90"
        >
          {link.title}
        </a>
      ))}
    </div>
  );
};
