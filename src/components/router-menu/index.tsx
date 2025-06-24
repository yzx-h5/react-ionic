import React, { useState } from 'react';
import { get } from 'lodash';
import { NavLink, useLocation, useHistory } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { IonIcon } from '@ionic/react';
import * as icons from 'ionicons/icons';

import './index.scss';
import { SETREFRESAH } from '@/redux/type';
import { MenuItem } from '@/type/MenuItem';
import { menuItems } from '@/routes/menuItems';

const RouterMenu: React.FC<any> = ({ handleClick = () => { } }) => {
  const location = useLocation();
  const history = useHistory();
  const dispatch = useDispatch();
  const [expandedMenus, setExpandedMenus] = useState<{ [key: string]: boolean }>({});

  const toggleMenu = (title: string) => {
    setExpandedMenus((prev) => ({
      ...prev,
      [title]: !prev[title],
    }));
  };

  const isActive = (item: MenuItem): boolean => {
    handleClick();
    if (get(location, 'pathname') === get(item, 'path')) {
      return true;
    }
    if (item.subItems) {
      return item.subItems.some((subItem) => get(location, 'pathname') === subItem.path);
    }
    return false;
  };

  const handleGo = (link: string) => {
    history.push(link);
    dispatch({ type: SETREFRESAH, data: true });
  };

  const renderMenu = (items: MenuItem[]) => {
    return (
      <ul>
        { items.map((item) => (
          <li key={ item.title }>
            { item.subItems ? (
              <>
                <div
                  className={ `menu-item ${isActive(item) ? 'active' : ''}` }
                  onClick={ () => toggleMenu(item.title) }
                >
                  <div className='menu-item-box'>
                    <IonIcon slot='icon-only' icon={ get(icons, item.icon as string) }></IonIcon>
                    { item.title }
                  </div>
                  <span className='arrow'>
                    <IonIcon className={ expandedMenus[item.title] ? 'arrow rotate' : 'arrow' } icon={ get(icons, 'chevronForwardOutline') }></IonIcon>
                  </span>
                </div>
                { expandedMenus[item.title] && renderMenu(item.subItems) }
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
              >
                <div className='menu-item-box'>
                  <IonIcon slot='icon-only' icon={ get(icons, item.icon as string) }></IonIcon>
                  { item.title }
                </div>
              </NavLink>
            ) }
          </li>
        )) }
      </ul>
    );
  };

  return <nav className='router-menu'>{ renderMenu(menuItems) }</nav>;
};

export default RouterMenu;
