import { docSection } from '@/modules/doc/shared/docSection';

export const formsRoutes = docSection({
  path: 'forms',
  title: 'Forms',
  icon: 'hugeicons--input-short-text',
  overview: () => import('./pages/FormsOverview'),
  pages: [
    { path: 'text-input', title: 'Text Input', load: () => import('./text-field/TextFieldDoc') },
    {
      path: 'text-area',
      title: 'Text Area',
      load: () => import('./text-area-field/TextAreaFieldDoc'),
    },
    {
      path: 'password-input',
      title: 'Password',
      load: () => import('./password-field/PasswordFieldDoc'),
    },
    {
      path: 'numbers-input',
      title: 'Numbers',
      load: () => import('./number-field/NumberFieldDoc'),
    },
    { path: 'switch', title: 'Switch', load: () => import('./switch-field/SwitchFieldDoc') },
    { path: 'slider', title: 'Slider', load: () => import('./slider-field/SliderFieldDoc') },
    {
      path: 'emoji-picker',
      title: 'Emoji Picker',
      load: () => import('./emoji-field/EmojiPickerFieldDoc'),
    },
    {
      path: 'checkbox',
      title: 'Checkbox',
      load: () => import('./checkbox-field/CheckboxFieldDoc'),
    },
    {
      path: 'checkbox-group',
      title: 'Checkbox Group',
      load: () => import('./checkbox-group/CheckboxGroupDoc'),
    },
    { path: 'radio', title: 'Radio', load: () => import('./radio-field/RadioFieldDoc') },
    {
      path: 'radio-group',
      title: 'Radio Group',
      load: () => import('./radio-group/RadioGroupDoc'),
    },
    { path: 'select', title: 'Select', load: () => import('./select-field/SelectFieldDoc') },
    { path: 'otp-input', title: 'OTP', load: () => import('./otp-field/OtpFieldDoc') },
    {
      path: 'date-picker',
      title: 'Date Picker',
      load: () => import('./datepicker-field/DatePickerFieldDoc'),
    },
    { path: 'phone-input', title: 'Phone', load: () => import('./phone-field/PhoneFieldDoc') },
    { path: 'tags-input', title: 'Tags', load: () => import('./tags-field/TagsFieldDoc') },
    {
      path: 'image-upload',
      title: 'Image Upload',
      load: () => import('./image-upload/ImageUploadFieldDoc'),
    },
    {
      path: 'color-input',
      title: 'Color Input',
      load: () => import('./color-field/ColorFieldDoc'),
    },
    {
      path: 'multi-step-form',
      title: 'Multi-Step Form',
      load: () => import('./multi-step-form/MultiStepFormDoc'),
    },
  ],
});
