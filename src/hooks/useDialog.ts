import { useState } from 'react';

export function useDialog(initialState: boolean = false) {
  const [isOpen, setIsOpen] = useState(initialState);

  return {
    isOpen,
    setIsOpen,
    openDialog: () => setIsOpen(true),
    closeDialog: () => setIsOpen(false),
    toggleDialog: () => setIsOpen((open) => !open),
  };
}
