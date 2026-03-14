import type { ReactNode } from 'react';

export function SectionCard({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return <div className={`section-card ${className ?? ''}`.trim()}>{children}</div>;
}
