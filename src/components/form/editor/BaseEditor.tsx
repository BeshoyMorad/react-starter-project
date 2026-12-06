import { useEffect, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { cn } from '@/utils';
import { EditorToolbar } from './EditorToolbar';
import './editor.css';
import type { BaseEditorProps } from './types';

export function BaseEditor({
  testId,
  value,
  onValueChange,
  onBlur,
  onFocus,
  placeholder = 'Type content here...',
  disabled = false,
  readOnly = false,
  minHeight = '160px',
  maxHeight = '480px',
  className,
  invalid = false,
  toolbarLabels,
  id,
  'aria-describedby': ariaDescribedBy,
}: BaseEditorProps) {
  // The editor is created once; its callbacks read the latest props through this ref.
  const latest = useRef({ onValueChange, onBlur, onFocus });
  useEffect(() => {
    latest.current = { onValueChange, onBlur, onFocus };
  });

  const editor = useEditor(
    {
      content: value ?? '',
      editable: !disabled && !readOnly,
      immediatelyRender: true,
      // The toolbar shows which marks are active, so it follows every change of the selection.
      shouldRerenderOnTransaction: true,
      extensions: [
        StarterKit.configure({
          heading: { levels: [1, 2, 3] },
          link: {
            openOnClick: false,
            HTMLAttributes: {
              class:
                'text-text-link underline underline-offset-2 hover:opacity-80 transition-opacity',
              target: '_blank',
              rel: 'noopener noreferrer',
            },
          },
        }),
        Placeholder.configure({
          placeholder,
          emptyEditorClass: 'is-editor-empty',
        }),
      ],
      editorProps: {
        attributes: {
          ...(id ? { id } : {}),
          ...(ariaDescribedBy ? { 'aria-describedby': ariaDescribedBy } : {}),
          ...(invalid ? { 'aria-invalid': 'true' } : {}),
          role: 'textbox',
          'aria-multiline': 'true',
        },
      },
      onUpdate: ({ editor: ed }) => latest.current.onValueChange(ed.isEmpty ? '' : ed.getHTML()),
      onBlur: ({ event }) => latest.current.onBlur?.(event),
      onFocus: ({ event }) => latest.current.onFocus?.(event),
    },
    // A new placeholder (a language switch) recreates the editor; the content comes from `value`.
    [placeholder]
  );

  // Keep editor content in sync when the value changes from outside
  useEffect(() => {
    if (!editor) return;
    const current = editor.isEmpty ? '' : editor.getHTML();
    if ((value ?? '') !== current) editor.commands.setContent(value ?? '', { emitUpdate: false });
  }, [editor, value]);

  // Sync disabled & readonly states
  useEffect(() => {
    editor?.setEditable(!disabled && !readOnly);
  }, [editor, disabled, readOnly]);

  return (
    <div
      data-test-id={testId}
      className={cn(
        'bg-bg-surface text-text-default relative flex w-full flex-col rounded-xl border-[1.5px] transition-colors',
        'border-border-disabled hover:border-border-primary focus-within:border-border-primary focus-within:ring-border-primary focus-within:ring-2',
        invalid &&
          'border-border-danger hover:border-border-danger focus-within:border-border-danger focus-within:ring-border-danger/20',
        disabled && 'bg-bg-disabled hover:border-border-disabled cursor-not-allowed opacity-60',
        className
      )}
    >
      {editor && !readOnly && (
        <EditorToolbar editor={editor} disabled={disabled} labels={toolbarLabels} testId={testId} />
      )}

      {/* A click on the empty space below the text still puts the caret in the editor. */}
      <div
        className="editor-content-wrapper overflow-y-auto px-4 py-3 text-sm"
        style={{ minHeight, maxHeight }}
        onClick={() => editor?.chain().focus().run()}
      >
        <EditorContent editor={editor} className="tiptap-container h-full focus:outline-none" />
      </div>
    </div>
  );
}
