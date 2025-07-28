import React from 'react';
import { IonChip, IonLabel, IonIcon } from '@ionic/react';
import { checkmarkCircle, timeOutline, documentOutline, closeCircle } from 'ionicons/icons';
import { PostStatusProps, PostStatusEnum, StatusConfig } from '@/types/PostStatus';
import { getById } from '@/api/products';
import { useAlert } from '@/hooks/useAlert';
import { get } from 'lodash';
import './index.scss';

const PostStatus: React.FC<PostStatusProps> = ({ status = PostStatusEnum.DRAFT, isPublic = false, pid }) => {
  const { showAlert } = useAlert();

  // 根据状态返回对应的配置
  const getStatusConfig = (status: PostStatusEnum | string, isPublic: boolean): StatusConfig => {
    const publicText = isPublic ? '所有人可见' : '仅自己可见';
    
    switch (status) {
      case PostStatusEnum.APPROVED:
        return {
          text: `${publicText}`,
          color: 'success',
          icon: checkmarkCircle
        };
      case PostStatusEnum.UNDER_REVIEW:
        return {
          text: `审核中`,
          color: 'warning',
          icon: timeOutline
        };
      case PostStatusEnum.REJECTED:
        return {
          text: `未通过，点击查看原因`,
          color: 'danger',
          icon: closeCircle
        };
      case PostStatusEnum.DRAFT:
      default:
        return {
          text: `${publicText} 草稿`,
          color: 'medium',
          icon: documentOutline
        };
    }
  };

  // 处理审核拒绝状态的点击事件
  const handleRejectedClick = async () => {
    try {
      if (!pid) {
        showAlert('无法获取审核备注：缺少帖子ID');
        return;
      }
      if(status !== PostStatusEnum.REJECTED) {
        return;
      }
      const res = await getById({ pid });
      if (get(res, 'statusCode') === 200) {
        const reviewNote = get(res, 'data.reviewNote', '暂无审核备注');
        showAlert(reviewNote);
      } else {
        showAlert('获取审核备注失败');
      }
    } catch (error: any) {
      showAlert(get(error, 'response.data.message', '获取审核备注时发生错误'));
    }
  };

  const statusConfig = getStatusConfig(status, isPublic);

  return (
    <div className='post-status-container'>
      <IonChip 
        className={`status-chip status-${statusConfig.color} clickable`}
        onClick={handleRejectedClick}
      >
        <IonIcon icon={statusConfig.icon} />
        <IonLabel>{statusConfig.text}</IonLabel>
      </IonChip>
    </div>
  );
};

export default PostStatus; 