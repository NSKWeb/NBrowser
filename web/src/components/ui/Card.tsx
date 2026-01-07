import { cn } from '@/lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export function Card({ children, className, hover = false }: CardProps) {
  return (
    <div
      className={cn(
        'bg-dark-800/40 backdrop-blur-sm border border-dark-700/50 rounded-xl p-6 transition-all duration-200',
        hover && 'hover:bg-dark-800/60 hover:border-dark-600/50 hover:shadow-lg',
        className
      )}
    >
      {children}
    </div>
  );
}
