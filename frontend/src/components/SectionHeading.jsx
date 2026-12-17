
export default function SectionHeading({ eyebrow, title, subtitle, center = true, light = false }) {
  return (
    <div className={`section-heading ${center ? 'is-centered' : ''}`}>
      {eyebrow && <span className="eyebrow section-eyebrow">{eyebrow}</span>}
      <h2 className={light ? 'text-ink' : ''}>{title}</h2>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}
