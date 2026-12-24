export * from './types';
export * from './multi-step-form';
export * from './emoji-picker';

import { InputText } from './input-text/InputText';
import { Textarea } from './textarea/Textarea';
import { InputNumber } from './input-number/InputNumber';
import { InputPassword } from './input-password/InputPassword';
import { InputOtp } from './input-otp/InputOtp';
import { Switch } from './switch/Switch';
import { Slider } from './slider/Slider';
import { EmojiPicker } from './emoji-picker/EmojiPicker';
import { Checkbox } from './checkbox/Checkbox';
import { CheckboxGroup } from './checkbox-group/CheckboxGroup';
import { Radio } from './radio/Radio';
import { RadioGroup } from './radio-group/RadioGroup';
import { Select } from './select/Select';
import { DatePicker } from './date-picker/DatePicker';
import { PhoneInput } from './phone/PhoneInput';
import { TagsInput } from './tags-input/TagsInput';
import { InputColor } from './input-color/InputColor';
import { TextAreaWithMedia } from './textarea/TextAreaWithMedia';
import { lazyField } from './shared/lazyField';

// ── Loading Skeletons for Heavy Fields ───────────────────────────────────────
import { ImageUploadSkeleton } from './image-upload/ImageUploadSkeleton';
import { FileUploadSkeleton } from './file-upload/FileUploadSkeleton';
import { EditorSkeleton } from './editor/EditorSkeleton';
import { InfiniteScrollSelectSkeleton } from './infinite-scroll-select/InfiniteScrollSelectSkeleton';

export const Field = {
  Text: InputText,
  Textarea: Textarea,
  Number: InputNumber,
  Password: InputPassword,
  Otp: InputOtp,
  Switch: Switch,
  Slider: Slider,
  EmojiPicker: EmojiPicker,
  Checkbox: Checkbox,
  CheckboxGroup: CheckboxGroup,
  Radio: Radio,
  RadioGroup: RadioGroup,
  Select: Select,
  DatePicker: DatePicker,
  Phone: PhoneInput,
  TagsInput: TagsInput,
  Color: InputColor,
  TextareaWithMedia: TextAreaWithMedia,

  // ── Heavy / Specialized Fields (loaded on first use) ─────────────
  ImageUpload: lazyField(
    () => import('./image-upload/ImageUpload').then((m) => m.ImageUpload),
    ImageUploadSkeleton
  ),
  FileUpload: lazyField(
    () => import('./file-upload/FileUpload').then((m) => m.FileUpload),
    FileUploadSkeleton
  ),
  Editor: lazyField(() => import('./editor/Editor').then((m) => m.Editor), EditorSkeleton),
  InfiniteScrollSelect: lazyField(
    () =>
      import('./infinite-scroll-select/InfiniteScrollSelect').then((m) => m.InfiniteScrollSelect),
    InfiniteScrollSelectSkeleton
  ),
};
