declare module '@tenado/lunarjs' {
  interface LunarResult {
    sDate: string;      // 阳历日期
    sYear: number;      // 阳历年份
    sMonth: number;     // 阳历月份
    sDay: number;       // 阳历天数
    sFestival: string;  // 阳历节日
    astro: string;      // 星座
    week: number;       // 第几周
    lDate: string;      // 阴历日期
    lYear: number;      // 阴历年份
    lMonth: number;     // 阴历月份
    lDay: number;       // 阴历天数
    lFestival: string;  // 阴历节日
    cnYear: string;     // 中国年
    cnMonth: string;    // 中国月
    cnDay: string;      // 中国日
    cnWeek: string;     // 中国周
    zodiac: string;     // 生肖
    isLeap: boolean;    // 是否闰年
    isToday: boolean;   // 是否今天
  }

  interface LunarJS {
    solar2lunar: (year: number, month: number, day: number) => LunarResult;
    lunar2solar: (year: number, month: number, day: number, isLeap?: boolean) => LunarResult;
  }

  const lunarjs: LunarJS;
  export default lunarjs;
} 