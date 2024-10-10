import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  IonIcon
} from '@ionic/react';
import { chevronForwardOutline } from 'ionicons/icons';

import './index.scss';
import { MenuItem, menuItems } from '../../routes/menuItems';

const RouterMenu: React.FC<any> = ({handleClick = ()=>{}}) => {
  const location = useLocation();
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

  const renderMenu = (items: MenuItem[]) => {
    return (
      <ul>
        {items.map((item) => (
          <li key={item.title}>
            {item.subItems ? (
              <>
                <div
                  className={`menu-item ${isActive(item) ? 'active' : ''}`}
                  onClick={() => toggleMenu(item.title)}
                >
                  <span>{item.title}</span>
                  <span className='arrow'>
                    <IonIcon className={expandedMenus[item.title] ? 'arrow rotate' : 'arrow'} icon={chevronForwardOutline}></IonIcon>
                  </span>
                </div>
                {expandedMenus[item.title] && renderMenu(item.subItems)}
              </>
            ) : (
              <NavLink
                to={item.path!}
                className={(isActive: boolean) =>
                  isActive ? 'menu-item active' : 'menu-item'
                }
              >
                {item.title}
              </NavLink>
            )}
          </li>
        ))}
      </ul>
    );
  };

  return <nav className="router-menu">{renderMenu(menuItems)}</nav>;
};

export default RouterMenu;
