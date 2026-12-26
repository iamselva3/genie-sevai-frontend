import clsx from 'clsx';
import { useState, type ImgHTMLAttributes } from 'react';
import { categoryIcon } from '../lib/icons';

type Props = Pick<ImgHTMLAttributes<HTMLImageElement>, 'loading' | 'decoding' | 'className'> & {
  src: string;
  alt: string;
  icon?: string | null;
};

export function CatalogPhoto({ src, alt, icon, className, ...imageProps }: Props) {
  const [loaded, setLoaded] = useState('');
  const Icon = categoryIcon(icon);
  return (
    <span role="img" aria-label={alt} className={clsx('grid place-items-center overflow-hidden bg-tile', className)}>
      <Icon aria-hidden className="col-start-1 row-start-1 h-2/5 w-2/5 text-brand" strokeWidth={1.4} />
      <img {...imageProps} src={src} alt="" onLoad={() => setLoaded(src)} onError={() => setLoaded('')}
        className={clsx('col-start-1 row-start-1 size-full min-h-0 min-w-0 object-cover', loaded !== src && 'opacity-0')} />
    </span>
  );
}
