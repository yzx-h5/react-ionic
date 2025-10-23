import { get, isEmpty, clone, throttle } from 'lodash';
import React, { useRef, useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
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
import { chevronBackOutline, exitOutline, settingsOutline, menuOutline, optionsOutline, sunnyOutline, moonOutline, keyOutline, languageOutline } from 'ionicons/icons';
import { menuController } from '@ionic/core/components';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { logout, sendEmail, retrievePassword } from '@/api/login';
import { SETUSERINFO, SETTOKEN, SETROUTES, SETLANGUAGE } from '@/redux/type';
import Avatar from '@/components/avatar';
import UploadFile from '@/components/upload-file';
import CustomInput from '@/components/custom-input';
import VerificationModal from '@/components/verification-modal';
import MessageNotification from '@/components/message-notification';
import { update } from '@/api/user';
import { getImageUrl } from '@/utils/common';
import { useTheme } from '@/hooks/themeContext';
import { getFirstAccessibleRoute } from '@/utils/routeUtils';
import { getUnreadCount } from '@/api/message';

const Header: React.FC<any> = ({ showMenu, setShowMenu = () => { }, ...props }) => {
  const token = useSelector((state: any) => state.token);
  const language = useSelector((state: any) => state.language);
  const routes = useSelector((state: any) => state.routes);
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
  
  // 消息相关状态
  const [unreadCount, setUnreadCount] = useState(0);
  
  const { startLoading, stopLoading } = useLoading();
  const [present] = useIonToast();
  const { showAlert } = useAlert();
  const dispatch = useDispatch();
  const history = useHistory();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { t, i18n } = useTranslation();
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isFetchingRef = useRef<boolean>(false);
  const lastFetchTimeRef = useRef<number>(0);

  useEffect(() => {
    console.log('🎯 Header mounted');
    init();
    
    return () => {
      console.log('🎯 Header unmounted');
    };
  }, []);

  useEffect(() => {
    // 只在有 token 时才获取未读消息数
    if (!token) {
      console.log('⚠️ No token, skipping unread count fetch');
      return;
    }

    console.log('📬 Setting up unread count polling, token:', token?.substring(0, 10) + '...');
    
    // 清理旧的定时器
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    
    // 立即获取一次（带防抖）
    const now = Date.now();
    if (now - lastFetchTimeRef.current > 5000) { // 5秒内不重复请求
      fetchUnreadCount();
    } else {
      console.log('⚠️ Skipping initial fetch, too soon since last fetch');
    }

    // 每60秒轮询一次
    pollingIntervalRef.current = setInterval(() => {
      console.log('⏰ Polling interval triggered');
      fetchUnreadCount();
    }, 60000);

    // 清理定时器
    return () => {
      console.log('🧹 Cleaning up unread count polling');
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    };
  }, [token]); // token 变化时重新设置定时器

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

  const fetchUnreadCount = async () => {
    // 避免在没有 token 时发送请求
    if (!token) {
      return;
    }

    // 防止并发请求
    if (isFetchingRef.current) {
      console.log('⚠️ Already fetching, skipping...');
      return;
    }

    // 防抖：5秒内不重复请求
    const now = Date.now();
    if (now - lastFetchTimeRef.current < 5000) {
      console.log('⚠️ Too soon since last fetch, skipping...');
      return;
    }

    try {
      isFetchingRef.current = true;
      lastFetchTimeRef.current = now;
      console.log('📬 Fetching unread count...');
      
      const res: any = await getUnreadCount();
      if (get(res, 'statusCode') === 200) {
        const count = get(res, 'data.unreadCount', 0);
        setUnreadCount(typeof count === 'number' ? count : 0);
        console.log('✅ Unread count updated:', count);
      }
    } catch (ex: any) {
      console.error('❌ Failed to fetch unread count:', ex);
    } finally {
      isFetchingRef.current = false;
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
        showAlert(t('header.passwordChangeSuccess'));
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

  const handleLogoClick = () => {
    // 智能路由跳转：优先跳转到 /dashboard/stats，如果没有权限则跳转到用户有权限的第一个路由
    const defaultRoute = '/dashboard/stats';
    const validPaths = routes.flatMap((route: any) => {
      const paths = [route.path];
      if (route.children) {
        paths.push(...route.children.map((child: any) => child.path));
      }
      return paths;
    }).filter(Boolean);
    
    const targetRoute = validPaths.includes(defaultRoute) 
      ? defaultRoute 
      : getFirstAccessibleRoute(routes) || '/dashboard';
    
    history.push(targetRoute);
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

  useEffect(() => {
    i18n.changeLanguage(language);
  }, [language, i18n]);

  const toggleLanguage = () => {
    const newLang = language === 'zh' ? 'en' : 'zh';
    dispatch({ type: SETLANGUAGE, data: newLang });
  };

  return (
    <>
      <IonToolbar>
        <IonButtons slot='start'>
          { location.pathname !== '/dashboard/stats' && (
            <IonButton className='back-btn' onClick={ handleBack }>
              <IonIcon slot='start' icon={ chevronBackOutline }></IonIcon>
              {t('header.back')}
            </IonButton>
          ) }
          <img src='/favicon.png' alt='Logo' className='logo-img' onClick={ handleLogoClick } />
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
        <div className='toggle-box' slot='end'>
          <MessageNotification 
            unreadCount={unreadCount} 
            onUpdateUnreadCount={() => {
              // 用户操作后不立即刷新，等待下一次轮询自动更新（最多60秒延迟）
              console.log('📬 User action completed, waiting for next poll to update count...');
            }}
          />
        </div>
        <div className='user-info-box' onClick={ openPopover } slot='end'>
          <Avatar docId={ userInfoState.avatar } alt={ userInfo.realName } />
        </div>
        <IonPopover className='popover-box' ref={ popover } isOpen={ popoverOpen } onDidDismiss={ () => setPopoverOpen(false) }>
          <IonFooter>
            <div className='logout-btn' onClick={ handleExit }>
              <IonIcon slot='icon-only' ios={ settingsOutline } md={ settingsOutline }></IonIcon>
              <span>{t('header.modifyInfo')}</span>
            </div>
          </IonFooter>
          <IonFooter>
            <div className='logout-btn' onClick={ toggleLanguage }>
              <IonIcon slot='icon-only' ios={ languageOutline } md={ languageOutline }></IonIcon>
              <span>{language === 'zh' ? 'English' : '中文'}</span>
            </div>
          </IonFooter>
          <IonFooter>
            <div className='logout-btn' id='change-password'>
              <IonIcon slot='icon-only' ios={ keyOutline } md={ keyOutline }></IonIcon>
              <span>{t('header.changePassword')}</span>
            </div>
            <IonAlert
              message={ t('header.sendVerificationCode', { email: userInfoState.email }) }
              trigger='change-password'
              cssClass='err-massage-alert'
              buttons={ [
                {
                  text: t('common.cancel'),
                  role: 'cancel',
                },
                {
                  text: t('common.confirm'),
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
              <span>{t('header.logout')}</span>
            </div>
            <IonAlert
              message={ t('header.logoutConfirm') }
              trigger='logout'
              cssClass='err-massage-alert'
              buttons={ [
                {
                  text: t('common.close'),
                  role: 'cancel',
                },
                {
                  text: t('common.ok'),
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
              aiEnabled={true}
              acceptedFileTypes={['image/*']}
              docId={userInfoState.avatar}
              handleChange={updateAvatar}
              maxSize={6}
            />
            <div className='information-input-box'>
              <CustomInput
                id='realName'
                type='text'
                label={t('user.realName')}
                labelPlacement='floating'
                form={ userInfo }
                value={ userInfo.realName }
                setValue={ setUserInfo }
                setTouched={ setTouched }
                handleWarningData={ handleWarningData }
                isTouched={ isTouched }
                requiredMessage={t('user.pleaseEnterRealName')}
                required
                clearInput
              />
              <CustomInput
                id='username'
                type='text'
                label={t('user.username')}
                labelPlacement='floating'
                form={ userInfo }
                value={ userInfo.username }
                setValue={ setUserInfo }
                setTouched={ setTouched }
                handleWarningData={ handleWarningData }
                isTouched={ isTouched }
                requiredMessage={t('user.pleaseEnterUsername')}
                required
                disabled
              />
              <CustomInput
                id='email'
                type='email'
                label={t('user.email')}
                labelPlacement='floating'
                form={ userInfo }
                value={ userInfo.email }
                setValue={ setUserInfo }
                setTouched={ setTouched }
                handleWarningData={ handleWarningData }
                isTouched={ isTouched }
                requiredMessage={t('user.pleaseEnterEmail')}
                disabled
              />
              <CustomInput
                id='role'
                type='text'
                label={t('user.role')}
                labelPlacement='floating'
                form={ userInfo }
                value={ userInfo.role }
                setValue={ setUserInfo }
                setTouched={ setTouched }
                handleWarningData={ handleWarningData }
                isTouched={ isTouched }
                requiredMessage={t('validation.required')}
                disabled
              />
            </div>
          </IonContent>
          <IonFooter className='ion-padding pd-t-0'>
            <IonButton className='orange-btn' disabled={ !isEmpty(warnings) } onClick={ () => updateUserInfo() }>{t('common.ok')}</IonButton>
            <IonButton className='white-btn mg-t-10' fill='clear' expand='block' onClick={ () => setIsOpen(false) }>
              {t('common.close')}
            </IonButton>
          </IonFooter>
        </IonModal>
      </IonToolbar>
    </>
  );
}

export default Header;