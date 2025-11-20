import { get, isEmpty, clone, throttle } from 'lodash';
import React, { Suspense, useRef, useState, useEffect } from 'react';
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
  IonSpinner,
} from '@ionic/react';
import { chevronBackOutline, exitOutline, settingsOutline, menuOutline, optionsOutline, sunnyOutline, moonOutline, keyOutline, languageOutline, cloudOutline } from 'ionicons/icons';
import { menuController } from '@ionic/core/components';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { logout, sendEmail, retrievePassword } from '@/api/login';
import { SETUSERINFO, SETTOKEN, SETROUTES, SETLANGUAGE } from '@/redux/type';
import { RootState, WarningData, UserInfo } from '@/redux/types';
import { RouteTreeNode } from '@/types/RouteTree';
import { RetrievePassword } from '@/types/RetrievePassword';
import { ApiResponse } from '@/redux/types';
import Avatar from '@/components/avatar';
import UploadFile from '@/components/upload-file';
import CustomInput from '@/components/custom-input';
import VerificationModal from '@/components/verification-modal';
import MessageNotification from '@/components/message-notification';
import { update, updateWithEmailVerification } from '@/api/user';
import { getImageUrl } from '@/utils/common';
import { useTheme } from '@/hooks/themeContext';
import { getFirstAccessibleRoute } from '@/utils/routeUtils';
import { getUnreadCount } from '@/api/message';
import { getCachedWeather } from '@/api/weather';
import { validateEmail } from '@/utils/validate';
import 'qweather-icons/font/qweather-icons.css';

const WeatherModal = React.lazy(() => import('@/components/weather-modal'));

interface HeaderProps {
  showMenu?: boolean;
  setShowMenu?: (show: boolean) => void;
  [key: string]: unknown;
}

const Header: React.FC<HeaderProps> = ({ showMenu, setShowMenu = () => { }, ...props }) => {
  const token = useSelector((state: RootState) => state.token);
  const language = useSelector((state: RootState) => state.language);
  const routes = useSelector((state: RootState) => state.routes);
  const userInfoState = clone(useSelector((state: RootState) => state.userInfo));
  const [userInfo, setUserInfo] = useState(userInfoState);
  const popover = useRef<HTMLIonPopoverElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isTouched, setTouched] = useState<boolean>(false);
  const [warnings, setWarnings] = useState<WarningData[]>([]);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [avatarSrc, setAvatarSrc] = useState<string>('');

  // 修改密码相关状态
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [code, setCode] = useState<string>('');
  const [sessionID, setSessionID] = useState('');

  // 修改邮箱相关状态
  const [changeEmailOpen, setChangeEmailOpen] = useState(false);
  const [emailCode, setEmailCode] = useState<string>('');
  const [emailSessionID, setEmailSessionID] = useState('');
  const [originalEmail, setOriginalEmail] = useState('');
  const [emailChanged, setEmailChanged] = useState(false);
  const [showEmailConfirm, setShowEmailConfirm] = useState(false);

  // 消息相关状态
  const [unreadCount, setUnreadCount] = useState(0);

  // 天气弹窗状态
  const [weatherModalOpen, setWeatherModalOpen] = useState(false);

  // 天气数据状态
  const [weatherIcon, setWeatherIcon] = useState<string>('100'); // 默认晴天图标
  const [weatherTemp, setWeatherTemp] = useState<string>('--'); // 温度
  const [weatherText, setWeatherText] = useState<string>(''); // 天气状况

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
    init();
    fetchWeatherIcon(); // 初始化时获取天气图标
  }, []);

  useEffect(() => {
    if (!token) {
      return;
    }
    // 清理旧的定时器
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }

    // 立即获取一次（带防抖）
    const now = Date.now();
    if (now - lastFetchTimeRef.current > 5000) {
      fetchUnreadCount();
    }

    // 每60秒轮询一次
    pollingIntervalRef.current = setInterval(() => {
      fetchUnreadCount();
    }, 60000);

    // 清理定时器
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    };
  }, [token]);

  // 定期更新天气图标
  useEffect(() => {
    // 每10分钟更新一次天气图标
    const weatherInterval = setInterval(() => {
      fetchWeatherIcon();
    }, 600000);

    return () => clearInterval(weatherInterval);
  }, []);

  const init = async () => {
    try {
      startLoading();
      setAvatarSrc(await getImageUrl(userInfoState.avatar, token));
    } catch (ex: unknown) {
      const errorMessage = ex && typeof ex === 'object' && 'response' in ex 
        ? get(ex, 'response.data.message', String(ex))
        : String(ex);
      showAlert(errorMessage);
    } finally {
      stopLoading();
    }
  };

  const fetchUnreadCount = async (force: boolean = false) => {
    if (!token) return;
    if (isFetchingRef.current) return;
    const now = Date.now();
    if (!force && now - lastFetchTimeRef.current < 5000) return;
    try {
      isFetchingRef.current = true;
      lastFetchTimeRef.current = now;

      const res = await getUnreadCount() as unknown as ApiResponse<{ unreadCount: number }>;
      if (get(res, 'statusCode') === 200) {
        const count = get(res, 'data.unreadCount', 0);
        setUnreadCount(typeof count === 'number' ? count : 0);
      }
    } catch (ex: unknown) {
      console.error('❌ Failed to fetch unread count:', ex);
    } finally {
      isFetchingRef.current = false;
    }
  };

  // 获取天气数据
  const fetchWeatherIcon = async () => {
    try {
      const response = await getCachedWeather();
      if (response && response.code === '200' && response.now) {
        setWeatherIcon(response.now.icon || '100');
        setWeatherTemp(response.now.temp || '--');
        setWeatherText(response.now.text || '');
      }
    } catch (error) {
      console.error('获取天气图标失败:', error);
      setWeatherIcon('100'); // 失败时使用默认晴天图标
      setWeatherTemp('--');
      setWeatherText('');
    }
  };

  const handleLoginOut = async () => {
    try {
      await startLoading();
      const res = await logout() as unknown as ApiResponse;
      const statusCode = get(res, 'statusCode');
      if (statusCode === 200) {
        dispatch({ type: SETTOKEN, data: '' });
        dispatch({ type: SETUSERINFO, data: {} as UserInfo });
        dispatch({ type: SETROUTES, data: [] });
        setUserInfo({} as UserInfo)
        history.push('/login');
        await menuController.close('first-menu')
        return
      }
    } catch (ex: unknown) {
      const errorMessage = ex && typeof ex === 'object' && 'response' in ex 
        ? get(ex, 'response.data.message', String(ex))
        : String(ex);
      showAlert(errorMessage);
    } finally {
      stopLoading();
    }
  }

  const handleExit = () => {
    setUserInfo(userInfoState);
    setOriginalEmail(userInfoState.email);
    setEmailChanged(false);
    setIsOpen(true);
  };

  // 实际发送验证码邮件
  const sendVerificationEmail = async () => {
    try {
      await startLoading();
      const res = await sendEmail({ email: userInfoState.email }) as unknown as ApiResponse<string>;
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
        setSessionID(res.data || '');
        return
      }
      throw new Error(res.message);
    } catch (ex: unknown) {
      const errorMessage = ex && typeof ex === 'object' && 'response' in ex 
        ? get(ex, 'response.data.message', String(ex))
        : String(ex);
      showAlert(errorMessage);
    } finally {
      stopLoading();
    }
  };

  const throttledSendEmail = throttle(sendVerificationEmail, 2000);

  const handleCodeChange = (value: string) => {
    setCode(value);
  };

  const handlePasswordChange = async (params: RetrievePassword) => {
    try {
      await startLoading();
      const res = await retrievePassword(params) as unknown as ApiResponse;
      const statusCode = get(res, 'statusCode');
      if (statusCode === 200) {
        showAlert(t('header.passwordChangeSuccess'));
        setChangePasswordOpen(false);
        dispatch({ type: SETTOKEN, data: '' });
        dispatch({ type: SETUSERINFO, data: {} as UserInfo });
        dispatch({ type: SETROUTES, data: [] });
        setUserInfo({} as UserInfo);
        history.push('/login');
        await menuController.close('first-menu');
        return
      }
      throw new Error(res.message);
    } catch (ex: unknown) {
      const errorMessage = ex && typeof ex === 'object' && 'response' in ex 
        ? get(ex, 'response.data.message', String(ex))
        : String(ex);
      showAlert(errorMessage);
    } finally {
      stopLoading();
    }
  };

  const closePasswordModal = () => {
    setChangePasswordOpen(false);
    setCode('');
  };

  // 发送邮箱验证码
  const sendEmailVerification = async () => {
    try {
      await startLoading();
      const res = await sendEmail({ email: userInfo.email }) as unknown as ApiResponse<string>;
      const statusCode = get(res, 'statusCode');
      if (statusCode === 200) {
        setChangeEmailOpen(true);
        present({
          message: `Send ${res.message}!`,
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
        setEmailCode('');
        setEmailSessionID(res.data || '');
        return
      }
      throw new Error(res.message);
    } catch (ex: unknown) {
      const errorMessage = ex && typeof ex === 'object' && 'response' in ex 
        ? get(ex, 'response.data.message', String(ex))
        : String(ex);
      showAlert(errorMessage);
    } finally {
      stopLoading();
    }
  };

  const throttledSendEmailVerification = throttle(sendEmailVerification, 2000);

  const handleEmailCodeChange = (value: string) => {
    setEmailCode(value);
  };

  const handleEmailChange = async (params: { code: string; sessionID: string }) => {
    try {
      await startLoading();
      // 暂时提示功能开发中
      present({
        message: t('header.featureInDevelopment'),
        duration: 2000,
        color: 'warning',
        position: 'top',
        animated: true
      });
      setChangeEmailOpen(false);
      // 恢复原始邮箱
      setUserInfo({ ...userInfo, email: originalEmail });
      setEmailChanged(false);
      
      // TODO: 等待后端接口实现后再启用
      // const updateParams = {
      //   ...userInfo,
      //   code: params.code,
      //   sessionID: params.sessionID
      // };
      // const res = await updateWithEmailVerification(updateParams) as ApiResponse;
      // const statusCode = get(res, 'statusCode');
      // if (statusCode === 200) {
      //   setChangeEmailOpen(false);
      //   setIsOpen(false);
      //   dispatch({ type: SETUSERINFO, data: res.data });
      //   setOriginalEmail(res.data.email);
      //   setEmailChanged(false);
      //   present({
      //     message: t('header.emailChangeSuccess'),
      //     duration: 1500,
      //     color: 'success',
      //     position: 'top',
      //     animated: true
      //   });
      //   setAvatarSrc(await getImageUrl(get(res, 'data.avatar'), token));
      //   return
      // }
      // throw new Error(res.message);
    } catch (ex: unknown) {
      const errorMessage = ex && typeof ex === 'object' && 'response' in ex 
        ? get(ex, 'response.data.message', String(ex))
        : String(ex);
      showAlert(errorMessage);
    } finally {
      stopLoading();
    }
  };

  const closeEmailModal = () => {
    setChangeEmailOpen(false);
    setEmailCode('');
    // 恢复原始邮箱
    setUserInfo({ ...userInfo, email: originalEmail });
    setEmailChanged(false);
  };

  const openPopover = (e: React.MouseEvent<HTMLElement>) => {
    popover.current!.event = e;
    setTouched(true);
    setPopoverOpen(true);
  };

  const updateAvatar = (docId: string) => {
    if (docId) {
      setUserInfo({ ...userInfo, avatar: docId })
    }
  };

  // 包装 setUserInfo 以匹配 CustomInput 的 setValue 类型
  const handleSetUserInfo = (value: string | Record<string, unknown> | null | undefined) => {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      setUserInfo(value as UserInfo);
    }
  };

  // 包装 validateEmail 以返回 string | null 而不是 string | undefined
  const handleValidateEmail = (value: string): string | null => {
    return validateEmail(value) || null;
  };

  const updateUserInfo = async () => {
    try {
      setTouched(true);
      if (!isEmpty(warnings)) {
        return
      }
      
      // 检查邮箱是否改变
      if (userInfo.email !== originalEmail) {
        // 邮箱改变了，显示确认对话框
        setShowEmailConfirm(true);
        return;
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
    } catch (ex: unknown) {
      const errorMessage = ex && typeof ex === 'object' && 'response' in ex 
        ? get(ex, 'response.data.message', String(ex))
        : String(ex);
      showAlert(errorMessage);
      return [];
    } finally {
      stopLoading();
    }
  }

  const handleBack = () => {
    history.goBack();
  };

  const handleLogoClick = () => {
    const defaultRoute = '/dashboard/stats';
    const validPaths = routes.flatMap((route: RouteTreeNode) => {
      const paths = [route.path];
      if (route.children) {
        paths.push(...route.children.map((child: RouteTreeNode) => child.path));
      }
      return paths;
    }).filter(Boolean);

    const targetRoute = validPaths.includes(defaultRoute)
      ? defaultRoute
      : getFirstAccessibleRoute(routes) || '/dashboard';

    history.push(targetRoute);
  };

  const handleWarningData = (data: WarningData) => {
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
          {location.pathname !== '/dashboard/stats' && (
            <IonButton className='back-btn' onClick={handleBack}>
              <IonIcon slot='start' icon={chevronBackOutline}></IonIcon>
              {t('header.back')}
            </IonButton>
          )}
          <img src='/favicon.png' alt='Logo' className='logo-img' onClick={handleLogoClick} />
          <IonButton className='pc-menu-btn' onClick={async () => { setShowMenu(!showMenu) }}>
            <IonIcon slot='start' icon={showMenu ? menuOutline : optionsOutline}></IonIcon>
          </IonButton>
          <IonButton className='menu-btn' onClick={async () => { await menuController.open('first-menu') }}>
            <IonIcon slot='start' icon={menuOutline}></IonIcon>
          </IonButton>

        </IonButtons>
        <div className='weather-display-box' slot='end' onClick={() => setWeatherModalOpen(true)}>
          <i className={`wi qi-${weatherIcon}`} />
          <span className='weather-info'>
            <span className='weather-temp'>{weatherTemp}°</span>
            {weatherText && <span className='weather-text'>{weatherText}</span>}
          </span>
        </div>
        <div className='toggle-box' slot='end'>
          {theme === 'light' ? <IonIcon onClick={toggleTheme} icon={moonOutline}></IonIcon> : <IonIcon onClick={toggleTheme} icon={sunnyOutline}></IonIcon>}
        </div>
        <div className='toggle-box' slot='end'>
          <MessageNotification
            unreadCount={unreadCount}
            onUpdateUnreadCount={() => {
              fetchUnreadCount(true); // 强制刷新，忽略防抖
            }}
          />
        </div>
        <div className='user-info-box' onClick={openPopover} slot='end'>
          <Avatar docId={userInfoState.avatar} alt={userInfo.realName} />
        </div>
        <IonPopover className='popover-box' ref={popover} isOpen={popoverOpen} onDidDismiss={() => setPopoverOpen(false)}>
          <IonFooter>
            <div className='logout-btn' onClick={handleExit}>
              <IonIcon slot='icon-only' ios={settingsOutline} md={settingsOutline}></IonIcon>
              <span>{t('header.modifyInfo')}</span>
            </div>
          </IonFooter>
          <IonFooter>
            <div className='logout-btn' onClick={toggleLanguage}>
              <IonIcon slot='icon-only' ios={languageOutline} md={languageOutline}></IonIcon>
              <span>{language === 'zh' ? 'English' : '中文'}</span>
            </div>
          </IonFooter>
          <IonFooter>
            <div className='logout-btn' id='change-password'>
              <IonIcon slot='icon-only' ios={keyOutline} md={keyOutline}></IonIcon>
              <span>{t('header.changePassword')}</span>
            </div>
            <IonAlert
              message={t('header.sendVerificationCode', { email: userInfoState.email })}
              trigger='change-password'
              cssClass='err-massage-alert'
              buttons={[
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
              ]}
              onDidDismiss={({ detail }) => console.log(`Dismissed with role: ${detail.role}`)}
            ></IonAlert>
          </IonFooter>
          <IonFooter>
            <div className='logout-btn' id='logout'>
              <IonIcon slot='icon-only' ios={exitOutline} md={exitOutline}></IonIcon>
              <span>{t('header.logout')}</span>
            </div>
            <IonAlert
              message={t('header.logoutConfirm')}
              trigger='logout'
              cssClass='err-massage-alert'
              buttons={[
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
              ]}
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

        {/* 修改邮箱确认对话框 */}
        <IonAlert
          isOpen={showEmailConfirm}
          message={t('header.sendEmailVerification', { email: userInfo.email })}
          cssClass='err-massage-alert'
          buttons={[
            {
              text: t('common.cancel'),
              role: 'cancel',
              handler: () => {
                setUserInfo({ ...userInfo, email: originalEmail });
                setEmailChanged(false);
                setShowEmailConfirm(false);
              }
            },
            {
              text: t('common.confirm'),
              role: 'confirm',
              handler: () => {
                setShowEmailConfirm(false);
                throttledSendEmailVerification();
              }
            }
          ]}
          onDidDismiss={() => setShowEmailConfirm(false)}
        ></IonAlert>

        {/* 修改邮箱验证弹窗 */}
        <VerificationModal
          isOpen={changeEmailOpen}
          onClose={closeEmailModal}
          email={userInfo.email}
          sessionID={emailSessionID}
          onSubmit={handleEmailChange}
          type="login"
          code={emailCode}
          onCodeChange={handleEmailCodeChange}
          onResendCode={throttledSendEmailVerification}
          title={t('header.emailChangeTitle')}
          subTitle={t('login.codeHasSent')}
          submitButtonText={t('common.confirm')}
        />

        <IonModal className='information-modal' isOpen={isOpen} onIonModalDidDismiss={() => { setIsOpen(false) }}>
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
                form={userInfo}
                value={userInfo.realName}
                setValue={handleSetUserInfo}
                setTouched={setTouched}
                handleWarningData={handleWarningData}
                isTouched={isTouched}
                requiredMessage={t('user.pleaseEnterRealName')}
                required
                clearInput
              />
              <CustomInput
                id='username'
                type='text'
                label={t('user.username')}
                labelPlacement='floating'
                form={userInfo}
                value={userInfo.username}
                setValue={handleSetUserInfo}
                setTouched={setTouched}
                handleWarningData={handleWarningData}
                isTouched={isTouched}
                requiredMessage={t('user.pleaseEnterUsername')}
                required
                disabled
              />
              <CustomInput
                id='email'
                type='email'
                label={t('user.email')}
                labelPlacement='floating'
                form={userInfo}
                value={userInfo.email}
                setValue={handleSetUserInfo}
                setTouched={setTouched}
                handleWarningData={handleWarningData}
                isTouched={isTouched}
                onInputChange={handleValidateEmail}
                requiredMessage={t('user.pleaseEnterEmail')}
                required
                clearInput
              />
              <CustomInput
                id='role'
                type='text'
                label={t('user.role')}
                labelPlacement='floating'
                form={userInfo}
                value={userInfo.role}
                setValue={handleSetUserInfo}
                setTouched={setTouched}
                handleWarningData={handleWarningData}
                isTouched={isTouched}
                requiredMessage={t('validation.required')}
                disabled
              />
            </div>
          </IonContent>
          <IonFooter className='ion-padding pd-t-0'>
            <IonButton className='orange-btn' disabled={!isEmpty(warnings)} onClick={() => updateUserInfo()}>
              {t('common.ok')}
            </IonButton>
            <IonButton className='white-btn mg-t-10' fill='clear' expand='block' onClick={() => {
              setIsOpen(false);
              setUserInfo(userInfoState);
              setOriginalEmail(userInfoState.email);
              setEmailChanged(false);
            }}>
              {t('common.close')}
            </IonButton>
          </IonFooter>
        </IonModal>

        {/* 天气弹窗 */}
        {weatherModalOpen && (
          <Suspense
            fallback={(
              <IonModal
                isOpen={true}
                className='weather-modal'
                onDidDismiss={() => setWeatherModalOpen(false)}
              >
                <IonContent className='ion-padding'>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '240px'
                  }}
                  >
                    <IonSpinner name="crescent" color="primary" />
                  </div>
                </IonContent>
              </IonModal>
            )}
          >
            <WeatherModal
              isOpen={weatherModalOpen}
              onClose={() => {
                setWeatherModalOpen(false);
                // 关闭天气弹窗后，重新获取天气图标
                fetchWeatherIcon();
              }}
            />
          </Suspense>
        )}
      </IonToolbar>
    </>
  );
}

export default Header;