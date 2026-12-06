import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Button, ConfirmDialog, Dialog, Field, FormDialog } from '@/components';
import { Codeblock } from '@/components/codeblock';
import { DocHeader } from '@/modules/doc/shared/DocHeader';
import { DIALOG_VARIANTS } from './dialog.doc';

interface UserValues {
  name: string;
  email: string;
}

function FormDialogDemo() {
  const form = useForm<UserValues>({ defaultValues: { name: '', email: '' } });
  const [open, setOpen] = useState(false);

  return (
    <FormDialog
      testId="create-user-dialog"
      open={open}
      onOpenChange={setOpen}
      form={form}
      title="Create User"
      description="Enter the user information below."
      submitLabel="Create User"
      cancelLabel="Cancel"
      trigger={<Button testId="dialog-doc-form-open">Open Form Dialog</Button>}
      onCancel={() => form.reset()}
      onSubmit={() => {
        form.reset();
        setOpen(false);
      }}
    >
      <div className="space-y-4">
        <Field.Text
          name="name"
          testId="create-user-name"
          label="Name"
          placeholder="Enter your name"
        />
        <Field.Text
          name="email"
          type="email"
          testId="create-user-email"
          label="Email"
          placeholder="Enter your email"
        />
      </div>
    </FormDialog>
  );
}

function Preview({ type }: { type: (typeof DIALOG_VARIANTS)[number]['type'] }) {
  if (type === 'dialog') {
    return (
      <Dialog
        title="Dialog"
        description="Description"
        trigger={<Button testId="dialog-doc-open">Open</Button>}
        footer={<div>footer</div>}
      >
        <div>dialog content goes here</div>
      </Dialog>
    );
  }
  if (type === 'confirm') {
    return (
      <ConfirmDialog
        testId="dialog-doc-confirm"
        title="title"
        description="description"
        icon="hugeicons--circle"
        trigger={<Button testId="dialog-doc-confirm-open">Open Confirm</Button>}
      />
    );
  }
  return <FormDialogDemo />;
}

export default function DialogDoc() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto w-full space-y-8 px-4 sm:px-6 lg:px-8">
      <DocHeader title={t('dialog.title')} description={t('dialog.description')} />

      <section className="grid grid-cols-1 gap-5">
        {DIALOG_VARIANTS.map((item) => (
          <div
            key={item.type}
            className="border-border-base/50 bg-surface-primary overflow-hidden rounded-xl border shadow-xs"
          >
            <div className="border-border-base/50 border-b px-6 py-4">
              <h3 className="text-text-primary font-semibold">
                {t(`dialog.variants.${item.type}.name`)}
              </h3>
              <p className="text-text-secondary mt-1 text-sm">
                {t(`dialog.variants.${item.type}.description`)}
              </p>
            </div>

            <div className="space-y-3 p-6">
              <div>
                <h4 className="text-text-primary text-sm font-semibold">
                  {t('dialog.import.title')}
                </h4>
                <p className="text-text-secondary mt-1 text-xs">{t('dialog.import.description')}</p>
              </div>
              <Codeblock code={item.importCode} header={t('dialog.import.codeHeader')} />
            </div>

            <div className="space-y-3 px-6 pb-6">
              <div className="border-border-base/50 flex min-h-24 items-center justify-center rounded-lg border p-6">
                <Preview type={item.type} />
              </div>
            </div>

            <div className="p-6">
              <div className="mb-3">
                <h4 className="text-text-primary text-sm font-semibold">
                  {t('dialog.howToUse.title')}
                </h4>
                <p className="text-text-secondary mt-1 text-xs">
                  {t('dialog.howToUse.description')}
                </p>
              </div>
              <Codeblock code={item.code} header="TSX" />
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
