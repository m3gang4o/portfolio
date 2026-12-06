export default function GalleryImages({ images, tabIndex }) {
  return images.map(({ src, alt, label, caption, width, height }) => {
    const description = alt || label || caption;
    return (
      <figure key={src}>
        <a href={src} target="_blank" rel="noreferrer" tabIndex={tabIndex} aria-label={`Open full-size image: ${description}`}>
          <img src={src} alt={description} width={width} height={height} loading="lazy" />
        </a>
        {(label || caption) && <figcaption>{label && <strong>{label}</strong>}{caption}</figcaption>}
      </figure>
    );
  });
}
