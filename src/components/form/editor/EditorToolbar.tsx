import { useState } from 'react';
import type { Editor } from '@tiptap/react';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/icon';
import { Tooltip } from '@/components/tooltip';
import { PopoverRoot, PopoverContent, PopoverAnchor } from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { cn } from '@/utils';
import { mergeLabels } from '@/utils/labels';
import { defaultEditorToolbarLabels, type EditorToolbarLabels } from './labels';
import { getHistoryGroup, getHeadingsGroup, getMarksGroup, getBlocksGroup } from './toolbarItems';

interface EditorToolbarProps {
  editor: Editor;
  disabled?: boolean;
  testId: string;
  labels?: Partial<EditorToolbarLabels>;
}

const activeClass = 'bg-bg-primary-default/20 text-primary-400 font-bold';

export function EditorToolbar({ editor, disabled = false, testId, labels }: EditorToolbarProps) {
  const text = mergeLabels(defaultEditorToolbarLabels, labels);
  const [isLinkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');

  const openLinkPopover = () => {
    setLinkUrl(editor.getAttributes('link').href || '');
    setLinkOpen(true);
  };

  const applyLink = () => {
    const url = linkUrl.trim();
    if (!url) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
    } else {
      const href = /^https?:\/\//i.test(url) || /^mailto:/i.test(url) ? url : `https://${url}`;
      editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
    }
    setLinkOpen(false);
  };

  const removeLink = () => {
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
    setLinkUrl('');
    setLinkOpen(false);
  };

  const groups = [
    getHistoryGroup(editor),
    getHeadingsGroup(editor),
    getMarksGroup(editor),
    getBlocksGroup(editor),
  ];
  const linkActive = editor.isActive('link');

  return (
    <div className="bg-bg-surface/50 border-border-disabled/50 flex flex-wrap items-center gap-1 rounded-t-xl border-b p-1.5">
      {groups.map((group, groupIndex) => (
        <div key={groupIndex} className="contents">
          <div className="flex items-center gap-0.5">
            {group.map((item) => {
              const active = Boolean(item.isActive?.());
              return (
                <Tooltip
                  key={item.id}
                  trigger={
                    <Button
                      variant={active ? 'default' : 'ghost'}
                      outline={active}
                      size="icon-sm"
                      aria-label={text[item.id]}
                      aria-pressed={item.isActive ? active : undefined}
                      disabled={disabled || (item.disabled?.() ?? false)}
                      testId={`${testId}-${item.id}-btn`}
                      className={cn('size-7 p-0', active && activeClass, item.class)}
                      onClick={item.action}
                    >
                      <Icon icon={item.icon} />
                    </Button>
                  }
                >
                  {text[item.id]}
                </Tooltip>
              );
            })}
          </div>
          <div className="bg-border-disabled/50 mx-1 h-4 w-px" />
        </div>
      ))}

      <div className="flex items-center gap-0.5">
        <PopoverRoot open={isLinkOpen} onOpenChange={setLinkOpen}>
          <PopoverAnchor asChild>
            <span>
              <Tooltip
                trigger={
                  <Button
                    variant={linkActive ? 'default' : 'ghost'}
                    outline={linkActive}
                    size="icon-sm"
                    aria-label={text.link}
                    disabled={disabled}
                    testId={`${testId}-link-btn`}
                    className={cn('size-7 p-0', linkActive && activeClass)}
                    onClick={openLinkPopover}
                  >
                    <Icon icon="hugeicons--link-01" />
                  </Button>
                }
              >
                {text.link}
              </Tooltip>
            </span>
          </PopoverAnchor>

          <PopoverContent className="w-80 p-3" align="start">
            <div className="space-y-3">
              <div className="text-text-default text-xs font-semibold">{text.linkTitle}</div>
              <Input
                value={linkUrl}
                placeholder="https://example.com"
                className="h-9 text-xs"
                onChange={(event) => setLinkUrl(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    applyLink();
                  }
                }}
              />
              <div className="flex items-center justify-end gap-2">
                {linkActive && (
                  <Button
                    variant="danger"
                    outline
                    size="sm"
                    testId={`${testId}-link-remove-btn`}
                    className="h-7 px-2 text-xs"
                    onClick={removeLink}
                  >
                    {text.linkRemove}
                  </Button>
                )}
                <Button
                  variant="default"
                  size="sm"
                  testId={`${testId}-link-apply-btn`}
                  className="h-7 px-3 text-xs"
                  onClick={applyLink}
                >
                  {text.linkApply}
                </Button>
              </div>
            </div>
          </PopoverContent>
        </PopoverRoot>

        <Tooltip
          trigger={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={text.clearFormatting}
              disabled={disabled}
              testId={`${testId}-clear-formatting-btn`}
              className="size-7 p-0"
              onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}
            >
              <Icon icon="hugeicons--text-clear" />
            </Button>
          }
        >
          {text.clearFormatting}
        </Tooltip>
      </div>
    </div>
  );
}
