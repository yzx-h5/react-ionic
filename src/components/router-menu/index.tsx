import React, { useState } from 'react';
import { get } from 'lodash';
import { NavLink, useLocation, useHistory } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { IonIcon } from '@ionic/react';
import * as icons from 'ionicons/icons';

import './index.scss';
import { SETREFRESAH } from '@/redux/type';

const RouterMenu: React.FC<any> = ({ handleClick = () => { } }) => {
  const location = useLocation();
  const history = useHistory();
  const dispatch = useDispatch();
  
  // 从Redux store获取routes数据
  const routes = useSelector((state: any) => state.routes);
  
  const [expandedMenus, setExpandedMenus] = useState<{ [key: string]: boolean }>({});

  const toggleMenu = (title: string) => {
    setExpandedMenus((prev) => ({
      ...prev,
      [title]: !prev[title],
    }));
  };

  const isActive = (item: any): boolean => {
    handleClick();
    if (get(location, 'pathname') === get(item, 'path')) {
      return true;
    }
    if (item.children) {
      return item.children.some((subItem: any) => get(location, 'pathname') === subItem.path);
    }
    return false;
  };

  const handleGo = (link: string) => {
    history.push(link);
    dispatch({ type: SETREFRESAH, data: true });
  };

  const renderMenu = (items: any[]) => {
    return (
      <ul>
        { items.map((item) => {
          return (
            <li key={ item.title || item.id }>
              { item.children && item.children.length > 0 ? (
                <>
                  <div
                    className={ `menu-item ${isActive(item) ? 'active' : ''}` }
                    onClick={ () => toggleMenu(item.title) }
                    title={ item.title }
                    aria-label={ item.title }
                    data-title={ item.title }
                  >
                    <div className='menu-item-box'>
                      <IonIcon slot='icon-only' icon={ get(icons, item.icon as string) }></IonIcon>
                      { item.title }
                    </div>
                    <span className='arrow'>
                      <IonIcon className={ expandedMenus[item.title] ? 'arrow rotate' : 'arrow' } icon={ get(icons, 'chevronForwardOutline') }></IonIcon>
                    </span>
                  </div>
                  { expandedMenus[item.title] && renderMenu(item.children) }
                </>
              ) : (
                <NavLink
                  to={ get(item, 'path')! }
                  onClick={ (e) => {
                    e.preventDefault();
                    handleGo(get(item, 'path')!);
                  } }
                  className={ (isActive: boolean) =>
                    isActive ? 'menu-item active' : 'menu-item'
                  }
                  title={ item.title }
                  aria-label={ item.title }
                  data-title={ item.title }
                >
                  <div className='menu-item-box'>
                    <IonIcon slot='icon-only' icon={ get(icons, item.icon as string) }></IonIcon>
                    { item.title }
                  </div>
                </NavLink>
              ) }
            </li>
          );
        }) }
      </ul>
    );
  };

  return <nav className='router-menu'>{ renderMenu(routes) }</nav>;
};

export default RouterMenu;
