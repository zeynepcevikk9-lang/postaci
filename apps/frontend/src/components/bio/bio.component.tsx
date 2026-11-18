'use client';

// Postacı: Bio link. Sosyal medya profiline konan tek bağlantı; ziyaretçi /b/<adres>
// sayfasında başlığı, açıklamayı ve bağlantı düğmelerini görür. Her bağlantının
// tıklanma sayısı burada görünür.

import { FC, useCallback, useEffect, useState } from 'react';
import useSWR from 'swr';
import copy from 'copy-to-clipboard';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { Button } from '@gitroom/react/form/button';
import { useToaster } from '@gitroom/react/toaster/toaster';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { deleteDialog } from '@gitroom/react/helpers/delete.dialog';
import { showMediaBox } from '@gitroom/frontend/components/media/media.component';

interface BioLink {
  id?: string;
  title: string;
  url: string;
  clicks?: number;
}

interface BioPage {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  avatar: string | null;
  color: string | null;
  published: boolean;
  links: BioLink[];
}

const DEFAULT_COLOR = '#0B7A75';
const MAX_LINKS = 30;

const fieldClass =
  'w-full h-[42px] bg-newBgColor border border-newTableBorder rounded-[8px] px-[12px] text-[14px] text-newTextColor outline-none';

const useBioPages = () => {
  const fetch = useFetch();
  const load = useCallback(async () => {
    const response = await fetch('/bio');
    return response.ok ? response.json() : [];
  }, []);
  return useSWR<BioPage[]>('/bio', load, { revalidateOnFocus: false });
};

const publicLink = (slug: string) => `${window.location.origin}/b/${slug}`;

export const BioComponent: FC = () => {
  const t = useT();
  const fetch = useFetch();
  const toast = useToaster();
  const { data, mutate } = useBioPages();

  // null: henüz seçilmedi, 'new': yeni sayfa, aksi halde sayfa kimliği
  const [selected, setSelected] = useState<string | null>(null);
  const [slug, setSlug] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [avatar, setAvatar] = useState('');
  const [color, setColor] = useState(DEFAULT_COLOR);
  const [published, setPublished] = useState(false);
  const [links, setLinks] = useState<BioLink[]>([]);
  const [saving, setSaving] = useState(false);

  const fill = useCallback((page: BioPage | null) => {
    setSlug(page?.slug || '');
    setTitle(page?.title || '');
    setDescription(page?.description || '');
    setAvatar(page?.avatar || '');
    setColor(page?.color || DEFAULT_COLOR);
    setPublished(!!page?.published);
    setLinks(page?.links?.map((link) => ({ ...link })) || []);
  }, []);

  // Liste ilk geldiğinde ilk sayfayı aç; hiç sayfa yoksa boş form göster
  useEffect(() => {
    if (!data || selected !== null) {
      return;
    }
    if (data.length) {
      setSelected(data[0].id);
      fill(data[0]);
    } else {
      setSelected('new');
      fill(null);
    }
  }, [data, selected]);

  const open = useCallback(
    (page: BioPage) => () => {
      setSelected(page.id);
      fill(page);
    },
    []
  );

  const startNew = useCallback(() => {
    setSelected('new');
    fill(null);
  }, []);

  const pickAvatar = useCallback(() => {
    showMediaBox((media) => {
      setAvatar(media.path);
    });
  }, []);

  const updateLink = useCallback(
    (index: number, field: 'title' | 'url', value: string) => {
      setLinks((current) =>
        current.map((link, i) => (i === index ? { ...link, [field]: value } : link))
      );
    },
    []
  );

  const moveLink = useCallback((index: number, direction: -1 | 1) => {
    setLinks((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) {
        return current;
      }
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }, []);

  const removeLink = useCallback((index: number) => {
    setLinks((current) => current.filter((_, i) => i !== index));
  }, []);

  const addLink = useCallback(() => {
    setLinks((current) =>
      current.length >= MAX_LINKS
        ? current
        : [...current, { title: '', url: 'https://' }]
    );
  }, []);

  const errorMessage = useCallback(
    async (response: Response) => {
      let message = t('bio_save_failed', 'The page could not be saved');
      try {
        const body = await response.json();
        if (Array.isArray(body?.message) && body.message.length) {
          message = body.message[0];
        } else if (typeof body?.message === 'string') {
          message = body.message;
        }
      } catch (err) {
        // gövde okunamadı, genel mesaj kalır
      }
      return message;
    },
    []
  );

  const save = useCallback(async () => {
    setSaving(true);
    try {
      const isNew = selected === 'new';
      const response = await fetch(isNew ? '/bio' : `/bio/${selected}`, {
        method: isNew ? 'POST' : 'PUT',
        body: JSON.stringify({
          slug: slug.trim().toLowerCase(),
          title: title.trim(),
          description: description.trim(),
          avatar,
          color,
          published,
          links: links.map((link) => ({
            ...(link.id ? { id: link.id } : {}),
            title: link.title,
            url: link.url,
          })),
        }),
      });
      if (!response.ok) {
        toast.show(await errorMessage(response), 'warning');
        return;
      }
      const saved: BioPage = await response.json();
      await mutate();
      setSelected(saved.id);
      fill(saved);
      toast.show(t('bio_saved', 'Page saved'), 'success');
    } finally {
      setSaving(false);
    }
  }, [selected, slug, title, description, avatar, color, published, links]);

  const remove = useCallback(async () => {
    if (
      selected === null ||
      selected === 'new' ||
      !(await deleteDialog(
        t(
          'bio_remove_confirm',
          'The page address will stop working and the link counts will be lost.'
        ),
        t('bio_remove_yes', 'Yes, delete'),
        t('bio_remove_title', 'Delete the bio page?')
      ))
    ) {
      return;
    }
    const response = await fetch(`/bio/${selected}`, { method: 'DELETE' });
    if (!response.ok) {
      toast.show(await errorMessage(response), 'warning');
      return;
    }
    setSelected(null);
    await mutate();
  }, [selected]);

  const copyLink = useCallback(() => {
    copy(publicLink(slug));
    toast.show(
      t('link_copied_to_clipboard', 'Link copied to clipboard'),
      'success'
    );
  }, [slug]);

  const current = data?.find((page) => page.id === selected);

  return (
    <div className="bg-newBgColorInner p-[20px] flex flex-1 flex-col gap-[15px]">
      <div>
        <h3 className="text-[20px] font-[600]">
          {t('bio_title', 'Bio link')}
        </h3>
        <p className="text-[14px] text-textItemBlur mt-[4px]">
          {t(
            'bio_description',
            'One link for your profile bio: your visitors reach all your links from a single page.'
          )}
        </p>
      </div>

      <div className="flex gap-[8px] flex-wrap items-center">
        {data?.map((page) => (
          <button
            key={page.id}
            type="button"
            onClick={open(page)}
            className={`h-[32px] px-[12px] rounded-[8px] text-[13px] border border-newTableBorder cursor-pointer ${
              selected === page.id
                ? 'bg-newBgColor text-newTextColor font-[600]'
                : 'text-textItemBlur'
            }`}
          >
            {page.title}
          </button>
        ))}
        <button
          type="button"
          onClick={startNew}
          className={`h-[32px] px-[12px] rounded-[8px] text-[13px] border border-dashed border-newTableBorder cursor-pointer ${
            selected === 'new'
              ? 'bg-newBgColor text-newTextColor font-[600]'
              : 'text-textItemBlur'
          }`}
        >
          + {t('bio_new', 'New page')}
        </button>
      </div>

      {selected !== null && (
        <div className="flex flex-col gap-[16px] max-w-[640px]">
          <div className="flex flex-col gap-[6px]">
            <label htmlFor="bio-slug" className="text-[14px]">
              {t('bio_slug', 'Page address')}
            </label>
            <div className="flex items-center gap-[8px]">
              <span className="text-[14px] text-textItemBlur whitespace-nowrap">
                {typeof window === 'undefined' ? '' : window.location.host}/b/
              </span>
              <input
                id="bio-slug"
                value={slug}
                onChange={(event) =>
                  setSlug(event.target.value.toLowerCase().replace(/\s+/g, '-'))
                }
                maxLength={40}
                placeholder="butik-adi"
                className={fieldClass}
              />
            </div>
            <span className="text-[12px] text-textItemBlur">
              {t(
                'bio_slug_hint',
                '3-40 characters: lowercase letters, numbers and dashes.'
              )}
            </span>
          </div>

          <div className="flex flex-col gap-[6px]">
            <label htmlFor="bio-title" className="text-[14px]">
              {t('bio_page_title', 'Title')}
            </label>
            <input
              id="bio-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={80}
              className={fieldClass}
            />
          </div>

          <div className="flex flex-col gap-[6px]">
            <label htmlFor="bio-description" className="text-[14px]">
              {t('bio_page_description', 'Short description')}
            </label>
            <textarea
              id="bio-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={300}
              rows={3}
              className="w-full bg-newBgColor border border-newTableBorder rounded-[8px] px-[12px] py-[10px] text-[14px] text-newTextColor outline-none"
            />
          </div>

          <div className="flex flex-col gap-[6px]">
            <span className="text-[14px]">{t('bio_avatar', 'Picture')}</span>
            <div className="flex items-center gap-[10px] flex-wrap">
              {!!avatar && (
                <img
                  src={avatar}
                  alt=""
                  className="w-[56px] h-[56px] rounded-full object-cover border border-newTableBorder"
                />
              )}
              <Button
                secondary={true}
                className="rounded-[8px] border border-newTableBorder"
                onClick={pickAvatar}
              >
                {avatar
                  ? t('bio_avatar_change', 'Change picture')
                  : t('bio_avatar_pick', 'Choose picture')}
              </Button>
              {!!avatar && (
                <Button
                  secondary={true}
                  className="rounded-[8px] border border-newTableBorder"
                  onClick={() => setAvatar('')}
                >
                  {t('remove', 'Remove')}
                </Button>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-[6px]">
            <label htmlFor="bio-color" className="text-[14px]">
              {t('bio_color', 'Button color')}
            </label>
            <input
              id="bio-color"
              type="color"
              value={color}
              onChange={(event) => setColor(event.target.value)}
              className="w-[42px] h-[42px] rounded-[8px] border border-newTableBorder bg-transparent cursor-pointer"
            />
          </div>

          <div className="flex flex-col gap-[8px]">
            <span className="text-[14px]">{t('bio_links', 'Links')}</span>
            {links.map((link, index) => (
              <div
                key={link.id || `new-${index}`}
                className="flex flex-col gap-[8px] bg-newBgColor border border-newTableBorder rounded-[8px] p-[12px]"
              >
                <input
                  value={link.title}
                  onChange={(event) =>
                    updateLink(index, 'title', event.target.value)
                  }
                  maxLength={80}
                  placeholder={t('bio_link_title', 'Button text')}
                  aria-label={t('bio_link_title', 'Button text')}
                  className={fieldClass}
                />
                <input
                  value={link.url}
                  onChange={(event) =>
                    updateLink(index, 'url', event.target.value)
                  }
                  maxLength={2000}
                  placeholder="https://"
                  aria-label={t('bio_link_url', 'Address')}
                  className={fieldClass}
                />
                <div className="flex items-center gap-[12px] text-[13px] text-textItemBlur">
                  {link.id !== undefined && (
                    <span>
                      {t('bio_clicks', '{{count}} clicks', {
                        count: link.clicks || 0,
                      })}
                    </span>
                  )}
                  <span className="flex-1" />
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveLink(index, -1)}
                    aria-label={t('bio_move_up', 'Move up')}
                    className="cursor-pointer disabled:opacity-30"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={index === links.length - 1}
                    onClick={() => moveLink(index, 1)}
                    aria-label={t('bio_move_down', 'Move down')}
                    className="cursor-pointer disabled:opacity-30"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => removeLink(index)}
                    className="cursor-pointer hover:text-red-500"
                  >
                    {t('delete', 'Delete')}
                  </button>
                </div>
              </div>
            ))}
            <div>
              <Button
                secondary={true}
                className="rounded-[8px] border border-newTableBorder"
                onClick={addLink}
                disabled={links.length >= MAX_LINKS}
              >
                + {t('bio_add_link', 'Add link')}
              </Button>
            </div>
          </div>

          <label className="flex items-center gap-[10px] text-[14px] cursor-pointer">
            <input
              type="checkbox"
              checked={published}
              onChange={(event) => setPublished(event.target.checked)}
              className="w-[18px] h-[18px] accent-[#0B7A75]"
            />
            {t('bio_published', 'Publish this page (anyone with the link can see it)')}
          </label>

          <div className="flex items-center gap-[10px] flex-wrap">
            <Button className="rounded-[8px]" loading={saving} onClick={save}>
              {t('save', 'Save')}
            </Button>
            {!!current && (
              <>
                <Button
                  secondary={true}
                  className="rounded-[8px] border border-newTableBorder"
                  onClick={copyLink}
                >
                  {t('bio_copy_link', 'Copy link')}
                </Button>
                <a
                  href={publicLink(current.slug)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[13px] underline text-textItemBlur"
                >
                  {t('bio_open', 'Open page')}
                </a>
                <button
                  type="button"
                  onClick={remove}
                  className="text-[13px] text-textItemBlur hover:text-red-500 cursor-pointer ms-auto"
                >
                  {t('bio_remove', 'Delete page')}
                </button>
              </>
            )}
          </div>
          {!!current && !current.published && (
            <span className="text-[12px] text-textItemBlur">
              {t(
                'bio_unpublished_note',
                'This page is not published yet; the link shows “not found” until you publish it.'
              )}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
