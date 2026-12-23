'use client';

import { FileCode2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSidebarFlyoutSide } from '@/hooks/useSidebarSide';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { SOURCE_CODE_URL } from '@/utils/app';

// The rail entry that opens this build's source code in a new tab. AGPL-3.0 section 13:
// a modified version that people use over a network offers them its source, so it sits on
// the rail, which every space shows. Styled like a small `SidebarRailButton`, which only
// links inside the app.
export default function SidebarSourceLink() {
  const t = useTranslations('nav');
  const side = useSidebarFlyoutSide();
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <a
          href={SOURCE_CODE_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t('sourceCode')}
          className="relative flex size-9 items-center justify-center rounded-md text-subtle-foreground transition-colors outline-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        >
          <FileCode2 size={18} />
        </a>
      </TooltipTrigger>
      <TooltipContent side={side}>{t('sourceCode')}</TooltipContent>
    </Tooltip>
  );
}
