// 节假日数据类型定义
export interface HolidayEvent {
  title: string;
  start: string;
  color: string;
  allDay: boolean;
}

// 2025年节假日数据
export const holidays2025: HolidayEvent[] = [
  // 元旦
  { title: '元旦', start: '2025-01-01', color: '#ff4757', allDay: true },
  
  // 春节 (农历正月，蛇年)
  { title: '除夕', start: '2025-01-28', color: '#ff6348', allDay: true },
  { title: '春节 (蛇年)', start: '2025-01-29', color: '#ff6348', allDay: true },
  { title: '初二', start: '2025-01-30', color: '#ff6348', allDay: true },
  { title: '初三', start: '2025-01-31', color: '#ff6348', allDay: true },
  { title: '初四', start: '2025-02-01', color: '#ff6348', allDay: true },
  { title: '初五', start: '2025-02-02', color: '#ff6348', allDay: true },
  { title: '初六', start: '2025-02-03', color: '#ff6348', allDay: true },
  { title: '初七', start: '2025-02-04', color: '#ff6348', allDay: true },
  
  // 元宵节 (农历正月十五)
  { title: '元宵节', start: '2025-02-12', color: '#ff9ff3', allDay: true },
  
  // 清明节
  { title: '清明节', start: '2025-04-05', color: '#2ed573', allDay: true },
  
  // 劳动节
  { title: '劳动节', start: '2025-05-01', color: '#ffa502', allDay: true },
  
  // 端午节 (农历五月初五)
  { title: '端午节', start: '2025-05-31', color: '#3742fa', allDay: true },
  
  // 七夕 (农历七月初七)
  { title: '七夕节', start: '2025-08-29', color: '#f368e0', allDay: true },
  
  // 中秋节 (农历八月十五)
  { title: '中秋节', start: '2025-10-06', color: '#70a1ff', allDay: true },
  
  // 国庆节
  { title: '国庆节', start: '2025-10-01', color: '#ff3838', allDay: true },
  
  // 补班日
  { title: '补班', start: '2025-01-26', color: '#747d8c', allDay: true },
  { title: '补班', start: '2025-02-08', color: '#747d8c', allDay: true },
  { title: '补班', start: '2025-04-27', color: '#747d8c', allDay: true },
  { title: '补班', start: '2025-09-28', color: '#747d8c', allDay: true },
  { title: '补班', start: '2025-10-11', color: '#747d8c', allDay: true },
];

// 2026年节假日数据
export const holidays2026: HolidayEvent[] = [
  // 元旦
  { title: '元旦', start: '2026-01-01', color: '#ff4757', allDay: true },
  
  // 春节 (农历正月，马年)
  { title: '除夕', start: '2026-02-16', color: '#ff6348', allDay: true },
  { title: '春节 (马年)', start: '2026-02-17', color: '#ff6348', allDay: true },
  { title: '初二', start: '2026-02-18', color: '#ff6348', allDay: true },
  { title: '初三', start: '2026-02-19', color: '#ff6348', allDay: true },
  { title: '初四', start: '2026-02-20', color: '#ff6348', allDay: true },
  { title: '初五', start: '2026-02-21', color: '#ff6348', allDay: true },
  { title: '初六', start: '2026-02-22', color: '#ff6348', allDay: true },
  
  // 元宵节 (农历正月十五)
  { title: '元宵节', start: '2026-03-03', color: '#ff9ff3', allDay: true },
  
  // 清明节
  { title: '清明节', start: '2026-04-05', color: '#2ed573', allDay: true },
  
  // 劳动节
  { title: '劳动节', start: '2026-05-01', color: '#ffa502', allDay: true },
  
  // 端午节 (农历五月初五)
  { title: '端午节', start: '2026-06-19', color: '#3742fa', allDay: true },
  
  // 七夕 (农历七月初七)
  { title: '七夕节', start: '2026-08-19', color: '#f368e0', allDay: true },
  
  // 中秋节 (农历八月十五)
  { title: '中秋节', start: '2026-09-25', color: '#70a1ff', allDay: true },
  
  // 国庆节
  { title: '国庆节', start: '2026-10-01', color: '#ff3838', allDay: true },
  { title: '国庆假期', start: '2026-10-02', color: '#ff3838', allDay: true },
  { title: '国庆假期', start: '2026-10-03', color: '#ff3838', allDay: true },
];

// 合并所有年份的节假日
export const allHolidays: HolidayEvent[] = [...holidays2025, ...holidays2026];

// 节假日颜色配置
export const holidayColors = {
  newYear: '#ff4757',      // 元旦 - 红色
  springFestival: '#ff6348', // 春节 - 橙红色
  traditional: '#ff9ff3',   // 传统节日 - 粉色
  tomb: '#2ed573',         // 清明 - 绿色
  labor: '#ffa502',        // 劳动节 - 橙色
  dragonBoat: '#3742fa',   // 端午 - 蓝色
  valentine: '#f368e0',    // 七夕 - 粉红色
  midAutumn: '#70a1ff',    // 中秋 - 浅蓝色
  national: '#ff3838',     // 国庆 - 鲜红色
  workday: '#747d8c'       // 补班 - 灰色
}; 