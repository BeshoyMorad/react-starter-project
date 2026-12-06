import { useState, type ReactNode } from 'react';
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components';
import { ExamplesPage } from '@/modules/doc/shared/ExamplesPage';
import { DROPDOWN_MENU_DOC } from './dropdown-menu.doc';

function Menu({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button testId={`dropdown-doc-${id}`}>{label}</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>{children}</DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function DropdownMenuDoc() {
  const [showStatusBar, setShowStatusBar] = useState(true);
  const [position, setPosition] = useState('bottom');

  return (
    <ExamplesPage
      content={DROPDOWN_MENU_DOC}
      previews={{
        basic: (
          <Menu id="basic" label="Open Menu">
            <DropdownMenuItem testId="dropdown-doc-profile">Profile</DropdownMenuItem>
            <DropdownMenuItem testId="dropdown-doc-settings">Settings</DropdownMenuItem>
            <DropdownMenuItem testId="dropdown-doc-logout">Logout</DropdownMenuItem>
          </Menu>
        ),
        group: (
          <Menu id="group" label="Account">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem testId="dropdown-doc-group-profile">
                Profile
                <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem testId="dropdown-doc-group-settings">
                Settings
                <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem testId="dropdown-doc-group-logout">
              Logout
              <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
            </DropdownMenuItem>
          </Menu>
        ),
        checkboxRadio: (
          <Menu id="preferences" label="Preferences">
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
          </Menu>
        ),
        submenu: (
          <Menu id="submenu" label="Open Menu">
            <DropdownMenuItem testId="dropdown-doc-sub-profile">Profile</DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>More Options</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem testId="dropdown-doc-share">Share</DropdownMenuItem>
                <DropdownMenuItem testId="dropdown-doc-duplicate">Duplicate</DropdownMenuItem>
                <DropdownMenuItem testId="dropdown-doc-archive">Archive</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem testId="dropdown-doc-sub-logout">Logout</DropdownMenuItem>
          </Menu>
        ),
      }}
    />
  );
}
