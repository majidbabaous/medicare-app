import { Badge } from '@/components/ui/badge';
import { getStatusLabel, getStatusColor } from '@/lib/utils';

interface StatusBadgeProps {
  status: string;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <Badge className={getStatusColor(status)} variant="secondary">
      {getStatusLabel(status)}
    </Badge>
  );
}
