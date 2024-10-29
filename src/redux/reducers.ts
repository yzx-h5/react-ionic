import { SETUSERINFO, SETTOKEN, SETTHEME} from './type';

const defaultState = {
  token: '',
  userInfo: {},
  theme: 'light'
};

export const rootReducer = (state = defaultState, action: { type: string; data: any; }) => {
  switch (action.type) {
    case SETUSERINFO:
      return { ...state, userInfo: action.data };
    case SETTOKEN:
      return { ...state, token: action.data };
      case SETTHEME:
        return { ...state, theme: action.data };
    default:
      return state;
  }
};
