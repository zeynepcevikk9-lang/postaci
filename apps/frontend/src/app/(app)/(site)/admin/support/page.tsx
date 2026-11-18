export const dynamic = 'force-dynamic';
import { AdminSupportComponent } from '@gitroom/frontend/components/admin/admin-support.component';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Postacı Yönetim: Destek talepleri',
  description: '',
};

export default async function Page() {
  return (
    <div className="bg-newBgColorInner flex-1 min-w-0 flex-col flex p-[20px] gap-[12px]">
      <AdminSupportComponent />
    </div>
  );
}
