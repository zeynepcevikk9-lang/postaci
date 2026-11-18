'use client';

// Postacı: yönetim paneli, destek talepleri. Siteden gelen talepler listelenir, yanıtlanır, durumu
// değiştirilir; talep sahibi izin verdiyse sitedeki herkese açık listede gösterilir. Yalnızca süper yönetici.

import { FC, useCallback, useEffect, useState } from 'react';
import useSWR from 'swr';
import clsx from 'clsx';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { useUser } from '@gitroom/frontend/components/layout/user.context';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { useToaster } from '@gitroom/react/toaster/toaster';
import { Button } from '@gitroom/react/form/button';
import { deleteDialog } from '@gitroom/react/helpers/delete.dialog';

type Status = 'WAITING_SUPPORT' | 'WAITING_USER' | 'RESOLVED';

interface TicketRow {
  id: string;
  name: string;
  email: string;
  subject: string;
  category: string;
  status: Status;
  publicConsent: boolean;
  isPublic: boolean;
  createdAt: string;
  lastReplyAt: string;
  _count: { replies: number };
}

interface TicketsResponse {
  total: number;
  rows: TicketRow[];
}

interface Reply {
  id: string;
  author: 'USER' | 'STAFF';
  authorName: string;
  message: string;
  createdAt: string;
}

interface TicketDetail {
  id: string;
  name: string;
  email: string;
  subject: string;
  category: string;
  status: Status;
  publicConsent: boolean;
  isPublic: boolean;
  createdAt: string;
  replies: Reply[];
}

const PAGE_SIZE = 20;

const STATUS: Record<Status, { label: string; tone: string }> = {
  WAITING_SUPPORT: { label: 'Destek yanıtı bekliyor', tone: 'bg-red-500/15 text-red-400' },
  WAITING_USER: { label: 'Kullanıcıdan yanıt bekliyor', tone: 'bg-blue-500/15 text-blue-400' },
  RESOLVED: { label: 'Çözüldü', tone: 'bg-green-500/15 text-green-400' },
};

const useTickets = (params: { page: number; status: string; search: string }) => {
  const fetch = useFetch();
  const query = new URLSearchParams({
    page: String(params.page),
    ...(params.status ? { status: params.status } : {}),
    ...(params.search ? { search: params.search } : {}),
  });
  return useSWR<TicketsResponse>(
    `/admin/support?${query.toString()}`,
    async (url: string) => {
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error('Failed to load tickets');
      }
      return res.json();
    },
    { revalidateOnFocus: false, keepPreviousData: true }
  );
};

const useSummary = () => {
  const fetch = useFetch();
  return useSWR<{ status: Status; count: number }[]>(
    '/admin/support/summary',
    async (url: string) => {
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error('Failed to load summary');
      }
      return res.json();
    },
    { revalidateOnFocus: false }
  );
};

const useTicket = (id: string | null) => {
  const fetch = useFetch();
  return useSWR<TicketDetail>(
    id ? `/admin/support/${id}` : null,
    async (url: string) => {
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error('Failed to load ticket');
      }
      return res.json();
    },
    { revalidateOnFocus: false }
  );
};

const formatDate = (date: string) =>
  new Date(date).toLocaleString('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const fieldClass =
  'h-[38px] bg-newBgColor border border-newTableBorder rounded-[8px] px-[12px] text-[14px] text-newTextColor outline-none';

const StatusBadge: FC<{ status: Status }> = ({ status }) => (
  <span
    className={clsx(
      'px-[8px] py-[2px] rounded-full text-[11px] font-[600] whitespace-nowrap',
      STATUS[status].tone
    )}
  >
    {STATUS[status].label}
  </span>
);

const TicketPanel: FC<{
  id: string;
  onChanged: () => void;
  onDeleted: () => void;
}> = ({ id, onChanged, onDeleted }) => {
  const fetch = useFetch();
  const toast = useToaster();
  const { data, mutate } = useTicket(id);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    setMessage('');
  }, [id]);

  const call = useCallback(
    async (path: string, method: string, body?: unknown) => {
      const response = await fetch(`/admin/support/${id}${path}`, {
        method,
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      if (!response.ok) {
        let text = 'İşlem yapılamadı';
        try {
          const json = await response.json();
          if (typeof json?.message === 'string') {
            text = json.message;
          }
        } catch (err) {
          // gövde okunamadı
        }
        toast.show(text, 'warning');
        return false;
      }
      return true;
    },
    [id]
  );

  const reply = useCallback(async () => {
    if (message.trim().length < 2) {
      return;
    }
    setSending(true);
    try {
      if (await call('/replies', 'POST', { message: message.trim() })) {
        setMessage('');
        await mutate();
        onChanged();
        toast.show('Yanıt gönderildi', 'success');
      }
    } finally {
      setSending(false);
    }
  }, [message, call]);

  const setStatus = useCallback(
    async (status: string) => {
      if (await call('/status', 'POST', { status })) {
        await mutate();
        onChanged();
      }
    },
    [call]
  );

  const setPublic = useCallback(
    async (isPublic: boolean) => {
      if (await call('/public', 'POST', { isPublic })) {
        await mutate();
        onChanged();
      }
    },
    [call]
  );

  const remove = useCallback(async () => {
    if (
      !(await deleteDialog(
        'Talep ve yanıtları silinecek. Sitedeki listeden de kalkar.',
        'Evet, sil',
        'Talep silinsin mi?'
      ))
    ) {
      return;
    }
    if (await call('', 'DELETE')) {
      onDeleted();
    }
  }, [call]);

  if (!data) {
    return <div className="text-textItemBlur text-[14px]">Yükleniyor…</div>;
  }

  return (
    <div className="flex flex-col gap-[14px]">
      <div className="flex flex-col gap-[6px]">
        <div className="flex items-start justify-between gap-[12px] flex-wrap">
          <h3 className="text-[18px] font-[600] break-words">{data.subject}</h3>
          <StatusBadge status={data.status} />
        </div>
        <div className="text-[13px] text-textItemBlur">
          {data.name} · <a className="underline" href={`mailto:${data.email}`}>{data.email}</a> ·{' '}
          {data.category} · {formatDate(data.createdAt)}
        </div>
      </div>

      <div className="flex items-center gap-[10px] flex-wrap">
        <select
          className={fieldClass}
          value={data.status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Durum"
        >
          {(Object.keys(STATUS) as Status[]).map((s) => (
            <option key={s} value={s}>
              {STATUS[s].label}
            </option>
          ))}
        </select>
        <label
          className={clsx(
            'flex items-center gap-[8px] text-[13px]',
            !data.publicConsent && 'opacity-50'
          )}
          title={
            data.publicConsent
              ? ''
              : 'Talep sahibi herkese açık listede yayımlanmasına izin vermedi'
          }
        >
          <input
            type="checkbox"
            checked={data.isPublic}
            disabled={!data.publicConsent}
            onChange={(event) => setPublic(event.target.checked)}
          />
          Sitedeki herkese açık listede göster
        </label>
        <button
          type="button"
          onClick={remove}
          className="ms-auto text-[13px] text-textItemBlur hover:text-red-500 cursor-pointer"
        >
          Sil
        </button>
      </div>
      {data.isPublic && (
        <div className="text-[12px] text-textItemBlur">
          Herkese açık görünümde adı kısaltılır, e-posta ve telefon numaraları gizlenir. Yine de
          yayımlamadan önce metni gözden geçirin.
        </div>
      )}

      <div className="flex flex-col gap-[10px]">
        {data.replies.map((r) => (
          <div
            key={r.id}
            className={clsx(
              'rounded-[10px] border border-newTableBorder p-[12px] max-w-[88%]',
              r.author === 'STAFF' ? 'self-end bg-green-500/10' : 'self-start bg-newBgColor'
            )}
          >
            <div className="text-[12px] text-textItemBlur mb-[4px]">
              {r.authorName} · {formatDate(r.createdAt)}
            </div>
            <div className="text-[14px] whitespace-pre-wrap break-words">{r.message}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-[8px]">
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={4}
          maxLength={4000}
          placeholder="Yanıtınızı yazın. Talep sahibine e-posta gider (e-posta ayarlıysa)."
          className="w-full bg-newBgColor border border-newTableBorder rounded-[8px] px-[12px] py-[10px] text-[14px] text-newTextColor outline-none"
        />
        <div>
          <Button
            className="rounded-[8px]"
            loading={sending}
            disabled={message.trim().length < 2}
            onClick={reply}
          >
            Yanıtla
          </Button>
        </div>
      </div>
    </div>
  );
};

export const AdminSupportComponent: FC = () => {
  const user = useUser();
  const t = useT();
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string | null>(null);

  const { data, mutate } = useTickets({ page, status, search });
  const { data: summary, mutate: mutateSummary } = useSummary();

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const refresh = useCallback(() => {
    mutate();
    mutateSummary();
  }, [mutate, mutateSummary]);

  if (!user?.isSuperAdmin) {
    return <div className="text-[14px]">{t('admin_unauthorized', 'Bu sayfaya erişim yetkiniz yok.')}</div>;
  }

  const total = data?.total || 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const count = (s: Status) => summary?.find((x) => x.status === s)?.count || 0;

  return (
    <div className="flex flex-col gap-[14px]">
      <div>
        <h3 className="text-[20px] font-[600]">Destek talepleri</h3>
        <p className="text-[14px] text-textItemBlur mt-[4px]">
          Siteden gelen talepler. Yanıtladığınızda durum “Kullanıcıdan yanıt bekliyor” olur; kullanıcı
          yazdığında yeniden “Destek yanıtı bekliyor” olur.
        </p>
      </div>

      <div className="flex items-center gap-[8px] flex-wrap">
        <button
          type="button"
          onClick={() => {
            setStatus('');
            setPage(0);
          }}
          className={clsx(
            'h-[32px] px-[12px] rounded-[8px] text-[13px] border border-newTableBorder cursor-pointer',
            status === '' ? 'bg-newBgColor font-[600]' : 'text-textItemBlur'
          )}
        >
          Tümü
        </button>
        {(Object.keys(STATUS) as Status[]).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setStatus(s);
              setPage(0);
            }}
            className={clsx(
              'h-[32px] px-[12px] rounded-[8px] text-[13px] border border-newTableBorder cursor-pointer',
              status === s ? 'bg-newBgColor font-[600]' : 'text-textItemBlur'
            )}
          >
            {STATUS[s].label} ({count(s)})
          </button>
        ))}
        <input
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Konu, ad ya da e-posta ara…"
          className={clsx(fieldClass, 'ms-auto min-w-[240px]')}
        />
      </div>

      <div className="grid grid-cols-[minmax(320px,420px)_1fr] gap-[16px] items-start mobile:grid-cols-1">
        <div className="flex flex-col gap-[8px]">
          {!data && <div className="text-[14px] text-textItemBlur">Yükleniyor…</div>}
          {!!data && !data.rows.length && (
            <div className="text-[14px] text-textItemBlur">Talep yok.</div>
          )}
          {data?.rows.map((row) => (
            <button
              key={row.id}
              type="button"
              onClick={() => setSelected(row.id)}
              className={clsx(
                'text-start rounded-[10px] border p-[12px] cursor-pointer flex flex-col gap-[6px]',
                selected === row.id
                  ? 'border-btnPrimary bg-newBgColor'
                  : 'border-newTableBorder bg-newBgColorInner'
              )}
            >
              <div className="flex items-start justify-between gap-[8px]">
                <span className="text-[14px] font-[600] break-words">{row.subject}</span>
                <StatusBadge status={row.status} />
              </div>
              <div className="text-[12px] text-textItemBlur">
                {row.name} · {row.category} · {Math.max(0, row._count.replies - 1)} yanıt ·{' '}
                {formatDate(row.lastReplyAt)}
                {row.isPublic ? ' · herkese açık' : ''}
              </div>
            </button>
          ))}
          {pages > 1 && (
            <div className="flex items-center gap-[10px] text-[13px]">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="cursor-pointer disabled:opacity-40"
              >
                ← Önceki
              </button>
              <span className="text-textItemBlur">
                {page + 1} / {pages}
              </span>
              <button
                type="button"
                disabled={page + 1 >= pages}
                onClick={() => setPage((p) => p + 1)}
                className="cursor-pointer disabled:opacity-40"
              >
                Sonraki →
              </button>
            </div>
          )}
        </div>

        <div className="rounded-[10px] border border-newTableBorder bg-newBgColorInner p-[16px] min-h-[200px]">
          {selected ? (
            <TicketPanel
              key={selected}
              id={selected}
              onChanged={refresh}
              onDeleted={() => {
                setSelected(null);
                refresh();
              }}
            />
          ) : (
            <div className="text-[14px] text-textItemBlur">Soldan bir talep seçin.</div>
          )}
        </div>
      </div>
    </div>
  );
};
