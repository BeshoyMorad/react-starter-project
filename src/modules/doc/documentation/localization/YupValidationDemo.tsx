import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslation } from 'react-i18next';
import * as yup from 'yup';
import { Button, Field } from '@/components';
import { Form } from '@/components/ui/form';
import { rules } from '@/lib/yup';

/** A form whose error messages follow the app language, even after they are on screen. */
export function YupValidationDemo() {
  const { t, i18n } = useTranslation();
  const [state, setState] = useState<'idle' | 'valid'>('idle');

  // Rebuilt when the language changes: the labels in the messages follow it.
  const schema = useMemo(
    () =>
      yup.object({
        email: yup.string().label(t('demo.validation.email')).required().email(),
        username: yup.string().label(t('demo.validation.username')).required().min(3),
        password: rules.password({ label: t('demo.validation.password') }),
      }),
    // `t` changes with the language.
    [t]
  );

  const form = useForm({
    resolver: yupResolver(schema),
    defaultValues: { email: '', username: '', password: '' },
  });

  // Messages already on screen are re-created in the new language.
  const { submitCount } = form.formState;
  const { trigger } = form;
  useEffect(() => {
    if (submitCount > 0) void trigger();
  }, [i18n.language, submitCount, trigger]);

  return (
    <div className="w-full max-w-md space-y-4">
      <p className="text-text-secondary text-xs leading-5">{t('demo.validation.hint')}</p>
      <Form
        form={form}
        className="space-y-4"
        onSubmit={() => setState('valid')}
        onInvalid={() => setState('idle')}
      >
        <Field.Text
          name="email"
          testId="localization-email"
          label={t('demo.validation.email')}
          placeholder={t('demo.validation.emailPlaceholder')}
        />
        <Field.Text
          name="username"
          testId="localization-username"
          label={t('demo.validation.username')}
          placeholder={t('demo.validation.usernamePlaceholder')}
        />
        <Field.Password
          name="password"
          testId="localization-password"
          label={t('demo.validation.password')}
          placeholder={t('demo.validation.passwordPlaceholder')}
        />
        <Button testId="localization-submit" type="submit">
          {t('common.submit')}
        </Button>
        {state === 'valid' && (
          <p data-test-id="localization-valid" className="text-text-success text-sm">
            {t('demo.validation.success')}
          </p>
        )}
      </Form>
    </div>
  );
}
