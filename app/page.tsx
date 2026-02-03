'use client';

import { useCallback, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  customerSchema,
  capitalizeFirst,
  type Customer,
  type SavedCustomer,
  getSavedCustomers,
  saveCustomer,
  deleteSavedCustomer,
} from '@/lib/customer-schema';

const emptyDefaults: Customer = {
  name: '',
  surname: '',
  email: '',
  phone: '',
  externalId: '',
};

const isRequiredError = (message: string | undefined) =>
  message?.toLowerCase().includes('required') ?? false;

export default function Home() {
  const [savedList, setSavedList] = useState<SavedCustomer[]>([]);
  const [submittedOnce, setSubmittedOnce] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    reset,
    control,
    formState: { errors, dirtyFields },
  } = useForm<Customer>({
    defaultValues: emptyDefaults,
    resolver: zodResolver(customerSchema),
    mode: 'onBlur',
  });

  useEffect(() => {
    const list = getSavedCustomers();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSavedList(list);
    if (list.length > 0) {
      const { name, surname, email, phone, externalId } = list[0];
      reset({ name, surname, email, phone, externalId });
    }
  }, [reset]);

  const showError = useCallback(
    (message: string | undefined) => !!message && (!isRequiredError(message) || submittedOnce),
    [submittedOnce],
  );

  void dirtyFields;
  const currentValues = getValues();

  const loadSaved = useCallback(() => {
    setSavedList(getSavedCustomers());
  }, []);

  const onSubmit = useCallback(
    (data: Customer) => {
      const saved = saveCustomer(data);
      reset({
        name: saved.name,
        surname: saved.surname,
        email: saved.email,
        phone: saved.phone,
        externalId: saved.externalId,
      });
      loadSaved();
      setSubmittedOnce(false);
    },
    [loadSaved, reset],
  );

  const onInvalid = useCallback(() => {
    setSubmittedOnce(true);
  }, []);

  const handleSelectSaved = useCallback(
    (saved: SavedCustomer) => {
      const { name, surname, email, phone, externalId } = saved;
      reset({ name, surname, email, phone, externalId });
      setSubmittedOnce(false);
    },
    [reset],
  );

  const handleDeleteSaved = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteSavedCustomer(id);
    loadSaved();
  };

  const { name, surname, email, phone, externalId } = currentValues;
  const isDuplicate = savedList.some(
    (s) =>
      s.name === name &&
      s.surname === surname &&
      s.email === email &&
      s.phone === phone &&
      s.externalId === externalId,
  );

  const inputClassName =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500';

  return (
    <div className='min-h-screen bg-slate-50 text-slate-900'>
      <div className='mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10'>
        <h1 className='text-center text-2xl font-semibold tracking-tight text-slate-800 sm:text-3xl'>
          Slot Hunter
        </h1>

        <div className='mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_260px]'>
          <form
            onSubmit={handleSubmit(onSubmit, onInvalid)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.target instanceof HTMLInputElement) {
                e.preventDefault();
                const formEl = e.currentTarget;
                const inputs = Array.from(formEl.querySelectorAll<HTMLInputElement>('input'));
                const idx = inputs.indexOf(e.target);
                if (idx >= 0 && idx < inputs.length - 1) {
                  inputs[idx + 1].focus();
                }
              }
            }}
            className='order-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:order-1'
          >
            <div className='space-y-4'>
              <div className='grid gap-4 sm:grid-cols-2'>
                <label className='block'>
                  <span className='mb-1 block text-sm font-medium text-slate-700'>Name</span>
                  <input
                    type='text'
                    {...(() => {
                      const r = register('name');
                      return {
                        ...r,
                        onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
                          r.onBlur(e);
                          const v = getValues('name');
                          if (v) setValue('name', capitalizeFirst(v));
                        },
                      };
                    })()}
                    className={inputClassName}
                    placeholder='e.g. John'
                  />
                  {showError(errors.name?.message) && (
                    <p className='mt-1 text-sm text-red-600'>{errors.name?.message}</p>
                  )}
                </label>
                <label className='block'>
                  <span className='mb-1 block text-sm font-medium text-slate-700'>Surname</span>
                  <input
                    type='text'
                    {...(() => {
                      const r = register('surname');
                      return {
                        ...r,
                        onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
                          r.onBlur(e);
                          const v = getValues('surname');
                          if (v) setValue('surname', capitalizeFirst(v));
                        },
                      };
                    })()}
                    className={inputClassName}
                    placeholder='e.g. Smith'
                  />
                  {showError(errors.surname?.message) && (
                    <p className='mt-1 text-sm text-red-600'>{errors.surname?.message}</p>
                  )}
                </label>
              </div>

              <label className='block'>
                <span className='mb-1 block text-sm font-medium text-slate-700'>Email</span>
                <input
                  type='email'
                  {...register('email')}
                  className={inputClassName}
                  placeholder='e.g. name@example.com'
                />
                {showError(errors.email?.message) && (
                  <p className='mt-1 text-sm text-red-600'>{errors.email?.message}</p>
                )}
              </label>

              <label className='block'>
                <span className='mb-1 block text-sm font-medium text-slate-700'>Phone</span>
                <Controller
                  name='phone'
                  control={control}
                  render={({ field }) => (
                    <input
                      type='tel'
                      inputMode='numeric'
                      autoComplete='tel'
                      {...field}
                      value={field.value ?? ''}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, '');
                        field.onChange(digits);
                      }}
                      className={inputClassName}
                      placeholder='e.g. 123456789012'
                    />
                  )}
                />
                <p className='mt-1 text-xs text-slate-500'>Digits only, no + sign</p>
                {showError(errors.phone?.message) && (
                  <p className='mt-1 text-sm text-red-600'>{errors.phone?.message}</p>
                )}
              </label>

              <label className='block'>
                <span className='mb-1 block text-sm font-medium text-slate-700'>
                  Passport series and number
                </span>
                <input
                  type='text'
                  {...register('externalId')}
                  className={inputClassName}
                  placeholder='e.g. AB1234567'
                />
                {showError(errors.externalId?.message) && (
                  <p className='mt-1 text-sm text-red-600'>{errors.externalId?.message}</p>
                )}
              </label>
            </div>

            <div className='mt-6'>
              <button
                type='submit'
                disabled={isDuplicate}
                className='w-full rounded-lg bg-indigo-600 px-4 py-3 font-medium text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-indigo-600 sm:w-auto sm:min-w-[140px]'
              >
                Save
              </button>
            </div>
          </form>

          <aside
            className='order-1 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:order-2 lg:sticky lg:top-6 lg:self-start'
            aria-label='Saved entries'
          >
            <h2 className='mb-3 text-sm font-medium text-slate-600'>Saved entries</h2>
            {savedList.length === 0 ? (
              <p className='min-h-[2.5rem] text-sm text-slate-400'>No saved entries yet</p>
            ) : (
              <ul className='flex flex-col gap-2'>
                {savedList.map((saved) => (
                  <li key={saved.id} className='flex gap-2'>
                    <button
                      type='button'
                      onClick={() => handleSelectSaved(saved)}
                      className='min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100'
                    >
                      <span className='block truncate'>
                        {saved.name} {saved.surname}
                      </span>
                      <span className='mt-1 block space-y-0.5 text-[10px] leading-tight text-slate-500'>
                        {saved.phone && <span className='block truncate'>{saved.phone}</span>}
                        {saved.email && <span className='block truncate'>{saved.email}</span>}
                        {saved.externalId && (
                          <span className='block truncate'>{saved.externalId}</span>
                        )}
                      </span>
                    </button>
                    <button
                      type='button'
                      onClick={(e) => handleDeleteSaved(e, saved.id)}
                      className='shrink-0 rounded-lg border border-slate-200 bg-slate-50 p-2 text-slate-400 hover:bg-slate-200 hover:text-red-600'
                      aria-label='Delete'
                    >
                      <svg
                        className='h-4 w-4'
                        fill='none'
                        stroke='currentColor'
                        viewBox='0 0 24 24'
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth={2}
                          d='M6 18L18 6M6 6l12 12'
                        />
                      </svg>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
