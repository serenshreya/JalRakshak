import { Link } from 'react-router-dom';
import imageCreditsData from '../data/image_credits.json';
import { Icon } from './icons/Icon';

export interface ImageCreditEntry {
  id: string;
  sourceFile: string;
  category: string;
  title: string;
  alt: string;
  captionNote: string;
  sourcePageUrl: string;
  author: string;
  license: string;
  licenseUrl: string;
  dateChecked: string;
  usedOn: string[];
  width: number;
  height: number;
  widths: number[];
}

export const IMAGE_CREDITS = imageCreditsData as ImageCreditEntry[];

export function ResponsivePhoto({
  entry,
  sizes = '(max-width: 767px) calc(100vw - 48px), (max-width: 1200px) calc(50vw - 48px), 560px',
}: {
  entry: ImageCreditEntry;
  sizes?: string;
}) {
  const avifSrcSet = entry.widths.map((w) => `/images/${entry.id}-${w}w.avif ${w}w`).join(', ');
  const webpSrcSet = entry.widths.map((w) => `/images/${entry.id}-${w}w.webp ${w}w`).join(', ');
  const fallbackWidth = entry.widths.includes(800) ? 800 : entry.widths[entry.widths.length - 1];

  return (
    <figure className="media-figure">
      <div className="media-figure__frame">
        <picture>
          <source type="image/avif" srcSet={avifSrcSet} sizes={sizes} />
          <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} />
          <img
            src={`/images/${entry.id}-${fallbackWidth}w.jpg`}
            alt={entry.alt}
            width={entry.width}
            height={entry.height}
            loading="lazy"
            decoding="async"
            className="media-figure__img"
          />
        </picture>
      </div>
      <figcaption className="media-figure__caption">
        <div className="media-figure__badge-row">
          <span className="badge badge--info">{entry.category}</span>
          <strong>Illustrative photo, not our data.</strong>
        </div>
        <p style={{ margin: '0.35rem 0 0.25rem' }}>{entry.captionNote}</p>
        <div className="media-figure__meta">
          <span>
            Author: {entry.author} · Licence:{' '}
            <a href={entry.licenseUrl} target="_blank" rel="noreferrer">
              {entry.license}
            </a>{' '}
            ·{' '}
            <a href={entry.sourcePageUrl} target="_blank" rel="noreferrer">
              Source
            </a>{' '}
            · <Link to="/image-credits">All credits</Link>
          </span>
        </div>
      </figcaption>
    </figure>
  );
}

export function PrototypePhotoPlaceholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <figure className="media-placeholder" aria-label={`Prototype photo coming: ${title}`}>
      <div className="media-placeholder__canvas">
        <Icon name="chamber" size={28} />
        <span className="badge badge--warn">Prototype photo coming</span>
        <strong style={{ fontSize: 'var(--text-base)' }}>{title}</strong>
        <p
          style={{
            margin: 0,
            maxWidth: '52ch',
            fontSize: 'var(--text-sm)',
            color: 'var(--color-ink-muted)',
          }}
        >
          {description}
        </p>
      </div>
    </figure>
  );
}
