import { Solar } from 'lunar-javascript';

/**
 * 格式化日期为 YYYY-MM-DD 格式
 * @param date 要格式化的日期
 * @returns 格式化后的日期字符串
 */
export const formatDateStr = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

/**
 * 获取农历信息
 * @param date 公历日期
 * @returns 农历信息对象
 */
export const getLunarInfo = (date: Date) => {
  try {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();

    // 使用lunar-javascript进行转换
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
    console.error('农历转换失败:', error);
    return {
      cnDay: '',
      cnMonth: '',
      lFestival: '',
      zodiac: '',
      astro: ''
    };
  }
};

/**
 * 根据视图类型获取日历高度
 * @param calendarView 日历视图类型
 * @returns 对应的高度值
 */
export const getCalendarHeight = (calendarView: string): string => {
  switch (calendarView) {
    case 'timeGridWeek':
      return '400px';
    case 'timeGridDay':
      return '450px';
    case 'listMonth':
      return '350px';
    default:
      return '400px'; // 月视图默认高度
  }
};

/**
 * 生成年份选项数组
 * @param startYear 开始年份，默认2020
 * @param endYear 结束年份，默认2030
 * @returns 年份数组
 */
export const generateYearOptions = (startYear: number = 2020, endYear: number = 2030): number[] => {
  const yearOptions: number[] = [];
  for (let year = startYear; year <= endYear; year++) {
    yearOptions.push(year);
  }
  return yearOptions;
};

/**
 * 检查两个日期是否在同一个月
 * @param date1 第一个日期
 * @param date2 第二个日期
 * @returns 是否在同一个月
 */
export const isSameMonth = (date1: Date, date2: Date): boolean => {
  return date1.getFullYear() === date2.getFullYear() && 
         date1.getMonth() === date2.getMonth();
};

/**
 * 获取月份的第一天
 * @param year 年份
 * @param month 月份（0-11）
 * @returns 该月第一天的日期
 */
export const getFirstDayOfMonth = (year: number, month: number): Date => {
  return new Date(year, month, 1);
};

/**
 * 获取今天的日期字符串
 * @returns 今天的 YYYY-MM-DD 格式字符串
 */
export const getTodayStr = (): string => {
  return formatDateStr(new Date());
}; 