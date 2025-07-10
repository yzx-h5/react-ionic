import { SETCONFIG, SETUSERINFO, SETTOKEN, SETTHEME, SETREFRESAH, SETPAGESIZE, SETAPICONFIGS, SETROUTES } from './type';

const defaultState = {
  token: '',
  userInfo: {},
  theme: 'light',
  refresh: false,
  pageSize: 10,
  apiConfigs: [],
  routes: [],
};

export const rootReducer = (state = defaultState, action: { type: string; data: any; }) => {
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
    default:
      return state;
  }
};
