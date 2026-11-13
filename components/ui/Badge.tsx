// components/ui/Badge.tsx
// A reusable small badge for labels (Verified, Demo, Open, etc.)

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'verified' | 'demo' | 'open' | 'closed' | 'pending' | 'default';
  className?: string;
}

const VARIANT_STYLES: Record<NonNullable<BadgeProps['variant']>, string> = {
  verified: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
  demo:     'bg-amber-100 text-amber-700 border border-amber-200',
  open:     'bg-green-100 text-green-700 border border-green-200',
  closed:   'bg-red-100 text-red-700 border border-red-200',
  pending:  'bg-yellow-100 text-yellow-700 border border-yellow-200',
  default:  'bg-gray-100 text-gray-600 border border-gray-200',
};

export default function Badge({ children, variant = 'default', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${VARIANT_STYLES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
