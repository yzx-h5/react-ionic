import { SETUSERINFO, SETTOKEN } from './type';

const defaultState = {
  token: '',
  userInfo: {},
};

export const rootReducer = (state = defaultState, action: { type: any; data: any; }) => {
  switch (action.type) {
    case SETUSERINFO:
      return { ...state, userInfo: action.data };
    case SETTOKEN:
      return { ...state, token: action.data };
    default:
      return state;
  }
};
