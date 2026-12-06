import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslation } from 'react-i18next';
import { TEST_IDS } from '@/constants/testIds';
import { Field } from '@/components/form';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { schema } from '@/modules/auth/schemas/login.schema';
import { useLoginMutation } from '@/modules/auth/hooks/useLoginMutation';

const ids = TEST_IDS.auth.login;

export default function Login() {
  const { t } = useTranslation();
  const form = useForm({
    resolver: yupResolver(schema),
    defaultValues: { identifier: '', password: '', remember: false },
  });
  const { mutate, isPending } = useLoginMutation();

  return (
    <div className="bg-bg-surface w-full max-w-md rounded-lg p-6 shadow-md">
      <h1 className="text-text-default text-2xl font-bold">{t('auth.title')}</h1>
      <p className="text-text-caption mt-1 mb-6 text-sm">{t('auth.subtitle')}</p>

      <Form
        form={form}
        data-test-id={ids.form}
        className="space-y-4"
        onSubmit={(values) => mutate({ values, setError: form.setError })}
      >
        <Field.Text
          name="identifier"
          testId={ids.email}
          type="email"
          autoComplete="email"
          label={t('auth.email')}
          required
        />
        <Field.Password
          name="password"
          testId={ids.password}
          autoComplete="current-password"
          label={t('auth.password')}
          required
        />
        <Field.Checkbox name="remember" testId={ids.remember} label={t('auth.rememberMe')} />

        <Button
          testId={ids.submitButton}
          type="submit"
          className="w-full"
          loading={isPending}
          disabled={isPending}
        >
          {isPending ? t('auth.signingIn') : t('auth.signIn')}
        </Button>
      </Form>
    </div>
  );
}
