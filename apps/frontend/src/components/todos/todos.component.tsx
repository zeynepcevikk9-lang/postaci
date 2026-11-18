'use client';

// Postacı: Yapılacaklar. Hesabın bütün ekibi aynı listeyi görür; görev eklenir,
// tamamlanır, silinir. Tarihi geçen açık görevler kırmızı işaretlenir.

import { FC, FormEvent, useCallback, useMemo, useState } from 'react';
import useSWR from 'swr';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { Button } from '@gitroom/react/form/button';
import { useToaster } from '@gitroom/react/toaster/toaster';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { deleteDialog } from '@gitroom/react/helpers/delete.dialog';
import i18next from '@gitroom/react/translation/i18next';

interface Todo {
  id: string;
  title: string;
  dueDate: string | null;
  done: boolean;
  doneAt: string | null;
}

type Filter = 'open' | 'done' | 'all';

const fieldClass =
  'h-[42px] bg-newBgColor border border-newTableBorder rounded-[8px] px-[12px] text-[14px] text-newTextColor outline-none';

const useTodos = () => {
  const fetch = useFetch();
  const load = useCallback(async () => {
    const response = await fetch('/todos');
    return response.ok ? response.json() : [];
  }, []);
  return useSWR<Todo[]>('/todos', load, { revalidateOnFocus: false });
};

// Yerel gün başlangıcı: "bugün" olan görev gecikmiş sayılmaz
const startOfToday = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

export const TodosComponent: FC = () => {
  const t = useT();
  const fetch = useFetch();
  const toast = useToaster();
  const { data, mutate } = useTodos();
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [adding, setAdding] = useState(false);
  const [filter, setFilter] = useState<Filter>('open');
  const language = i18next.resolvedLanguage || 'tr';

  const todos = data || [];

  const shown = useMemo(
    () =>
      todos.filter((todo) =>
        filter === 'all' ? true : filter === 'done' ? todo.done : !todo.done
      ),
    [todos, filter]
  );

  const openCount = todos.filter((todo) => !todo.done).length;

  const failed = useCallback(async (response: Response) => {
    let message = t('todos_failed', 'The change could not be saved');
    try {
      const body = await response.json();
      if (typeof body?.message === 'string') {
        message = body.message;
      }
    } catch (err) {
      // gövde okunamadı, genel mesaj kalır
    }
    toast.show(message, 'warning');
  }, []);

  const add = useCallback(
    async (event: FormEvent) => {
      event.preventDefault();
      if (!title.trim()) {
        return;
      }
      setAdding(true);
      try {
        const response = await fetch('/todos', {
          method: 'POST',
          body: JSON.stringify({
            title: title.trim(),
            dueDate: date ? new Date(`${date}T12:00:00`).toISOString() : null,
          }),
        });
        if (!response.ok) {
          await failed(response);
          return;
        }
        setTitle('');
        setDate('');
        await mutate();
      } finally {
        setAdding(false);
      }
    },
    [title, date]
  );

  const toggle = useCallback(
    (todo: Todo) => async () => {
      const response = await fetch(`/todos/${todo.id}`, {
        method: 'PUT',
        body: JSON.stringify({ done: !todo.done }),
      });
      if (!response.ok) {
        await failed(response);
        return;
      }
      await mutate();
    },
    []
  );

  const remove = useCallback(
    (todo: Todo) => async () => {
      if (
        !(await deleteDialog(
          t('todos_remove_confirm', 'This task will be deleted.'),
          t('todos_remove_yes', 'Yes, delete'),
          t('todos_remove_title', 'Delete the task?')
        ))
      ) {
        return;
      }
      const response = await fetch(`/todos/${todo.id}`, { method: 'DELETE' });
      if (!response.ok) {
        await failed(response);
        return;
      }
      await mutate();
    },
    []
  );

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString(language, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

  const filters: { key: Filter; label: string }[] = [
    { key: 'open', label: t('todos_filter_open', 'Open') },
    { key: 'done', label: t('todos_filter_done', 'Completed') },
    { key: 'all', label: t('todos_filter_all', 'All') },
  ];

  return (
    <div className="bg-newBgColorInner p-[20px] flex flex-1 flex-col gap-[15px]">
      <div>
        <h3 className="text-[20px] font-[600]">
          {t('todos_title', 'To-do')}
        </h3>
        <p className="text-[14px] text-textItemBlur mt-[4px]">
          {t(
            'todos_description',
            'Your team’s shared task list: post ideas, client calls, things to prepare.'
          )}
        </p>
      </div>

      <form
        onSubmit={add}
        className="flex gap-[10px] flex-wrap items-center max-w-[760px]"
      >
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={200}
          placeholder={t('todos_placeholder', 'What needs to be done?')}
          aria-label={t('todos_placeholder', 'What needs to be done?')}
          className={`${fieldClass} flex-1 min-w-[220px]`}
        />
        <input
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          aria-label={t('todos_date', 'Due date')}
          className={fieldClass}
        />
        <Button
          type="submit"
          className="rounded-[8px]"
          loading={adding}
          disabled={!title.trim()}
        >
          {t('todos_add', 'Add')}
        </Button>
      </form>

      <div className="flex items-center gap-[8px] flex-wrap">
        {filters.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            className={`h-[32px] px-[12px] rounded-[8px] text-[13px] border border-newTableBorder cursor-pointer ${
              filter === item.key
                ? 'bg-newBgColor text-newTextColor font-[600]'
                : 'text-textItemBlur'
            }`}
          >
            {item.label}
          </button>
        ))}
        <span className="text-[13px] text-textItemBlur ms-[6px]">
          {t('todos_open_count', '{{count}} open', { count: openCount })}
        </span>
      </div>

      <ul className="flex flex-col gap-[8px] max-w-[760px]">
        {!data && (
          <li className="text-[14px] text-textItemBlur">
            {t('loading', 'Loading...')}
          </li>
        )}
        {!!data && !shown.length && (
          <li className="text-[14px] text-textItemBlur">
            {filter === 'done'
              ? t('todos_empty_done', 'No completed tasks yet.')
              : t('todos_empty', 'Nothing here. Add your first task above.')}
          </li>
        )}
        {shown.map((todo) => {
          const overdue =
            !todo.done &&
            !!todo.dueDate &&
            new Date(todo.dueDate) < startOfToday();
          return (
            <li
              key={todo.id}
              className="flex items-center gap-[12px] bg-newBgColor border border-newTableBorder rounded-[8px] px-[14px] py-[10px]"
            >
              <input
                type="checkbox"
                checked={todo.done}
                onChange={toggle(todo)}
                aria-label={t('todos_toggle', 'Mark as done')}
                className="w-[18px] h-[18px] cursor-pointer accent-[#0B7A75]"
              />
              <div className="flex-1 min-w-0">
                <div
                  className={`text-[15px] break-words ${
                    todo.done ? 'line-through text-textItemBlur' : ''
                  }`}
                >
                  {todo.title}
                </div>
                {!!todo.dueDate && (
                  <div
                    className={`text-[12px] mt-[2px] ${
                      overdue ? 'text-red-500 font-[600]' : 'text-textItemBlur'
                    }`}
                  >
                    {overdue && `${t('todos_overdue', 'Overdue')} · `}
                    {formatDate(todo.dueDate)}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={remove(todo)}
                aria-label={t('todos_remove', 'Delete task')}
                className="text-[13px] text-textItemBlur hover:text-red-500 cursor-pointer"
              >
                {t('delete', 'Delete')}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
