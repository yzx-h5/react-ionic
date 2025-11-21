import { SETUSERINFO, SETTOKEN, SETTHEME, SETREFRESAH, SETROUTES, SETMAPSTYLE } from './type';
import { UserInfo, ReduxAction } from './types';
import { RouteTreeNode } from '@/types/RouteTree';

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

export const setRefresh = (data: boolean): ReduxAction<boolean> => ({
  type: SETREFRESAH,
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
