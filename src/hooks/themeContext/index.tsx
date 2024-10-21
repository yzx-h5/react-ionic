import React, { createContext, useContext, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';

import { SETTHEME } from '@/redux/type';
const ThemeContext = createContext<any>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const dispatch = useDispatch();
  const [theme, setTheme] = useState<'light' | 'dark'>(useSelector((state: any) => state.theme));
  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
    dispatch({ type: SETTHEME, data: theme === 'light' ? 'dark' : 'light' });
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};


export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
