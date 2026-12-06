import { cn } from '@/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const AVATAR_SIZE = { sm: 'size-6', md: 'size-8', lg: 'size-10' } as const;
const TEXT_SIZE = { sm: 'text-2xs', md: 'text-xs', lg: 'text-sm' } as const;

export interface EntityAvatarProps {
  name: string;
  logo?: string | null;
  size?: keyof typeof AVATAR_SIZE;
}

/** A logo (or the name's first two letters) next to the name. */
export function EntityAvatar({ name, logo = null, size = 'md' }: EntityAvatarProps) {
  return (
    <div className="flex items-center gap-2.5">
      <Avatar className={AVATAR_SIZE[size]}>
        {logo && <AvatarImage src={logo} alt={name} />}
        <AvatarFallback className={cn('bg-bg-primary-default/10', TEXT_SIZE[size])}>
          <span className="text-text-default uppercase">{name.slice(0, 2)}</span>
        </AvatarFallback>
      </Avatar>

      <span className="text-text-default truncate text-sm">{name}</span>
    </div>
  );
}
