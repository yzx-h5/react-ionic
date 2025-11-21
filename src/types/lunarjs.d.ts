declare module '@tenado/lunarjs' {
  interface LunarResult {
    sDate: string;      
    sYear: number;      
    sMonth: number;     
    sDay: number;       
    sFestival: string;  
    astro: string;      
    week: number;       
    lDate: string;      
    lYear: number;      
    lMonth: number;     
    lDay: number;       
    lFestival: string;  
    cnYear: string;     
    cnMonth: string;    
    cnDay: string;      
    cnWeek: string;     
    zodiac: string;     
    isLeap: boolean;    
    isToday: boolean;   
  }

  interface LunarJS {
    solar2lunar: (year: number, month: number, day: number) => LunarResult;
    lunar2solar: (year: number, month: number, day: number, isLeap?: boolean) => LunarResult;
  }

  const lunarjs: LunarJS;
  export default lunarjs;
} 