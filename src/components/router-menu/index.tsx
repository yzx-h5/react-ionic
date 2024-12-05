import React, { useState } from 'react';
import { NavLink, useLocation, useHistory } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { IonIcon } from '@ionic/react';
import { chevronForwardOutline } from 'ionicons/icons';

import './index.scss';
import { SETREFRESAH } from '@/redux/type';
import { MenuItem, menuItems } from '../../routes/menuItems';

const RouterMenu: React.FC<any> = ({ handleClick = () => { } }) => {
  const refresh = useSelector((state: any) => state.refresh);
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
    if (item.path && location.pathname === item.path) {
      return true;
    }
    if (item.subItems) {
      return item.subItems.some((subItem) => location.pathname === subItem.path);
    }
    return false;
  };

  const handleGo = (link: string) => {
    history.replace(link, { refresh });
    dispatch({ type: SETREFRESAH, data: false });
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
                    <IonIcon slot='icon-only' icon={ item.icon }></IonIcon>
                    { item.title }
                  </div>
                  <span className='arrow'>
                    <IonIcon className={ expandedMenus[item.title] ? 'arrow rotate' : 'arrow' } icon={ chevronForwardOutline }></IonIcon>
                  </span>
                </div>
                { expandedMenus[item.title] && renderMenu(item.subItems) }
              </>
            ) : (
              <NavLink
                to={ item.path! }
                onClick={ (e) => {
                  e.preventDefault();
                  handleGo(item.path!);
                } }
                className={ (isActive: boolean) =>
                  isActive ? 'menu-item active' : 'menu-item'
                }
              >
                <div className='menu-item-box'>
                  <IonIcon slot='icon-only' icon={ item.icon }></IonIcon>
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
