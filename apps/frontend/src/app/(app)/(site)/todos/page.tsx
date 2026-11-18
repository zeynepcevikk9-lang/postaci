import { Metadata } from 'next';
import { isGeneralServerSide } from '@gitroom/helpers/utils/is.general.server.side';
import { TodosComponent } from '@gitroom/frontend/components/todos/todos.component';

export const metadata: Metadata = {
  title: `${isGeneralServerSide() ? 'Postacı' : 'Gitroom'} Yapılacaklar`,
  description: '',
};

export default async function Page() {
  return <TodosComponent />;
}
