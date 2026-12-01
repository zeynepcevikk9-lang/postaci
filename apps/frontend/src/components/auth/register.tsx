'use client';

import { FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import Link from 'next/link';
import { Button } from '@gitroom/react/form/button';
import { Input } from '@gitroom/react/form/input';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { classValidatorResolver } from '@hookform/resolvers/class-validator';
import { CreateOrgUserDto } from '@gitroom/nestjs-libraries/dtos/auth/create.org.user.dto';
import { GithubProvider } from '@gitroom/frontend/components/auth/providers/github.provider';
import { useRouter, useSearchParams } from 'next/navigation';
import { LoadingComponent } from '@gitroom/frontend/components/layout/loading';
import clsx from 'clsx';
import { GoogleProvider } from '@gitroom/frontend/components/auth/providers/google.provider';
import { AppleProvider } from '@gitroom/frontend/components/auth/providers/apple.provider';
import { OauthProvider } from '@gitroom/frontend/components/auth/providers/oauth.provider';
import { useFireEvents } from '@gitroom/helpers/utils/use.fire.events';
import { useVariables } from '@gitroom/react/helpers/variable.context';
import { useTrack } from '@gitroom/react/helpers/use.track';
import { TrackEnum } from '@gitroom/nestjs-libraries/user/track.enum';
import { FarcasterProvider } from '@gitroom/frontend/components/auth/providers/farcaster.provider';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import useCookie from 'react-use-cookie';
import { useAttribution } from '@gitroom/frontend/components/auth/attribution.component';
type Inputs = {
  email: string;
  password: string;
  passwordConfirm: string;
  company: string;
  providerToken: string;
  provider: string;
};
export function Register() {
  const getQuery = useSearchParams();
  const fetch = useFetch();
  const [provider] = useState(getQuery?.get('provider')?.toUpperCase());
  const [code, setCode] = useState(getQuery?.get('code') || '');
  const [state] = useState(getQuery?.get('state') || '');
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (provider && code) {
      load();
    }
  }, []);
  const load = useCallback(async () => {
    const { token } = await (
      await fetch(`/auth/oauth/${provider?.toUpperCase() || 'LOCAL'}/exists`, {
        method: 'POST',
        body: JSON.stringify({
          code,
          state,
        }),
      })
    ).json();
    if (token) {
      setCode(token);
      setShow(true);
    }
  }, [provider, code]);
  if (!code && !provider) {
    return <RegisterAfter token="" provider="LOCAL" />;
  }
  if (!show) {
    return <LoadingComponent />;
  }
  return (
    <RegisterAfter token={code} provider={provider?.toUpperCase() || 'LOCAL'} />
  );
}
const COMMON_PASSWORDS = [
  '12345678',
  '123456789',
  '1234567890',
  'password',
  'password1',
  'qwerty123',
  '11111111',
  'abc12345',
  'iloveyou',
  'sifre123',
  'parola123',
];

// 0: boş, 1: zayıf, 2: orta, 3: güçlü. Yalnızca uyarı içindir; engelleyen kural en az 8 karakterdir.
const passwordStrength = (password: string) => {
  if (!password) {
    return 0;
  }
  if (password.length < 8 || COMMON_PASSWORDS.includes(password.toLowerCase())) {
    return 1;
  }
  const score = [
    password.length >= 12,
    /[a-zçğıöşü]/.test(password) && /[A-ZÇĞİÖŞÜ]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9çğıöşüÇĞİÖŞÜ]/.test(password),
  ].filter(Boolean).length;
  return score >= 3 ? 3 : score === 2 ? 2 : 1;
};

const PasswordStrength: FC<{ value: string }> = ({ value }) => {
  const t = useT();
  const level = passwordStrength(value);
  if (!level) {
    return null;
  }
  const color = ['', 'bg-[#E5484D]', 'bg-[#F5A623]', 'bg-[#12A150]'][level];
  const text = [
    '',
    t(
      'password_strength_weak',
      'Zayıf şifre: en az 8 karakter kullanın; büyük-küçük harf, rakam ve sembol karıştırın.'
    ),
    t(
      'password_strength_medium',
      'Orta güçte: bir sembol ya da daha uzun bir şifre daha güvenli olur.'
    ),
    t('password_strength_strong', 'Güçlü şifre.'),
  ][level];
  return (
    <div className="flex flex-col gap-[6px] -mt-[4px] mb-[8px]" aria-live="polite">
      <div className="flex gap-[4px]" aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className={clsx(
              'h-[4px] flex-1 rounded-full',
              n <= level ? color : 'bg-newTableBorder'
            )}
          />
        ))}
      </div>
      <div className="text-[12px]">{text}</div>
    </div>
  );
};

function getHelpfulReasonForRegistrationFailure(httpCode: number) {
  switch (httpCode) {
    case 400:
      return 'Email already exists';
    case 404:
      return 'Your browser got a 404 when trying to contact the API, the most likely reasons for this are the NEXT_PUBLIC_BACKEND_URL is set incorrectly, or the backend is not running.';
  }
  return 'Unhandled error: ' + httpCode;
}
export function RegisterAfter({
  token,
  provider,
}: {
  token: string;
  provider: string;
}) {
  const t = useT();
  const { isGeneral, genericOauth, neynarClientId, appleClientId, googleLogin } =
    useVariables();
  // Postacı: cüzdan girişi yok; Google dahil sağlayıcılar yalnızca anahtarı tanımlıysa gösterilir.
  const hasProviders =
    !isGeneral ||
    genericOauth ||
    googleLogin ||
    !!appleClientId ||
    !!neynarClientId;
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const fireEvents = useFireEvents();
  const track = useTrack();
  const [datafast_visitor_id] = useCookie('datafast_visitor_id');
  const getAttribution = useAttribution();
  const isAfterProvider = useMemo(() => {
    return !!token && !!provider;
  }, [token, provider]);
  const resolver = useMemo(() => {
    return classValidatorResolver(CreateOrgUserDto);
  }, []);
  const form = useForm<Inputs>({
    resolver,
    defaultValues: {
      providerToken: token,
      provider: provider,
    },
  });
  const fetchData = useFetch();
  const onSubmit: SubmitHandler<Inputs> = async (data) => {
    const { passwordConfirm, ...values } = data;
    if (!isAfterProvider && values.password !== passwordConfirm) {
      form.setError('passwordConfirm', {
        message: t('passwords_not_match', 'Şifreler aynı değil'),
      });
      return;
    }
    setLoading(true);
    await fetchData('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        ...values,
        company: values.company?.trim() || undefined,
        datafast_visitor_id,
        attribution: getAttribution(),
      }),
    })
      .then(async (response) => {
        setLoading(false);
        if (response.status === 200) {
          fireEvents('register');
          return track(TrackEnum.CompleteRegistration).then(() => {
            if (response.headers.get('activate') === 'true') {
              router.push('/auth/activate');
            } else {
              router.push('/auth/login');
            }
          });
        } else {
          form.setError('email', {
            message: await response.text(),
          });
        }
      })
      .catch((e) => {
        setLoading(false);
        form.setError('email', {
          message:
            'General error: ' +
            e.toString() +
            '. Please check your browser console.',
        });
      });
  };
  return (
    <FormProvider {...form}>
      <form className="flex-1 flex" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="flex flex-col flex-1">
          <div className="flex flex-col gap-[10px]">
            <h1 className="auth-display text-[42px] leading-[48px] font-[700] text-start">
              {t('auth_register_title', 'Hesabını oluştur')}
            </h1>
            <p className="text-[16px] leading-[24px] text-textItemBlur">
              {t(
                'auth_register_subtitle',
                'Takvim, müşteri onayı ve raporlar tek yerde.'
              )}
            </p>
          </div>
          <div className="flex flex-col text-[14px] mt-[26px]">
            {!isAfterProvider &&
              hasProviders &&
              (!isGeneral ? (
                <GithubProvider />
              ) : (
                <div className="gap-[8px] flex">
                  {genericOauth && <OauthProvider />}
                  {googleLogin && <GoogleProvider />}
                  {!!appleClientId && <AppleProvider />}
                  {!!neynarClientId && <FarcasterProvider />}
                </div>
              ))}
            {!isAfterProvider && hasProviders && (
              <div className="flex items-center gap-[14px] my-[26px] text-[13px] font-[500] text-textItemBlur">
                <div className="flex-1 h-[1px] bg-fifth" />
                {t('auth_or_email', 'veya e-posta ile')}
                <div className="flex-1 h-[1px] bg-fifth" />
              </div>
            )}
            <div className="flex flex-col gap-[12px]">
              <div className="text-textColor">
                {!isAfterProvider && (
                  <>
                    <Input
                      label="Email"
                      translationKey="label_email"
                      {...form.register('email')}
                      type="email"
                      autoComplete="email"
                      className="!h-[52px] !rounded-[14px] !bg-newBgColor !border-[1.5px]"
                      placeholder={t('email_address', 'Email Address')}
                    />
                    <Input
                      label="Password"
                      translationKey="label_password"
                      {...form.register('password')}
                      autoComplete="new-password"
                      type="password"
                      className="!h-[52px] !rounded-[14px] !bg-newBgColor !border-[1.5px]"
                      placeholder={t('label_password', 'Password')}
                    />
                    <PasswordStrength value={form.watch('password') || ''} />
                    <Input
                      label="Password (repeat)"
                      translationKey="label_password_repeat"
                      {...form.register('passwordConfirm')}
                      autoComplete="new-password"
                      type="password"
                      className="!h-[52px] !rounded-[14px] !bg-newBgColor !border-[1.5px]"
                      placeholder={t('label_password_repeat', 'Password (repeat)')}
                    />
                  </>
                )}
                <Input
                  label="Company (optional)"
                  translationKey="label_company_optional"
                  {...form.register('company', {
                    setValueAs: (value) =>
                      typeof value === 'string' ? value.trim() : value,
                  })}
                  autoComplete="organization"
                  type="text"
                  className="!h-[52px] !rounded-[14px] !bg-newBgColor !border-[1.5px]"
                  placeholder={t(
                    'company_optional_placeholder',
                    'Bireysel kullanıyorsanız boş bırakın'
                  )}
                />
              </div>
              <div className={clsx('text-[12px]')}>
                {t(
                  'by_registering_you_agree_to_our',
                  'By registering you agree to our'
                )}
                &nbsp;
                <a
                  href={`${process.env.NEXT_PUBLIC_SITE_URL || ''}/kullanim-kosullari.html`}
                  className="underline hover:font-bold"
                  rel="nofollow"
                >
                  {t('terms_of_service', 'Terms of Service')}
                </a>
                &nbsp;
                {t('and', 'and')}&nbsp;
                <a
                  href={`${process.env.NEXT_PUBLIC_SITE_URL || ''}/gizlilik.html`}
                  rel="nofollow"
                  className="underline hover:font-bold"
                >
                  {t('privacy_policy', 'Privacy Policy')}
                </a>
                &nbsp;
              </div>
              <div className="text-center mt-2">
                <div className="w-full flex">
                  <Button
                    type="submit"
                    className="flex-1 !rounded-[14px] !h-[56px] text-[16px] font-[700]"
                    loading={loading}
                  >
                    {t('create_account', 'Create Account')}
                  </Button>
                </div>
                <p className="mt-6 text-[15px] text-textItemBlur">
                  {t('already_have_an_account', 'Already Have An Account?')}
                  &nbsp;
                  <Link
                    href="/auth/login"
                    className="font-[700] text-forth hover:underline cursor-pointer"
                  >
                    {t('sign_in', 'Sign In')}
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </form>
    </FormProvider>
  );
}
