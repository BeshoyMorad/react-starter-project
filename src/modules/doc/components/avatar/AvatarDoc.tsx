import { Avatar, AvatarFallback, AvatarImage } from '@/components';
import { ExamplesPage } from '@/modules/doc/shared/ExamplesPage';
import { AVATAR_DOC, AVATAR_IMAGE } from './avatar.doc';

const sized = (size: string, label: string, alt: string) => (
  <Avatar className={size}>
    <AvatarImage src={AVATAR_IMAGE} alt={alt} />
    <AvatarFallback>{label}</AvatarFallback>
  </Avatar>
);

export default function AvatarDoc() {
  return (
    <ExamplesPage
      content={AVATAR_DOC}
      previews={{
        basic: (
          <Avatar>
            <AvatarImage src={AVATAR_IMAGE} alt="User avatar" />
            <AvatarFallback>HK</AvatarFallback>
          </Avatar>
        ),
        fallback: (
          <Avatar>
            <AvatarFallback className="bg-primary-500 text-white">HK</AvatarFallback>
          </Avatar>
        ),
        size: (
          <div className="flex items-center gap-4">
            {sized('size-8', 'SM', 'Small avatar')}
            {sized('size-12', 'MD', 'Medium avatar')}
            {sized('size-16', 'LG', 'Large avatar')}
          </div>
        ),
        user: (
          <div className="flex items-center gap-3">
            {sized('size-12', 'HK', 'Hisham Kamel')}
            <div>
              <p className="text-text-primary font-medium">Hisham Kamel</p>
              <p className="text-text-secondary text-sm">hisham@example.com</p>
            </div>
          </div>
        ),
      }}
    />
  );
}
