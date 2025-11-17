import { SETUSERINFO, SETTOKEN, SETTHEME, SETCONFIG, SETREFRESAH, SETAPICONFIGS, SETROUTES, SETMAPSTYLE } from './type';
import { RootState, UserInfo, ApiConfig, ReduxAction } from './types';
import { RouteTreeNode } from '@/types/RouteTree';
import { Config } from '@/types/Config';

export const setUserInfo = (data: UserInfo): ReduxAction<UserInfo> => ({
  type: SETUSERINFO,
  data
});

export const setToken = (data: string): ReduxAction<string> => ({
  type: SETTOKEN,
  data
});

export const setTheme = (data: string): ReduxAction<string> => ({
  type: SETTHEME,
  data
});

export const setConfig = (data: Config): ReduxAction<Config> => ({
  type: SETCONFIG,
  data
});

export const setRefresh = (data: boolean): ReduxAction<boolean> => ({
  type: SETREFRESAH,
  data
});

export const setApiConfigs = (data: ApiConfig[]): ReduxAction<ApiConfig[]> => ({
  type: SETAPICONFIGS,
  data
});

export const setRoutes = (data: RouteTreeNode[]): ReduxAction<RouteTreeNode[]> => ({
  type: SETROUTES,
  data
});

export const setMapStyle = (data: string): ReduxAction<string> => ({
  type: SETMAPSTYLE,
  data
});

export const mapStateToProps = (state: RootState) => ({
  token: state.token,
  userInfo: state.userInfo,
  theme: state.theme,
  config: state.config,
  refresh: state.refresh,
  apiConfigs: state.apiConfigs,
  routes: state.routes,
  mapStyle: state.mapStyle,
});
