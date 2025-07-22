declare module 'lunar-javascript' {
  export class Solar {
    static fromYmd(year: number, month: number, day: number): Solar;
    getLunar(): Lunar;
    getXingZuo(): string;
    toString(): string;
    toFullString(): string;
    getFestivals(): string[];
  }

  export class Lunar {
    getDayInChinese(): string;
    getMonthInChinese(): string;
    getFestivals(): string[];
    getYearShengXiao(): string;
    getSolar(): Solar;
    toString(): string;
    toFullString(): string;
  }

  export interface HolidayUtil {
    getHoliday(year: number, month: number, day: number): string | null;
  }
} 