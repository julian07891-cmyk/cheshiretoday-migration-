import React from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Share2, Facebook, MessageCircle, Mail, Copy } from 'lucide-react';
import { toast } from '../hooks/use-toast.js';

const itemClass = 'flex min-h-[44px] cursor-pointer select-none items-center gap-3 rounded-lg px-3 py-2 text-sm outline-none data-[highlighted]:bg-slate-100 dark:data-[highlighted]:bg-gray-700';

export default function ArticleShareMenu({ title, url }) {
  const shareData = { title, url };
  let nativeAvailable = false;
  try {
    nativeAvailable = typeof navigator !== 'undefined' && typeof navigator.share === 'function'
      && (typeof navigator.canShare !== 'function' || navigator.canShare(shareData));
  } catch (_) {
    // A blocked capability check must not hide the explicit sharing choices.
  }

  const handleNativeShare = async () => {
    try {
      await navigator.share(shareData);
    } catch (error) {
      if (error?.name !== 'AbortError') {
        toast({ title: 'Unable to open sharing', description: 'Please choose another sharing option.', variant: 'destructive' });
      }
    }
  };

  const handleCopyLink = async () => {
    try {
      if (typeof navigator.clipboard?.writeText !== 'function') throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(url);
      toast({ title: 'Link Copied!', description: 'Article link copied to clipboard!' });
    } catch (_) {
      toast({ title: 'Unable to copy link', description: 'Please use another sharing option or copy the page address.', variant: 'destructive' });
    }
  };

  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label="Share this article"
          className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-[#1E3A8A] hover:text-[#1E3A8A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2 dark:border-gray-600 dark:text-slate-200 dark:hover:border-blue-300 dark:hover:text-blue-300 dark:focus-visible:ring-offset-gray-900"
        >
          Share
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          aria-label="Share this article"
          align="end"
          sideOffset={6}
          collisionPadding={8}
          className="z-50 max-h-[var(--radix-dropdown-menu-content-available-height)] w-56 max-w-[calc(100vw-1rem)] overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 text-slate-700 shadow-xl dark:border-gray-700 dark:bg-gray-800 dark:text-slate-100"
        >
          {nativeAvailable && (
            <DropdownMenu.Item onSelect={handleNativeShare} className={itemClass}>
              <Share2 aria-hidden="true" className="h-4 w-4" />Share via device
            </DropdownMenu.Item>
          )}
          <DropdownMenu.Item asChild className={itemClass}>
            <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook">
              <Facebook aria-hidden="true" className="h-4 w-4" />Facebook
            </a>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild className={itemClass}>
            <a href={`https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp">
              <MessageCircle aria-hidden="true" className="h-4 w-4" />WhatsApp
            </a>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild className={itemClass}>
            <a href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`} aria-label="Share by email">
              <Mail aria-hidden="true" className="h-4 w-4" />Email
            </a>
          </DropdownMenu.Item>
          <DropdownMenu.Item onSelect={handleCopyLink} className={itemClass}>
            <Copy aria-hidden="true" className="h-4 w-4" />Copy article link
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
