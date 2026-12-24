---
paths:
  - "**/*.tsx"
  - "**/schemas/**/*.ts"
  - "src/components/form/**"
---

# Kit forms

- Forms use **react-hook-form with yup**: `useForm({ resolver: yupResolver(schema) })`, with `useForm` from `react-hook-form` and `yupResolver` from `@hookform/resolvers/yup`, passed to `<Form form={form} onSubmit={...}>` from `@/components/ui/form`. Derive the form type from the schema (`yup.InferType<typeof schema>`); do not hand-write it again.
- Fields are `Field.*` from `@/components/form`: `Text`, `Textarea`, `TextareaWithMedia`, `Number`, `Password`, `Otp`, `Switch`, `Checkbox`, `CheckboxGroup`, `Radio`, `RadioGroup`, `Select`, `InfiniteScrollSelect`, `DatePicker`, `Phone`, `TagsInput`, `Color`, `Slider`, `EmojiPicker`, `ImageUpload`, `FileUpload`, `Editor`. Never a raw `<input>` or `<select>`.
- Bind submitted fields by `name` (`<Field.Text name="email" label="Email" />`): the form owns the value and the field shows its error. Label, hint and `required` are props; no custom `<label>`, hint or error markup.
- `value` + `onValueChange` are for two cases: search and filter inputs outside the form (no `name`), and a form field whose value the component must read or change (it then has both `name` and `value`, kept in sync). To only read a field, prefer `form.watch('name')` or `useWatch`.
- An untouched field holds what it shows: `false` for `Checkbox` and `Switch`, `[]` for `CheckboxGroup`, `TagsInput` and `FileUpload`. `useForm({ defaultValues })` wins over these.
- Rules come from `rules` in `@/lib/yup`: `text`, `email`, `url`, `phone`, `password`, `confirmPassword`, `otp`, `number`, `positiveNumber`, `percentage`, `price`, `date`, `accepted`, `oneOf`, `list`, `color`, `media`, `slider`, `range`. Each takes `{ required?, label?, message? }` (`required` defaults to `true`; `label` is the field name in messages). Do not hard-code messages in `.required()`.
- Call `setupYupLocale()` from `@/lib/yup` once at startup: without it yup's own checks keep yup's wording ("is a required field") next to the kit's. Pass a translator, `setupYupLocale(t)`, to translate them; keys are those of `defaultYupMessages`.
- Show a failed submit with `useApiErrorState({ form, fallbackField })` from `@/hooks` and pass its `handleApiError` as the mutation's `onError`: backend field errors go on the fields, a message that names no field goes to `fallbackField`, to the `errorMessage` alert, or to a toast (`display`). `applyApiErrorToForm(error, setFormErrors(form.setError), 'field')` from `@/utils/apiError` (`setFormErrors` is in `@/utils/formErrors`) is the lower-level call for a mutation hook that receives `setError` in its variables.
- Multi-step forms: `useMultiStepForm` with `MultiStepForm` from `@/components/form`.
