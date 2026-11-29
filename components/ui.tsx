import { forwardRef } from 'react';
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
} from 'react';
import type { Accent } from '@/clinic.config';

export function BentoCard({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`bento-card ${className}`} {...props} />;
}
type ButtonProps = { variant?: 'surface' | 'primary' | 'plum'; children: ReactNode } & (
  | (AnchorHTMLAttributes<HTMLAnchorElement> & { href: string })
  | (ButtonHTMLAttributes<HTMLButtonElement> & { href?: never })
);
export function NeuButton({
  variant = 'surface',
  className = '',
  children,
  ...props
}: ButtonProps) {
  const classes = `neu-button button-${variant} ${className}`;
  if (props.href !== undefined)
    return (
      <a {...(props as AnchorHTMLAttributes<HTMLAnchorElement>)} className={classes}>
        {children}
      </a>
    );
  return (
    <button
      type="button"
      {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}
      className={classes}
    >
      {children}
    </button>
  );
}
export const NeuInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function NeuInput({ className = '', ...props }, ref) {
    return <input {...props} ref={ref} className={`neu-input ${className}`} />;
  },
);
export function IconWell({
  children,
  accent = 'teal',
  className = '',
}: {
  children: ReactNode;
  accent?: Accent;
  className?: string;
}) {
  return (
    <span className={`icon-well ${className}`} data-accent={accent} aria-hidden="true">
      {children}
    </span>
  );
}
export function SectionHeading({
  eyebrow,
  title,
  id,
  aside,
}: {
  eyebrow: string;
  title: string;
  id: string;
  aside?: ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        <p className="eyebrow section-kicker">
          <span />
          {eyebrow}
        </p>
        <h2 id={id}>{title}</h2>
      </div>
      {aside && <div className="heading-aside">{aside}</div>}
    </div>
  );
}
