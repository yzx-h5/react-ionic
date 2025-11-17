import { SETCONFIG, SETUSERINFO, SETTOKEN, SETTHEME, SETREFRESAH, SETPAGESIZE, SETAPICONFIGS, SETROUTES, SETLANGUAGE, SETMAPSTYLE } from './type';
import { RootState, ReduxAction } from './types';

const defaultState: RootState = {
  token: '',
  userInfo: {},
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
      return { ...state, config: action.data };
    case SETUSERINFO:
      return { ...state, userInfo: action.data };
    case SETTOKEN:
      return { ...state, token: action.data };
    case SETTHEME:
      return { ...state, theme: action.data };
    case SETREFRESAH:
      return { ...state, refresh: action.data };
    case SETPAGESIZE:
      return { ...state, pageSize: action.data };
    case SETAPICONFIGS:
      return { ...state, apiConfigs: action.data };
    case SETROUTES:
      return { ...state, routes: action.data };
    case SETLANGUAGE:
      localStorage.setItem('language', action.data);
      return { ...state, language: action.data };
    case SETMAPSTYLE:
      return { ...state, mapStyle: action.data };
    default:
      return state;
  }
};
