import clsx from 'clsx';
import { useState, type ImgHTMLAttributes } from 'react';
import { CategoryArt } from './art';

type Props = Pick<ImgHTMLAttributes<HTMLImageElement>, 'loading' | 'decoding' | 'className'> & {
  src: string;
  alt: string;
  icon?: string | null;
};

export function CatalogPhoto({ src, alt, icon, className, ...imageProps }: Props) {
  const [loaded, setLoaded] = useState('');
  return (
    <span role="img" aria-label={alt} className={clsx('grid place-items-center overflow-hidden bg-tile', className)}>
      <CategoryArt icon={icon} className="col-start-1 row-start-1 size-full min-h-0 min-w-0 object-contain" />
      <img {...imageProps} src={src} alt="" onLoad={() => setLoaded(src)} onError={() => setLoaded('')}
        className={clsx('col-start-1 row-start-1 size-full min-h-0 min-w-0 object-cover', loaded !== src && 'opacity-0')} />
    </span>
  );
}
