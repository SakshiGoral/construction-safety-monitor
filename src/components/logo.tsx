import { Hardhat } from 'lucide-react';

export function Logo({ className }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center bg-primary text-primary-foreground rounded-lg p-2 ${className}`}>
      <Hardhat className="h-6 w-6" />
    </div>
  );
}
