export interface EventRegistryArticle {
  _id: string;
  uri: string;
  __v?: number;
  authors: string[];
  body: string;
  createdTime: string;
  dataType: string;
  date: string;
  dateTime: string;
  dateTimePub: string;
  eventUri: string;
  image: string | null;
  isDuplicate: boolean;
  lang: string;
  relevance: number;
  sentiment: number | null;
  sim: number;
  source: {
    uri: string;
    dataType: string;
    title: string;
  };
  time: string;
  title: string;
  updateTime: string;
  url: string;
  wgt: number;
}

export interface QueryArticlesParams {
  page: number;
  pageSize: number;
  sortBy: string;
  sortOrder: string;
  filters: object;
}

export interface QueryArticlesResponse {
  statusCode: number;
  message: string;
  data: {
    total: number;
    page: number;
    pageSize: number;
    records: EventRegistryArticle[];
    filters: object;
  };
}

