export const DIALOG_VARIANTS = [
  {
    type: 'dialog',
    importCode: `import { Dialog } from '@/components';`,
    code: `<Dialog
  title="Dialog"
  description="Description"
  trigger={<Button testId="open">Open</Button>}
  footer={<div>footer</div>}
>
  <div>dialog content goes here</div>
</Dialog>`,
  },
  {
    type: 'confirm',
    importCode: `import { ConfirmDialog } from '@/components';`,
    code: `<ConfirmDialog
  testId="delete"
  title="title"
  description="description"
  icon="hugeicons--circle"
  trigger={<Button testId="open">Open Confirm</Button>}
  onConfirm={() => remove()}
  onCancel={() => keep()}
/>`,
  },
  {
    type: 'form',
    importCode: `import { FormDialog } from '@/components';`,
    code: `const form = useForm({ resolver: yupResolver(schema), defaultValues: { name: '' } });

<FormDialog
  testId="create-user"
  title="Create User"
  description="Enter the user information below."
  form={form}
  trigger={<Button testId="open">Open Form</Button>}
  onSubmit={(values) => save(values)}
>
  <Field.Text name="name" testId="create-user-name" label="Name" />
</FormDialog>`,
  },
] as const;
