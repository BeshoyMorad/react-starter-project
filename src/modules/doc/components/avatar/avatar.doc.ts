import type { ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

export const AVATAR_IMAGE = 'https://i.pravatar.cc/150?img=12';

export const AVATAR_DOC: ExamplesPageContent = {
  title: 'Avatar',
  description:
    "An avatar component for displaying a user's profile image with a fallback when the image is unavailable.",
  importCode: `import { Avatar, AvatarImage, AvatarFallback } from '@/components';`,
  importDescription: 'Import the Avatar components from the shared components library.',
  examplesDescription: 'Common usage examples of the Avatar component.',
  examples: [
    {
      key: 'basic',
      title: 'Basic',
      description: 'Display an avatar image with a fallback value.',
      howToUse:
        'Use AvatarImage for the profile image and AvatarFallback for the content displayed when the image is unavailable.',
      code: `<Avatar>
  <AvatarImage src="${AVATAR_IMAGE}" alt="User avatar" />
  <AvatarFallback>HK</AvatarFallback>
</Avatar>`,
    },
    {
      key: 'fallback',
      title: 'Fallback',
      description: 'Display initials or custom content without using a profile image.',
      howToUse: 'Use AvatarFallback inside Avatar when no profile image is available.',
      code: `<Avatar>
  <AvatarFallback className="bg-primary-500 text-white">HK</AvatarFallback>
</Avatar>`,
    },
    {
      key: 'size',
      title: 'Custom Size',
      description: 'Customize the avatar size using Tailwind CSS utility classes.',
      howToUse:
        'Pass a size utility class such as size-8, size-12, or size-16 to the Avatar component.',
      code: `<div className="flex items-center gap-4">
  <Avatar className="size-8">
    <AvatarImage src="${AVATAR_IMAGE}" alt="Small avatar" />
    <AvatarFallback>SM</AvatarFallback>
  </Avatar>
  <Avatar className="size-12">
    <AvatarImage src="${AVATAR_IMAGE}" alt="Medium avatar" />
    <AvatarFallback>MD</AvatarFallback>
  </Avatar>
  <Avatar className="size-16">
    <AvatarImage src="${AVATAR_IMAGE}" alt="Large avatar" />
    <AvatarFallback>LG</AvatarFallback>
  </Avatar>
</div>`,
    },
    {
      key: 'user',
      title: 'User Profile',
      description: 'Combine an avatar with user information to create a profile display.',
      howToUse: 'Use the Avatar component alongside text content such as the user name and email.',
      code: `<div className="flex items-center gap-3">
  <Avatar className="size-12">
    <AvatarImage src="${AVATAR_IMAGE}" alt="Hisham Kamel" />
    <AvatarFallback>HK</AvatarFallback>
  </Avatar>
  <div>
    <p className="font-medium">Hisham Kamel</p>
    <p className="text-sm text-muted-foreground">hisham@example.com</p>
  </div>
</div>`,
    },
  ],
};
