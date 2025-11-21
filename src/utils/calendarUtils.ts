import { Solar } from 'lunar-javascript';


export const formatDateStr = (date: Date): string => {
  return date.toISOString().split('T')[0];
};


export const getLunarInfo = (date: Date) => {
  try {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();

    
    const solar = Solar.fromYmd(year, month, day);
    const lunar = solar.getLunar();
    
    return {
      cnDay: lunar.getDayInChinese(),
      cnMonth: lunar.getMonthInChinese(),
      lFestival: lunar.getFestivals().join(',') || '',
      zodiac: lunar.getYearShengXiao(),
      astro: solar.getXingZuo()
    };
  } catch (error) {
    return {
      cnDay: '',
      cnMonth: '',
      lFestival: '',
      zodiac: '',
      astro: ''
    };
  }
};


export const getCalendarHeight = (calendarView: string): string => {
  switch (calendarView) {
    case 'timeGridWeek':
      return '400px';
    case 'timeGridDay':
      return '450px';
    case 'listMonth':
      return '350px';
    default:
      return '400px'; 
  }
};


export const generateYearOptions = (startYear: number = 2020, endYear: number = 2030): number[] => {
  const yearOptions: number[] = [];
  for (let year = startYear; year <= endYear; year++) {
    yearOptions.push(year);
  }
  return yearOptions;
};


export const isSameMonth = (date1: Date, date2: Date): boolean => {
  return date1.getFullYear() === date2.getFullYear() && 
         date1.getMonth() === date2.getMonth();
};


export const getFirstDayOfMonth = (year: number, month: number): Date => {
  return new Date(year, month, 1);
};


export const getTodayStr = (): string => {
  return formatDateStr(new Date());
}; 