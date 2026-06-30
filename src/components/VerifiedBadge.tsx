import { BadgeCheck } from "lucide-react";

interface VerifiedBadgeProps {
  verified: boolean;
}

export function VerifiedBadge({ verified }: VerifiedBadgeProps) {
  if (!verified) return null;
  return (
    <BadgeCheck 
      className="w-4 h-4 text-blue-500 inline-block ml-1.5 align-middle select-none" 
    />
  );
}
