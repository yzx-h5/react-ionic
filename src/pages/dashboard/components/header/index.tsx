import { get, isEmpty, clone, throttle } from 'lodash';
import React, { useRef, useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory, useLocation } from 'react-router-dom';
import {
  IonAlert,
  IonButtons,
  IonToolbar,
  IonIcon,
  IonFooter,
  IonPopover,
  IonButton,
  IonModal,
  IonContent,
  useIonToast,
} from '@ionic/react';
import { chevronBackOutline, exitOutline, settingsOutline, menuOutline, optionsOutline, sunnyOutline, moonOutline, keyOutline } from 'ionicons/icons';
import { menuController } from '@ionic/core/components';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { logout, sendEmail, retrievePassword } from '@/api/login';
import { SETUSERINFO, SETTOKEN, SETROUTES } from '@/redux/type';
import Avatar from '@/components/avatar';
import UploadFile from '@/components/upload-file';
import CustomInput from '@/components/custom-input';
import VerificationModal from '@/components/verification-modal';
import { update } from '@/api/user';
import { getImageUrl } from '@/utils/common';
import { useTheme } from '@/hooks/themeContext';

const Header: React.FC<any> = ({ showMenu, setShowMenu = () => { }, ...props }) => {
  const token = useSelector((state: any) => state.token);
  const userInfoState = clone(useSelector((state: any) => state.userInfo));
  const [userInfo, setUserInfo] = useState(userInfoState);
  const popover = useRef<HTMLIonPopoverElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isTouched, setTouched] = useState<boolean>(false);
  const [warnings, setWarnings] = useState<Array<any>>([]);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [avatarSrc, setAvatarSrc] = useState<any>('');
  
  // 修改密码相关状态
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [code, setCode] = useState<string>('');
  const [sessionID, setSessionID] = useState('');
  
  const { startLoading, stopLoading } = useLoading();
  const [present] = useIonToast();
  const { showAlert } = useAlert();
  const dispatch = useDispatch();
  const history = useHistory();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    try {
      startLoading();
      setAvatarSrc(await getImageUrl(userInfoState.avatar, token));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const handleLoginOut = async () => {
    try {
      await startLoading();
      const res: any = await logout();
      const statusCode = get(res, 'statusCode');
      if (statusCode === 200) {
        dispatch({ type: SETTOKEN, data: '' });
        dispatch({ type: SETUSERINFO, data: {} });
        dispatch({ type: SETROUTES, data: [] });
        setUserInfo({})
        history.push('/');
        await menuController.close('first-menu')
        return
      }
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  }

  const handleExit = () => {
    setUserInfo(userInfoState);
    setIsOpen(true);
  };

  // 处理修改密码按钮点击 - 先显示确认对话框
  const handleChangePassword = () => {
    setPopoverOpen(false); // 先关闭popover
  };

  // 实际发送验证码邮件
  const sendVerificationEmail = async () => {
    try {
      await startLoading();
      const res: any = await sendEmail({ email: userInfoState.email });
      const statusCode = get(res, 'statusCode');
      if (statusCode === 200) {
        setChangePasswordOpen(true);
        present({
          message: `Send ${res.message}!`,
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
        setCode('');
        setSessionID(res.data);
        return
      }
      throw new Error(res.message);
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const throttledSendEmail = throttle(sendVerificationEmail, 2000);

  const handleCodeChange = (value: string) => {
    setCode(value);
  };

  const handlePasswordChange = async (params: any) => {
    try {
      await startLoading();
      const res: any = await retrievePassword(params);
      const statusCode = get(res, 'statusCode');
      if (statusCode === 200) {
        showAlert('密码已修改成功，请重新登录');
        setChangePasswordOpen(false);
        
        // 清除缓存并退出登录
        dispatch({ type: SETTOKEN, data: '' });
        dispatch({ type: SETUSERINFO, data: {} });
        dispatch({ type: SETROUTES, data: [] });
        setUserInfo({});
        history.push('/');
        await menuController.close('first-menu');
        return
      }
      throw new Error(res.message);
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const closePasswordModal = () => {
    setChangePasswordOpen(false);
    setCode('');
  };

  const openPopover = (e: any) => {
    popover.current!.event = e;
    setTouched(true);
    setPopoverOpen(true);
  };

  const updateAvatar = (docId: string) => {
    if (docId) {
      setUserInfo({ ...userInfo, avatar: docId })
    }
  };

  const updateUserInfo = async () => {
    try {
      setTouched(true);
      if (!isEmpty(warnings)) {
        return
      }
      startLoading();
      const res = await update(userInfo);
      if (get(res, 'statusCode') === 200) {
        dispatch({ type: SETUSERINFO, data: res.data });
        present({
          message: get(res, 'message'),
          duration: 1500,
          color: 'light',
          position: 'top',
          animated: true
        });
        setIsOpen(false);
        setAvatarSrc(await getImageUrl(get(res, 'data.avatar'), token));
        return;
      }
      throw new Error(get(res, 'message'));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
      return [];
    } finally {
      stopLoading();
    }
  }

  const handleBack = () => {
    history.goBack();
  };

  const handleWarningData = (data: any) => {
    if (data.message) {
      setWarnings([data]);
      return
    }
    if (!isEmpty(warnings.filter(item => item.id === data.id))) {
      setWarnings([]);
    }
  };

  useEffect(() => {
    document.body.classList.remove('light', 'dark');
    document.body.classList.add(theme);
  }, [theme]);

  return (
    <>
      <IonToolbar>
        <IonButtons slot='start'>
          { location.pathname !== '/dashboard/stats' && (
            <IonButton className='back-btn' onClick={ handleBack }>
              <IonIcon slot='start' icon={ chevronBackOutline }></IonIcon>
               Back
            </IonButton>
          ) }
          <img src='/favicon.png' alt='Logo' className='logo-img' onClick={() => history.push('/dashboard/stats')} />
          <IonButton className='pc-menu-btn' onClick={ async () => { setShowMenu(!showMenu) } }>
            <IonIcon slot='start' icon={ showMenu ? menuOutline : optionsOutline }></IonIcon>
          </IonButton>
          <IonButton className='menu-btn' onClick={ async () => { await menuController.open('first-menu') } }>
            <IonIcon slot='start' icon={ menuOutline }></IonIcon>
          </IonButton>
 
        </IonButtons>
        <div className='toggle-box' slot='end'>
          { theme === 'light' ? <IonIcon onClick={ toggleTheme } icon={ moonOutline }></IonIcon> : <IonIcon onClick={ toggleTheme } icon={ sunnyOutline }></IonIcon> }
        </div>
        <div className='user-info-box' onClick={ openPopover } slot='end'>
          <Avatar docId={ userInfoState.avatar } alt={ userInfo.realName } />
        </div>
        <IonPopover className='popover-box' ref={ popover } isOpen={ popoverOpen } onDidDismiss={ () => setPopoverOpen(false) }>
          <IonFooter>
            <div className='logout-btn' onClick={ handleExit }>
              <IonIcon slot='icon-only' ios={ settingsOutline } md={ settingsOutline }></IonIcon>
              <span>修改信息</span>
            </div>
          </IonFooter>
          <IonFooter>
            <div className='logout-btn' id='change-password'>
              <IonIcon slot='icon-only' ios={ keyOutline } md={ keyOutline }></IonIcon>
              <span>修改密码</span>
            </div>
            <IonAlert
              message={ `发送验证码到邮箱：${userInfoState.email}?` }
              trigger='change-password'
              cssClass='err-massage-alert'
              buttons={ [
                {
                  text: '取消',
                  role: 'cancel',
                },
                {
                  text: '确定',
                  role: 'confirm',
                  handler: () => {
                    throttledSendEmail();
                  },
                },
              ] }
              onDidDismiss={ ({ detail }) => console.log(`Dismissed with role: ${detail.role}`) }
            ></IonAlert>
          </IonFooter>
          <IonFooter>
            <div className='logout-btn' id='logout'>
              <IonIcon slot='icon-only' ios={ exitOutline } md={ exitOutline }></IonIcon>
              <span>退出登录</span>
            </div>
            <IonAlert
              message={ `Do you want to log out?` }
              trigger='logout'
              cssClass='err-massage-alert'
              buttons={ [
                {
                  text: 'Close',
                  role: 'cancel',
                },
                {
                  text: 'OK',
                  role: 'confirm',
                  handler: () => {
                    handleLoginOut();
                  },
                },
              ] }
              onDidDismiss={ ({ detail }) => console.log(`Dismissed with role: ${detail.role}`) }
            ></IonAlert>
          </IonFooter>
        </IonPopover>
        
        {/* 修改密码弹窗 */}
        <VerificationModal
          isOpen={changePasswordOpen}
          onClose={closePasswordModal}
          email={userInfoState.email}
          sessionID={sessionID}
          onSubmit={handlePasswordChange}
          type="forget"
          code={code}
          onCodeChange={handleCodeChange}
        />

        <IonModal className='information-modal' isOpen={ isOpen } onIonModalDidDismiss={ () => { setIsOpen(false) } }>
          <IonContent className='ion-padding'>
            <UploadFile
              type='avatar'
              image={ avatarSrc }
              UploadFile={ userInfoState.avatar }
              handleChange={ updateAvatar }
              maxSize={ 6 }
              fileTypes={ ['images'] }
            >
            </UploadFile>
            <div className='information-input-box'>
              <CustomInput
                id='realName'
                type='text'
                label='realName'
                labelPlacement='floating'
                form={ userInfo }
                value={ userInfo.realName }
                setValue={ setUserInfo }
                setTouched={ setTouched }
                handleWarningData={ handleWarningData }
                isTouched={ isTouched }
                requiredMessage='Please enter your real name'
                required
                clearInput
              />
              <CustomInput
                id='username'
                type='text'
                label='username'
                labelPlacement='floating'
                form={ userInfo }
                value={ userInfo.username }
                setValue={ setUserInfo }
                setTouched={ setTouched }
                handleWarningData={ handleWarningData }
                isTouched={ isTouched }
                requiredMessage='Please enter your real name'
                required
                disabled
              />
              <CustomInput
                id='email'
                type='email'
                label='email'
                labelPlacement='floating'
                form={ userInfo }
                value={ userInfo.email }
                setValue={ setUserInfo }
                setTouched={ setTouched }
                handleWarningData={ handleWarningData }
                isTouched={ isTouched }
                requiredMessage='Please enter your real name'
                disabled
              />
              <CustomInput
                id='role'
                type='text'
                label='role'
                labelPlacement='floating'
                form={ userInfo }
                value={ userInfo.role }
                setValue={ setUserInfo }
                setTouched={ setTouched }
                handleWarningData={ handleWarningData }
                isTouched={ isTouched }
                requiredMessage='Please enter your real name'
                disabled
              />
            </div>
          </IonContent>
          <IonFooter className='ion-padding pd-t-0'>
            <IonButton className='orange-btn' disabled={ !isEmpty(warnings) } onClick={ () => updateUserInfo() }>OK</IonButton>
            <IonButton className='white-btn mg-t-10' fill='clear' expand='block' onClick={ () => setIsOpen(false) }>
              Close
            </IonButton>
          </IonFooter>
        </IonModal>
      </IonToolbar>
    </>
  );
}

export default Header;