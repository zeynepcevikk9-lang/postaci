import { Metadata } from 'next';
import { isGeneralServerSide } from '@gitroom/helpers/utils/is.general.server.side';
import { BioComponent } from '@gitroom/frontend/components/bio/bio.component';

export const metadata: Metadata = {
  title: `${isGeneralServerSide() ? 'Postacı' : 'Gitroom'} Bio link`,
  description: '',
};

export default async function Page() {
  return <BioComponent />;
}
