
export interface HolidayEvent {
  title: string;
  start: string;
  color: string;
  allDay: boolean;
}


export const holidays2025: HolidayEvent[] = [
  
  { title: '元旦', start: '2025-01-01', color: '#ff4757', allDay: true },
  
  
  { title: '除夕', start: '2025-01-28', color: '#ff6348', allDay: true },
  { title: '春节 (蛇年)', start: '2025-01-29', color: '#ff6348', allDay: true },
  { title: '初二', start: '2025-01-30', color: '#ff6348', allDay: true },
  { title: '初三', start: '2025-01-31', color: '#ff6348', allDay: true },
  { title: '初四', start: '2025-02-01', color: '#ff6348', allDay: true },
  { title: '初五', start: '2025-02-02', color: '#ff6348', allDay: true },
  { title: '初六', start: '2025-02-03', color: '#ff6348', allDay: true },
  { title: '初七', start: '2025-02-04', color: '#ff6348', allDay: true },
  
  
  { title: '元宵节', start: '2025-02-12', color: '#ff9ff3', allDay: true },
  
  
  { title: '清明节', start: '2025-04-05', color: '#2ed573', allDay: true },
  
  
  { title: '劳动节', start: '2025-05-01', color: '#ffa502', allDay: true },
  
  
  { title: '端午节', start: '2025-05-31', color: '#3742fa', allDay: true },
  
  
  { title: '七夕节', start: '2025-08-29', color: '#f368e0', allDay: true },
  
  
  { title: '中秋节', start: '2025-10-06', color: '#70a1ff', allDay: true },
  
  
  { title: '国庆节', start: '2025-10-01', color: '#ff3838', allDay: true },
  
  
  { title: '补班', start: '2025-01-26', color: '#747d8c', allDay: true },
  { title: '补班', start: '2025-02-08', color: '#747d8c', allDay: true },
  { title: '补班', start: '2025-04-27', color: '#747d8c', allDay: true },
  { title: '补班', start: '2025-09-28', color: '#747d8c', allDay: true },
  { title: '补班', start: '2025-10-11', color: '#747d8c', allDay: true },
];


export const holidays2026: HolidayEvent[] = [
  
  { title: '元旦', start: '2026-01-01', color: '#ff4757', allDay: true },
  
  
  { title: '除夕', start: '2026-02-16', color: '#ff6348', allDay: true },
  { title: '春节 (马年)', start: '2026-02-17', color: '#ff6348', allDay: true },
  { title: '初二', start: '2026-02-18', color: '#ff6348', allDay: true },
  { title: '初三', start: '2026-02-19', color: '#ff6348', allDay: true },
  { title: '初四', start: '2026-02-20', color: '#ff6348', allDay: true },
  { title: '初五', start: '2026-02-21', color: '#ff6348', allDay: true },
  { title: '初六', start: '2026-02-22', color: '#ff6348', allDay: true },
  
  
  { title: '元宵节', start: '2026-03-03', color: '#ff9ff3', allDay: true },
  
  
  { title: '清明节', start: '2026-04-05', color: '#2ed573', allDay: true },
  
  
  { title: '劳动节', start: '2026-05-01', color: '#ffa502', allDay: true },
  
  
  { title: '端午节', start: '2026-06-19', color: '#3742fa', allDay: true },
  
  
  { title: '七夕节', start: '2026-08-19', color: '#f368e0', allDay: true },
  
  
  { title: '中秋节', start: '2026-09-25', color: '#70a1ff', allDay: true },
  
  
  { title: '国庆节', start: '2026-10-01', color: '#ff3838', allDay: true },
  { title: '国庆假期', start: '2026-10-02', color: '#ff3838', allDay: true },
  { title: '国庆假期', start: '2026-10-03', color: '#ff3838', allDay: true },
];


export const allHolidays: HolidayEvent[] = [...holidays2025, ...holidays2026];


export const holidayColors = {
  newYear: '#ff4757',      
  springFestival: '#ff6348', 
  traditional: '#ff9ff3',   
  tomb: '#2ed573',         
  labor: '#ffa502',        
  dragonBoat: '#3742fa',   
  valentine: '#f368e0',    
  midAutumn: '#70a1ff',    
  national: '#ff3838',     
  workday: '#747d8c'       
}; 