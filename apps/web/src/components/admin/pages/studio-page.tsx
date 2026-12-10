'use client';
import { useAdmin } from '../admin-context';
import RoomStudio from '../room-studio';

/** Room Studio: the shape of the room and where each painting hangs. Its 3D code loads only here. */
export function StudioPage() {
  const {settings, works, total, loadMore} = useAdmin();
  return <div className="dashboard-view">
    {settings && <RoomStudio settings={settings} works={works} loadMore={works.length < total ? loadMore : undefined} />}
  </div>;
}
