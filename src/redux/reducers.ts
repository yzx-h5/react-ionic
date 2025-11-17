import { SETCONFIG, SETUSERINFO, SETTOKEN, SETTHEME, SETREFRESAH, SETPAGESIZE, SETAPICONFIGS, SETROUTES, SETLANGUAGE, SETMAPSTYLE } from './type';
import { RootState, ReduxAction, UserInfo } from './types';

const defaultState: RootState = {
  token: '',
  userInfo: {
    _id: '',
    username: '',
    email: '',
    mobile: '',
    avatar: '',
    shippingAddress: {},
  } as UserInfo,
  theme: 'dark',
  refresh: false,
  pageSize: 10,
  apiConfigs: [],
  routes: [],
  language: localStorage.getItem('language') || 'zh',
  mapStyle: 'normal', // 默认地图样式
};

export const rootReducer = (state = defaultState, action: ReduxAction) => {
  switch (action.type) {
    case SETCONFIG:
      return { ...state, config: action.data as RootState['config'] };
    case SETUSERINFO:
      return { ...state, userInfo: action.data as UserInfo };
    case SETTOKEN:
      return { ...state, token: typeof action.data === 'string' ? action.data : String(action.data) };
    case SETTHEME:
      return { ...state, theme: action.data as 'light' | 'dark' };
    case SETREFRESAH:
      return { ...state, refresh: Boolean(action.data) };
    case SETPAGESIZE:
      return { ...state, pageSize: typeof action.data === 'number' ? action.data : Number(action.data) };
    case SETAPICONFIGS:
      return { ...state, apiConfigs: action.data };
    case SETROUTES:
      return { ...state, routes: action.data };
    case SETLANGUAGE:
      const language = typeof action.data === 'string' ? action.data : String(action.data);
      localStorage.setItem('language', language);
      return { ...state, language };
    case SETMAPSTYLE:
      return { ...state, mapStyle: typeof action.data === 'string' ? action.data : String(action.data) };
    default:
      return state;
  }
};
