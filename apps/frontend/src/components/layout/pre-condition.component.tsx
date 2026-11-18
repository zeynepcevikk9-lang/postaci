import React, { FC, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { ModalWrapperComponent } from '@gitroom/frontend/components/new-launch/modal.wrapper.component';
import { useModals } from '@gitroom/frontend/components/layout/new-modal';
import { Button } from '@gitroom/react/form/button';
import { useT } from '@gitroom/react/translation/get.transation.service.client';

export const PreConditionComponentModal: FC = () => {
  const modal = useModals();
  const t = useT();
  return (
    <div className="flex flex-col gap-[16px]">
      <div className="whitespace-pre-line">
        {t(
          'precondition_text',
          'Bu kanal daha önce başka bir Postacı hesabına bağlanmıştı.\nDeneme süresinde bağlamak için denemeyi şimdi bitirebilirsiniz: planınızın ilk ödemesi deneme sonunda değil bugün alınır, ek bir ücret eklenmez.\n\n** Bu ödemenin kesin olduğunu ve iade edilemeyeceğini unutmayın.\nDenemeyi yalnızca kurumun yöneticisi ya da süper yöneticisi bitirip ödeme yapabilir.'
        )}
      </div>
      <div className="flex gap-[2px] justify-center">
        <Button
          onClick={() => (window.location.href = '/billing?finishTrial=true')}
        >
          {t('end_trial_pay_now', 'Denemeyi bitir ve şimdi öde')}
        </Button>
        <Button onClick={modal.closeCurrent} secondary={true}>
          {t('cancel', 'İptal')}
        </Button>
      </div>
    </div>
  );
};
export const PreConditionComponent: FC = () => {
  const modal = useModals();
  const t = useT();
  const query = useSearchParams();
  useEffect(() => {
    if (query.get('precondition')) {
      modal.openModal({
        title: t('suspicious_activity', 'Şüpheli etkinlik algılandı'),
        withCloseButton: true,
        classNames: {
          modal: 'text-textColor',
        },
        children: <PreConditionComponentModal />,
      });
    }
  }, []);
  return null;
};
