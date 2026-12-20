import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading movies...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-gray-400">
      <Loader2 className="h-8 w-8 animate-spin text-[#E50914] mb-3" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
