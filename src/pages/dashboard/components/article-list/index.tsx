import { get, isEmpty } from 'lodash';
import React, { useEffect, useRef, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  IonButton,
  IonContent,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonIcon,
  IonRefresherContent,
  IonRefresher,
  RefresherCustomEvent,
} from '@ionic/react';
import { refreshOutline } from 'ionicons/icons';

import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { queryArticles } from '@/api/event-registry';
import { SETREFRESAH } from '@/redux/type';
import ArticleCard from '@/components/article-card';
import { RootState } from '@/redux/types';
import { EventRegistryArticle } from '@/types/EventRegistryArticle';
import ScrollToTop from '@/components/scroll-to-top';
import EmptyState from '@/components/empty-state';
import { getErrorMessage } from '@/utils/errorHandler';
import './index.scss';

const ArticleList: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const history = useHistory();
  const location = useLocation();
  const { startLoading, stopLoading } = useLoading();
  const [rotate, setRotate] = useState(false);
  const { showAlert } = useAlert();
  const [describe, setDescribe] = useState('');
  const [articles, setArticles] = useState<EventRegistryArticle[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [isData, setIsData] = useState(true);
  const [sortBy, setSortBy] = useState<string>('updateTime');
  const [sortOrder, setSortOrder] = useState<string>('desc');
  const [pageSize, setPageSize] = useState(15);
  const refresh = useSelector((state: RootState) => state.refresh);
  const previousPathRef = useRef(location.pathname);
  const dispatch = useDispatch();

  useEffect(() => {
    init();
  }, []);

  useEffect(() => {
    if (refresh) {
      handleOnly();
      dispatch({ type: SETREFRESAH, data: false });
    }
  }, [refresh, dispatch]);

  useEffect(() => {
    if (previousPathRef.current !== location.pathname) {
      previousPathRef.current = location.pathname;
    }
  }, [location.pathname]);

  const init = async () => {
    try {
      startLoading();
      setPage(1);
      setIsData(true);
      const res = await getArticles({ page: 1, pageSize, sortBy, sortOrder, filters: {} });
      setArticles(get(res, 'data.records', []));
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
    } finally {
      stopLoading();
    }
  };

  const getArticles = async ({ 
    page = 1, 
    pageSize = 10, 
    sortBy = 'updateTime', 
    sortOrder = 'desc', 
    filters = {} 
  }): Promise<any> => {
    try {
      setLoading(true);
      startLoading();
      const res = await queryArticles({
        page,
        pageSize,
        sortBy,
        sortOrder,
        filters
      });
      return res;
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
      return { data: { records: [] } };
    } finally {
      setLoading(false);
      stopLoading();
    }
  };

  const handleInput = async (ev: Event) => {
    let queryText = '';
    const target = ev.target as HTMLIonSearchbarElement;
    if (target) queryText = target.value!.toLowerCase();
    setDescribe(queryText);
    try {
      setPage(1);
      setIsData(true);
      const filters: any = {};
      if (queryText) {
        filters.title = queryText;
        filters.body = queryText;
      }
      const res = await getArticles({ page: 1, pageSize, sortBy, sortOrder, filters });
      setArticles(get(res, 'data.records', []));
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
    }
  };

  const handleChange = async (value: string, id: string) => {
    try {
      setPage(1);
      setIsData(true);
      const body: any = { page: 1, pageSize, sortBy, sortOrder, filters: {} };
      if (describe) {
        body.filters.title = describe;
        body.filters.body = describe;
      }
      body[id] = value;
      const res = await getArticles(body);
      setArticles(get(res, 'data.records', []));
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
    }
  };

  const fetchData = async () => {
    if (!isData) return;
    if (!loading) {
      setPage((prevPage) => prevPage + 1);
    }
    try {
      setLoading(true);
      const filters: any = {};
      if (describe) {
        filters.title = describe;
        filters.body = describe;
      }
      const res = await queryArticles({
        page: page + 1,
        pageSize,
        sortBy,
        sortOrder,
        filters,
      });
      const data = get(res, 'data', {}) as { records?: EventRegistryArticle[] };
      if (!data.records) return;
      if (data.records.length < pageSize) {
        setIsData(false);
      }
      setArticles((prevArticles) => [...prevArticles, ...data.records!]);
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
    } finally {
      setLoading(false);
    }
  };

  const handleOnly = async () => {
    setIsData(true);
    setRotate(true);
    setTimeout(() => setRotate(false), 500);
    init();
  };

  const handleClick = (article: EventRegistryArticle) => {
    history.push({
      pathname: `/dashboard/article-detail/${article._id}`,
      state: { article }
    });
  };

  async function handleRefresh(event: RefresherCustomEvent) {
    try {
      setPage(1);
      setIsData(true);
      const filters: any = {};
      if (describe) {
        filters.title = describe;
        filters.body = describe;
      }
      const res = await queryArticles({
        page: 1,
        pageSize,
        sortBy,
        sortOrder,
        filters
      });
      setArticles(get(res, 'data.records', []));
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex) || '刷新失败，请重试');
    } finally {
      event.detail.complete();
    }
  }

  return (
    <>
      <div className='article-list-search-box'>
        <IonSearchbar
          value={describe}
          debounce={1500}
          placeholder='搜索内容'
          onIonInput={handleInput}
          showClearButton='always'
          color='light'
        />

        <IonSelect
          className='select-field'
          mode='md'
          value={sortBy}
          label='字段'
          interface={window.innerWidth < 765 ? 'alert' : 'popover'}
          labelPlacement='floating'
          fill='outline'
          onIonChange={(e) => {
            setSortBy(e.detail.value);
            handleChange(e.detail.value, 'sortBy');
          }}
        >
          <IonSelectOption value='createdTime'>创建时间</IonSelectOption>
          <IonSelectOption value='updateTime'>更新时间</IonSelectOption>
          <IonSelectOption value='dateTime'>发布时间</IonSelectOption>
        </IonSelect>
        <IonSelect
          className='select-field'
          mode='md'
          value={sortOrder}
          label='顺序'
          interface={window.innerWidth < 765 ? 'alert' : 'popover'}
          labelPlacement='floating'
          fill='outline'
          onIonChange={(e) => {
            setSortOrder(e.detail.value);
            handleChange(e.detail.value, 'sortOrder');
          }}
        >
          <IonSelectOption value='asc'>升序</IonSelectOption>
          <IonSelectOption value='desc'>降序</IonSelectOption>
        </IonSelect>
        <IonButton
          className={`article-list-transparent-btn refresh-btn ${rotate ? 'article-list-rotate' : ''}`}
          onClick={handleOnly}
          shape='round'
        >
          <IonIcon slot='icon-only' icon={refreshOutline}></IonIcon>
        </IonButton>
      </div>

      <IonContent className='ion-padding article-list-box'>
        <IonRefresher slot='fixed' onIonRefresh={handleRefresh}>
          <IonRefresherContent></IonRefresherContent>
        </IonRefresher>
        {
          isEmpty(articles) && !loading ? (
            <EmptyState></EmptyState>
          ) : (
            <div className='article-list-articles-ul' ref={containerRef}
              onScroll={(e) => {
                const el = e.currentTarget as HTMLElement;
                const { scrollTop, scrollHeight, clientHeight } = el;
                const threshold = 120; 
                if (!loading && isData && scrollTop + clientHeight >= scrollHeight - threshold) {
                  fetchData();
                }
              }}
            >
              {
                articles.map((item) => (
                  <ArticleCard
                    article={item}
                    searchText={describe}
                    handleClick={handleClick}
                    key={item._id}
                  />
                ))
              }
              {loading && Array.from({ length: 3 }).map((_, index) => (
                <ArticleCard
                  key={`skeleton-${index}`}
                  loading={true}
                  article={{} as EventRegistryArticle}
                />
              ))}
              <ScrollToTop bottom={100} containerRef={containerRef} />
            </div>
          )
        }
      </IonContent>
    </>
  );
};

export default ArticleList;

