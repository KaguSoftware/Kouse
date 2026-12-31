import { useCurrentSpaceId } from '@/core/spaces';
import { ListsScreen } from '@/features/shopping';

export default function ShoppingRoute() {
  return <ListsScreen spaceId={useCurrentSpaceId()} />;
}
