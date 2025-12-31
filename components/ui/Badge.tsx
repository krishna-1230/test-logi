'use client';

interface BadgeProps {
  status: string;
  className?: string;
}

export default function Badge({ status, className = '' }: BadgeProps) {
  const statusClass = `badge-${status.toLowerCase().replace('_', '-')}`;
  
  return (
    <span className={`badge ${statusClass} ${className}`}>
      {status.replace('_', ' ')}
    </span>
  );
}
