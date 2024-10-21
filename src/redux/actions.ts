import { SETUSERINFO, SETTOKEN, SETTHEME } from './type'

export const setUserInfo = (data: any) => ({
  type: SETUSERINFO,
  data
});

export const setToken = (data: any) => ({
  type: SETTOKEN,
  data
});

export const setTheme = (data: any) => ({
  type: SETTHEME,
  data
});


export const mapStateToProps = (state: any) => ({
  token: state.token,
  userInfo: state.userInfo,
  theme: state.theme,
});
