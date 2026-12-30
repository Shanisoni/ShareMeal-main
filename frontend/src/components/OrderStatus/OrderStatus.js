import { ORDER_STATUS } from '../../constants/orderStatus';
import Badge from '../Badge/Badge';

export default function OrderStatus({ status }) {
  const { label = status, icon, tone } = ORDER_STATUS[status] ?? {};
  return (
    <Badge icon={icon} tone={tone}>
      {label}
    </Badge>
  );
}
