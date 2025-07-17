import { CityInfo } from './geolocation';

const DB_NAME = 'CityDatabase';
const DB_VERSION = 1;
const STORE_NAME = 'cities';

interface RawCityData {
  Location_ID: string;
  Location_Name_ZH: string;
  Country_Region_ZH: string;
  Adm1_Name_ZH: string;
  Latitude: string;
  Longitude: string;
}

class CityDatabase {
  private db: IDBDatabase | null = null;
  private initialized = false;

  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      this.db = await this.openDatabase();
      const isEmpty = await this.isDatabaseEmpty();
      
      if (isEmpty) {
        console.log('正在初始化城市数据库...');
        await this.loadCitiesFromCSV();
        console.log('城市数据库初始化完成');
      }
      
      this.initialized = true;
    } catch (error) {
      console.error('城市数据库初始化失败:', error);
      throw error;
    }
  }

  private openDatabase(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          // 为搜索创建索引
          store.createIndex('name', 'name', { unique: false });
          store.createIndex('province', 'province', { unique: false });
        }
      };
    });
  }

  private async isDatabaseEmpty(): Promise<boolean> {
    if (!this.db) return true;

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.count();

      request.onsuccess = () => resolve(request.result === 0);
      request.onerror = () => reject(request.error);
    });
  }

  private async loadCitiesFromCSV(): Promise<void> {
    try {
      const response = await fetch('/data/China-City-List-latest.csv');
      if (!response.ok) {
        throw new Error(`无法加载城市数据: ${response.status}`);
      }

      const csvText = await response.text();
      const cities = this.parseCSV(csvText);
      await this.saveCities(cities);
    } catch (error) {
      console.error('加载 CSV 文件失败:', error);
      throw error;
    }
  }

  private parseCSV(csvText: string): CityInfo[] {
    const lines = csvText.split('\n');
    // 跳过前两行（标题行和列名行）
    const dataLines = lines.slice(2).filter(line => line.trim());

    const cities: CityInfo[] = [];

    for (const line of dataLines) {
      const columns = this.parseCSVLine(line);
      if (columns.length >= 13) {
        const city: CityInfo = {
          id: columns[0], // Location_ID
          name: columns[2], // Location_Name_ZH
          country: columns[5], // Country_Region_ZH
          province: columns[7], // Adm1_Name_ZH
          city: columns[9], // Adm2_Name_ZH (地级市)
          lat: columns[11], // Latitude
          lon: columns[12] // Longitude
        };

        if (city.id && city.name && city.lat && city.lon) {
          cities.push(city);
        }
      }
    }

    return cities;
  }

  private parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }

    result.push(current.trim());
    return result;
  }

  private async saveCities(cities: CityInfo[]): Promise<void> {
    if (!this.db) throw new Error('数据库未初始化');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);

      let completed = 0;
      const total = cities.length;

      cities.forEach(city => {
        const request = store.add(city);
        request.onsuccess = () => {
          completed++;
          if (completed === total) {
            resolve();
          }
        };
        request.onerror = () => {
          console.error('保存城市数据失败:', city, request.error);
        };
      });

      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(new Error('事务被中止'));
    });
  }

  async searchCities(query: string, limit: number = 50): Promise<CityInfo[]> {
    if (!this.initialized) {
      await this.initialize();
    }

    if (!this.db || !query.trim()) return [];

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const allCities: CityInfo[] = request.result;
        const filtered = this.filterCities(allCities, query.trim(), limit);
        resolve(filtered);
      };

      request.onerror = () => reject(request.error);
    });
  }

  private filterCities(cities: CityInfo[], query: string, limit: number): CityInfo[] {
    const queryLower = query.toLowerCase();
    
    // 优先级排序：完全匹配 > 开头匹配 > 包含匹配 > 地级市匹配
    const exactMatches: CityInfo[] = [];
    const startMatches: CityInfo[] = [];
    const containsMatches: CityInfo[] = [];
    const cityMatches: CityInfo[] = []; // 地级市下属区县匹配

    for (const city of cities) {
      const nameMatch = city.name.toLowerCase();
      const provinceMatch = city.province?.toLowerCase() || '';
      const cityMatch = city.city?.toLowerCase() || '';

      if (nameMatch === queryLower) {
        exactMatches.push(city);
      } else if (nameMatch.startsWith(queryLower) || provinceMatch.startsWith(queryLower)) {
        startMatches.push(city);
      } else if (nameMatch.includes(queryLower) || provinceMatch.includes(queryLower)) {
        containsMatches.push(city);
      } else if (cityMatch.includes(queryLower)) {
        // 搜索地级市下属的区县（如搜索"桂林"时显示桂林市下的所有区县）
        cityMatches.push(city);
      }

      // 达到限制数量时停止
      if (exactMatches.length + startMatches.length + containsMatches.length + cityMatches.length >= limit) {
        break;
      }
    }

    return [...exactMatches, ...startMatches, ...containsMatches, ...cityMatches].slice(0, limit);
  }

  async getAllCities(): Promise<CityInfo[]> {
    if (!this.initialized) {
      await this.initialize();
    }

    if (!this.db) return [];

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async clearDatabase(): Promise<void> {
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.clear();

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
}

// 单例实例
export const cityDatabase = new CityDatabase();

// 便捷函数
export const initializeCityDatabase = () => cityDatabase.initialize();
export const searchCities = (query: string, limit?: number) => cityDatabase.searchCities(query, limit);
export const getAllCities = () => cityDatabase.getAllCities(); 