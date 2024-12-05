import { SETUSERINFO, SETTOKEN, SETTHEME, SETCONFIG, SETREFRESAH } from './type';

const defaultState = {
  token: '',
  userInfo: {},
  theme: 'light',
  refresh: false,
};

export const rootReducer = (state = defaultState, action: { type: string; data: any; }) => {
  switch (action.type) {
    case SETUSERINFO:
      return { ...state, userInfo: action.data };
    case SETTOKEN:
      return { ...state, token: action.data };
    case SETTHEME:
      return { ...state, theme: action.data };
    case SETCONFIG:
      return { ...state, config: action.data };
    case SETREFRESAH:
      return { ...state, refresh: action.data };
    default:
      return state;
  }
};
