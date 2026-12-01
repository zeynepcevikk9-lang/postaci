'use client';

import { useForm, SubmitHandler, FormProvider } from 'react-hook-form';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import Link from 'next/link';
import { Button } from '@gitroom/react/form/button';
import { Input } from '@gitroom/react/form/input';
import { useMemo, useState } from 'react';
import { classValidatorResolver } from '@hookform/resolvers/class-validator';
import { LoginUserDto } from '@gitroom/nestjs-libraries/dtos/auth/login.user.dto';
import { GithubProvider } from '@gitroom/frontend/components/auth/providers/github.provider';
import { OauthProvider } from '@gitroom/frontend/components/auth/providers/oauth.provider';
import { GoogleProvider } from '@gitroom/frontend/components/auth/providers/google.provider';
import { AppleProvider } from '@gitroom/frontend/components/auth/providers/apple.provider';
import { useVariables } from '@gitroom/react/helpers/variable.context';
import { FarcasterProvider } from '@gitroom/frontend/components/auth/providers/farcaster.provider';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
type Inputs = {
  email: string;
  password: string;
  providerToken: '';
  provider: 'LOCAL';
};
export function Login() {
  const t = useT();
  const [loading, setLoading] = useState(false);
  const [notActivated, setNotActivated] = useState(false);
  const { isGeneral, neynarClientId, appleClientId, genericOauth, googleLogin } =
    useVariables();
  // Postacı: cüzdan girişi yok; Google dahil sağlayıcılar yalnızca anahtarı tanımlıysa gösterilir.
  const hasProviders =
    !isGeneral ||
    genericOauth ||
    googleLogin ||
    !!appleClientId ||
    !!neynarClientId;
  const resolver = useMemo(() => {
    return classValidatorResolver(LoginUserDto);
  }, []);
  const form = useForm<Inputs>({
    resolver,
    defaultValues: {
      providerToken: '',
      provider: 'LOCAL',
    },
  });
  const fetchData = useFetch();
  const onSubmit: SubmitHandler<Inputs> = async (data) => {
    setLoading(true);
    setNotActivated(false);
    try {
      const login = await fetchData('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          ...data,
          provider: 'LOCAL',
        }),
      });
      if (login.status === 400) {
        const errorMessage = await login.text();
        if (errorMessage === 'User is not activated') {
          setNotActivated(true);
        } else {
          form.setError('email', {
            message: errorMessage,
          });
        }
        setLoading(false);
      } else if (!login.ok && login.status !== 401) {
        // 401 sayfayı yönlendirir; diğer hatalarda düğme serbest kalmalı (Enter ile yeniden denenebilsin)
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };
  return (
    <FormProvider {...form}>
      <form className="flex-1 flex" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="flex flex-col flex-1">
          <div className="flex flex-col gap-[10px]">
            <h1 className="auth-display text-[42px] leading-[48px] font-[700] text-start">
              {t('auth_login_title', 'Tekrar hoş geldin')}
            </h1>
            <p className="text-[16px] leading-[24px] text-textItemBlur">
              {t(
                'auth_login_subtitle',
                'Takvimine, onaylara ve raporlara kaldığın yerden devam et.'
              )}
            </p>
          </div>
          <div className="flex flex-col mt-[26px]">
            {hasProviders &&
              (isGeneral && genericOauth ? (
                <OauthProvider />
              ) : !isGeneral ? (
                <GithubProvider />
              ) : (
                <div className="gap-[8px] flex">
                  {googleLogin && <GoogleProvider />}
                  {!!appleClientId && <AppleProvider />}
                  {!!neynarClientId && <FarcasterProvider />}
                </div>
              ))}
            {hasProviders && (
              <div className="flex items-center gap-[14px] my-[26px] text-[13px] font-[500] text-textItemBlur">
                <div className="flex-1 h-[1px] bg-fifth" />
                {t('auth_or_email', 'veya e-posta ile')}
                <div className="flex-1 h-[1px] bg-fifth" />
              </div>
            )}
            <div className="flex flex-col gap-[12px]">
              <div className="text-textColor">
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
                  autoComplete="current-password"
                  type="password"
                  className="!h-[52px] !rounded-[14px] !bg-newBgColor !border-[1.5px]"
                  placeholder={t('label_password', 'Password')}
                />
                <div className="flex justify-end -mt-[2px]">
                  <Link
                    href="/auth/forgot"
                    className="text-[13px] font-[600] text-forth hover:underline"
                  >
                    {t('forgot_password', 'Forgot password')}
                  </Link>
                </div>
              </div>
              {notActivated && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-[10px] p-4 mb-4">
                  <p className="text-amber-400 text-sm mb-2">
                    {t(
                      'account_not_activated',
                      'Your account is not activated yet. Please check your email for the activation link.'
                    )}
                  </p>
                  <Link
                    href="/auth/activate"
                    className="text-amber-400 underline hover:font-bold text-sm"
                  >
                    {t('resend_activation_email', 'Resend Activation Email')}
                  </Link>
                </div>
              )}
              <div className="text-center mt-2">
                <div className="w-full flex">
                  <Button
                    type="submit"
                    className="flex-1 !rounded-[14px] !h-[56px] text-[16px] font-[700]"
                    loading={loading}
                  >
                    {t('sign_in_1', 'Sign in')}
                  </Button>
                </div>
                <p className="mt-6 text-[15px] text-textItemBlur">
                  {t('don_t_have_an_account', "Don't Have An Account?")}&nbsp;
                  <Link
                    href="/auth"
                    className="font-[700] text-forth hover:underline cursor-pointer"
                  >
                    {t('auth_try_free', 'Ücretsiz dene')}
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
