import React, { useState, useRef, useEffect } from 'react';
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
  const [tooltip, setTooltip] = useState<{ show: boolean; text: string; x: number; y: number }>({
    show: false,
    text: '',
    x: 0,
    y: 0,
  });
  const menuRef = useRef<HTMLElement>(null);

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

  // 处理鼠标移入事件
  const handleMouseEnter = (e: React.MouseEvent<HTMLElement>, title: string) => {
    const target = e.currentTarget;
    const rect = target.getBoundingClientRect();
    
    setTooltip({
      show: true,
      text: title,
      x: rect.right + 12, // 菜单项右侧 + 12px 间距
      y: rect.top + rect.height / 2, // 菜单项垂直居中
    });
  };

  // 处理鼠标移出事件
  const handleMouseLeave = () => {
    setTooltip({
      show: false,
      text: '',
      x: 0,
      y: 0,
    });
  };

  // 检查是否为折叠态
  const isCollapsed = menuRef.current?.closest('.clone') !== null;

  const renderMenu = (items: any[], isRoot = false) => {
    return (
      <ul>
        { items.map((item, index) => {
          return (
            <li key={ item.title || item.id } className={ isRoot ? 'root-menu-item' : '' }>
              { item.children && item.children.length > 0 ? (
                <>
                  <div
                    className={ `menu-item ${isActive(item) ? 'active' : ''}` }
                    onClick={ () => toggleMenu(item.title) }
                    onMouseEnter={ (e) => handleMouseEnter(e, item.title) }
                    onMouseLeave={ handleMouseLeave }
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
                  { expandedMenus[item.title] && renderMenu(item.children, false) }
                </>
              ) : (
                <NavLink
                  to={ get(item, 'path')! }
                  onClick={ (e) => {
                    e.preventDefault();
                    handleGo(get(item, 'path')!);
                  } }
                  onMouseEnter={ (e) => handleMouseEnter(e, item.title) }
                  onMouseLeave={ handleMouseLeave }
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

  return (
    <nav className='router-menu' ref={ menuRef }>
      { renderMenu(routes, true) }
      { tooltip.show && (
        <div
          className='custom-tooltip'
          style={ {
            position: 'fixed',
            left: `${tooltip.x}px`,
            top: `${tooltip.y}px`,
            transform: 'translateY(-50%)',
          } }
        >
          { tooltip.text }
        </div>
      ) }
    </nav>
  );
};

export default RouterMenu;
