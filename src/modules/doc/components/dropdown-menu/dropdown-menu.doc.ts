import type { ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

export const DROPDOWN_MENU_DOC: ExamplesPageContent = {
  title: 'Dropdown Menu',
  description:
    'Displays a menu to the user, such as a set of actions or functions, triggered by a button or another interactive element.',
  importCode: `import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components';`,
  importDescription: 'Import the Dropdown Menu components from the shared components entry point.',
  examplesDescription: 'Explore the different ways to build and configure Dropdown Menus.',
  examples: [
    {
      key: 'basic',
      title: 'Basic Dropdown Menu',
      description: 'A simple dropdown menu containing a list of actions.',
      howToUse:
        'Wrap the menu with DropdownMenu, use DropdownMenuTrigger to open it, and place the menu items inside DropdownMenuContent.',
      code: `<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button testId="menu">Open Menu</Button>
  </DropdownMenuTrigger>

  <DropdownMenuContent>
    <DropdownMenuItem testId="profile">Profile</DropdownMenuItem>
    <DropdownMenuItem testId="settings">Settings</DropdownMenuItem>
    <DropdownMenuItem testId="logout">Logout</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`,
    },
    {
      key: 'group',
      title: 'Groups and Shortcuts',
      description:
        'Organize related menu items using groups, labels, separators, and keyboard shortcuts.',
      howToUse:
        'Use DropdownMenuGroup to group related items, DropdownMenuLabel for section titles, DropdownMenuSeparator for visual separation, and DropdownMenuShortcut to display keyboard shortcuts.',
      code: `<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button testId="account">Account</Button>
  </DropdownMenuTrigger>

  <DropdownMenuContent>
    <DropdownMenuLabel>My Account</DropdownMenuLabel>
    <DropdownMenuSeparator />

    <DropdownMenuGroup>
      <DropdownMenuItem testId="profile">
        Profile
        <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuItem testId="settings">
        Settings
        <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
      </DropdownMenuItem>
    </DropdownMenuGroup>

    <DropdownMenuSeparator />

    <DropdownMenuItem testId="logout">
      Logout
      <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`,
    },
    {
      key: 'checkboxRadio',
      title: 'Checkbox and Radio Items',
      description:
        'Use checkbox and radio items when users need to select or toggle options directly from the menu.',
      howToUse:
        'Pass checked and onCheckedChange to DropdownMenuCheckboxItem, and value and onValueChange to DropdownMenuRadioGroup.',
      codeArr: [
        {
          header: 'State',
          code: `const [showStatusBar, setShowStatusBar] = useState(true);
const [position, setPosition] = useState('bottom');`,
        },
        {
          header: 'TSX',
          code: `<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button testId="preferences">Preferences</Button>
  </DropdownMenuTrigger>

  <DropdownMenuContent>
    <DropdownMenuLabel>Appearance</DropdownMenuLabel>
    <DropdownMenuSeparator />

    <DropdownMenuCheckboxItem checked={showStatusBar} onCheckedChange={setShowStatusBar}>
      Show Status Bar
    </DropdownMenuCheckboxItem>

    <DropdownMenuSeparator />
    <DropdownMenuLabel>Position</DropdownMenuLabel>

    <DropdownMenuRadioGroup value={position} onValueChange={setPosition}>
      <DropdownMenuRadioItem value="top">Top</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="bottom">Bottom</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="right">Right</DropdownMenuRadioItem>
    </DropdownMenuRadioGroup>
  </DropdownMenuContent>
</DropdownMenu>`,
        },
      ],
    },
    {
      key: 'submenu',
      title: 'Submenu',
      description:
        'Create nested menus when additional actions need to be organized under a parent menu item.',
      howToUse:
        'Use DropdownMenuSub with DropdownMenuSubTrigger and DropdownMenuSubContent to create a nested menu.',
      code: `<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button testId="menu">Open Menu</Button>
  </DropdownMenuTrigger>

  <DropdownMenuContent>
    <DropdownMenuItem testId="profile">Profile</DropdownMenuItem>

    <DropdownMenuSub>
      <DropdownMenuSubTrigger>More Options</DropdownMenuSubTrigger>
      <DropdownMenuSubContent>
        <DropdownMenuItem testId="share">Share</DropdownMenuItem>
        <DropdownMenuItem testId="duplicate">Duplicate</DropdownMenuItem>
        <DropdownMenuItem testId="archive">Archive</DropdownMenuItem>
      </DropdownMenuSubContent>
    </DropdownMenuSub>

    <DropdownMenuSeparator />
    <DropdownMenuItem testId="logout">Logout</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`,
    },
  ],
};
