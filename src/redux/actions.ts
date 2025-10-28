import { SETUSERINFO, SETTOKEN, SETTHEME, SETCONFIG, SETREFRESAH, SETAPICONFIGS, SETROUTES, SETMAPSTYLE } from './type'

export const setUserInfo = (data: any) => ({
  type: SETUSERINFO,
  data
});

export const setToken = (data: string) => ({
  type: SETTOKEN,
  data
});

export const setTheme = (data: string) => ({
  type: SETTHEME,
  data
});

export const setConfig = (data: any) => ({
  type: SETCONFIG,
  data
});

export const setRefresh = (data: boolean) => ({
  type: SETREFRESAH,
  data
});

export const setApiConfigs = (data: any[]) => ({
  type: SETAPICONFIGS,
  data
});

export const setRoutes = (data: any[]) => ({
  type: SETROUTES,
  data
});

export const setMapStyle = (data: string) => ({
  type: SETMAPSTYLE,
  data
});

export const mapStateToProps = (state: any) => ({
  token: state.token,
  userInfo: state.userInfo,
  theme: state.theme,
  config: state.config,
  refresh: state.refresh,
  apiConfigs: state.apiConfigs,
  routes: state.routes,
  mapStyle: state.mapStyle,
});
