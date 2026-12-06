import type { DocSection } from '@/modules/doc/shared/types';

const MUTATION_CODE = `// src/modules/assets/mutations/useCreateCustomTokenMutation.ts
export const useCreateCustomTokenMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<unknown>, unknown, CreateCustomTokenPayload>({
    mutationFn: (payload) => assetsServices.createCustomToken(payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.assets.list.queryKey });
      success(data.message || 'Custom token added successfully');
    },
    // no onError here when the hook maps errors (see below)
  });
};`;

const HOOK_CODE = `// src/modules/assets/hooks/useCustomTokenForm.ts
export function useCustomTokenForm(options?: { onSuccess?: () => void }) {
  const form = useForm<CustomTokenFormValues>({
    resolver: yupResolver(customTokenSchema),
    defaultValues: { networkId: undefined, contractAddress: '', name: '', symbol: '' },
  });

  const [errorMessage, setErrorMessage] = useState<string>();
  const { mutateAsync, isPending: isMutating } = useCreateCustomTokenMutation();
  const { uploadFormMedia, extractMediaPayload, isUploading } = useFormMedia();

  // one flag for the submit button: saving OR uploading
  const isPending = isMutating || isUploading;

  const onSubmit = async (values: CustomTokenFormValues) => {
    setErrorMessage(undefined);
    try {
      await uploadFormMedia(values, { serviceType: 'ASSETS' }, form.setValue); // 1) upload new files
      const { mediaIdsToAdd } = extractMediaPayload(values);                   // 2) ids for the API
      await mutateAsync({                                                      // 3) map + send
        name: values.name,
        symbol: values.symbol,
        contractAddress: values.contractAddress,
        decimals: Number(values.decimals),
        networkId: Number(values.networkId),
        mediaIdsToAdd: mediaIdsToAdd as string[],
      });
      options?.onSuccess?.();
    } catch (err) {
      applyApiErrorToForm(err, setFormErrors(form.setError));                  // field errors
      if (!getApiFieldErrors(err)) setErrorMessage(getApiErrorMessage(err));   // general
    }
  };

  return { form, onSubmit, isPending, isDirty: form.formState.isDirty, errorMessage };
}`;

const TEMPLATE_CODE = `// src/modules/assets/components/CustomTokenForm.tsx
import { TEST_IDS } from '@/constants/testIds';
import { Field } from '@/components/form';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { useCustomTokenForm } from '@/modules/assets/hooks/useCustomTokenForm';

export function CustomTokenForm({ onClose }: { onClose: () => void }) {
  const { form, onSubmit, isPending, isDirty, errorMessage } = useCustomTokenForm({
    onSuccess: onClose,
  });

  return (
    <Form form={form} onSubmit={onSubmit} className="space-y-5">
      {errorMessage && (
        <p role="alert" className="text-danger-600 text-sm">{errorMessage}</p>
      )}

      <Field.ImageUpload name="logo" testId={TEST_IDS.assets.customTokenForm.logo} />

      {/* name must equal the schema key: that is the whole link */}
      <Field.Text name="name" label="Token Name" testId={TEST_IDS.assets.customTokenForm.name} />
      <Field.Number
        name="decimals"
        label="Token Decimal"
        testId={TEST_IDS.assets.customTokenForm.decimals}
      />

      <Button
        testId={TEST_IDS.assets.customTokenForm.submit}
        type="submit"
        loading={isPending}
        disabled={!isDirty || isPending}
      >
        Add
      </Button>
    </Form>
  );
}`;

const LINK_ITEMS = [
  {
    name: 'name="..."',
    description:
      'Must equal the schema key (nested: "address.city", lists: "wallets[0].address"). The Field component reads value and error from the nearest Form (react-hook-form) by this name. No value or onValueChange needed.',
  },
  {
    name: 'label and description',
    description:
      'Pass them to the Field. Required field errors are shown under it automatically. Use the same text in schema .label() so messages match.',
  },
  {
    name: 'testId',
    description:
      'Required on every Field and Button. Take the value from TEST_IDS in src/constants/testIds.ts; add new keys there.',
  },
  {
    name: 'type="submit" + Form onSubmit',
    description:
      'Pass your handler to Form onSubmit. It validates with the schema first and only runs your function when the form is valid.',
  },
  {
    name: 'loading / disabled',
    description:
      'Bind to isPending (mutation + upload). Use isDirty to keep an untouched form from being submitted.',
  },
  {
    name: 'value + onValueChange (no name)',
    description:
      'Fields used outside a form, such as search boxes and filters, use value and onValueChange. Fields in a form use name. A field can have both when the component must read or change the value, and they stay in sync.',
  },
] as const;

const EDIT_CODE = `// Edit mode: load the entity, then reset the form with its values
const { data: asset } = useAsset(id);

useEffect(() => {
  if (!asset) return;
  form.reset({
    name: asset.name,
    logo: createMediaValue(asset.logo),   // existing server image, not re-uploaded
  });
}, [asset, form]);

// payload: only changed media is sent
const { mediaIdsToAdd, mediaUrlsToRemove } = extractMediaPayload(values);`;

const API_ERROR_CODE = `// 422 { errors: { name: 'Name already exists' } }
//   -> applyApiErrorToForm sets it: the red message appears under Field.Text name="name"
// 400 { message: 'Contract not supported' } (no field errors)
//   -> errorMessage state is filled -> shown above the form
// 401/403/500  -> handled by the client interceptor (redirect), nothing to do here

// Auth style, when the mutation owns the form (modules/auth):
const onSubmit = (values) => mutate({ values, setError: form.setError });
//   onError: (e, vars) => applyApiErrorToForm(e, setFormErrors(vars.setError), 'password')`;

export const FORM_WORKFLOW_BUILD_SECTIONS: DocSection[] = [
  {
    title: 'Step 2: the mutation',
    description:
      'One mutation per write action. It owns cache invalidation and the success toast, not the error mapping.',
    code: MUTATION_CODE,
    header: 'mutation',
  },
  {
    title: 'Step 3: the form hook',
    description:
      'useForm with yupResolver, the mutation, uploads and error handling. Keep it under 50 lines per function: move parts (like contract population in the helper) into small functions.',
    code: HOOK_CODE,
    header: 'hook',
  },
  {
    title: 'Step 4: the template',
    description:
      'The component only destructures the hook and renders Field components. Link template to form by the name prop.',
    code: TEMPLATE_CODE,
    header: 'component',
  },
  {
    title: 'Linking the template: the checklist',
    description: 'The details that make a form work and stay testable.',
    items: LINK_ITEMS,
  },
  {
    title: 'Handling API errors',
    description:
      'Use apiError: field errors go under the fields, general messages go to an inline message (the helper module uses an Alert component that is not in this starter yet; use a styled paragraph or add the component first). No manual toast in try/catch.',
    code: API_ERROR_CODE,
    header: 'errors',
  },
  {
    title: 'Edit forms',
    description:
      'Reset the form with the loaded entity and wrap existing media with createMediaValue so untouched images are not uploaded again.',
    code: EDIT_CODE,
    header: 'edit',
  },
];
