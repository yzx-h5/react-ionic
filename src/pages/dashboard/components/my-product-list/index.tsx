import { get, set, isEmpty } from 'lodash';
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
  IonList,
  IonRefresherContent,
  IonRefresher,
  RefresherCustomEvent
} from '@ionic/react';
import { addOutline, refreshOutline } from 'ionicons/icons';

import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { queryMyProducts } from '@/api/products';
import { SETREFRESAH } from '@/redux/type';
import ProductCard from '@/components/product-card';
import { ProductDetailType } from '@/types/ProductDetail';
import ScrollToTop from '@/components/scroll-to-top';
import EmptyState from '@/components/empty-state';
import './index.scss';

const MyProductList: React.FC<any> = (props) => {
  const containerRef = useRef<any>(null);
  const history = useHistory();
  const location = useLocation();
  const { startLoading, stopLoading } = useLoading();
  const [rotate, setRotate] = useState(false);
  const { showAlert } = useAlert();
  const [describe, setDescribe] = useState('');
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [isData, setIsData] = useState(true);
  const [sortBy, setSortBy] = useState<string>('updateTime');
  const [sortOrder, setSortOrder] = useState<string>('desc');
  const [pageSize, setPageSize] = useState(10);
  const refresh = useSelector((state: any) => state.refresh);
  const previousPathRef = useRef(location.pathname)
  const dispatch = useDispatch()

  // 首次挂载时加载数据
  useEffect(() => {
    init();
  }, []);

  // 监听刷新标记，触发仅刷新
  useEffect(() => {
    if (refresh) {
      handleOnly();
      dispatch({ type: SETREFRESAH, data: false });
    }
  }, [refresh, dispatch]);

  // 路径变化记录（如后续需要根据路径触发其他逻辑）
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
      const res = await getProducts({ page: 1, pageSize, sortBy, sortOrder, filters: { describe, productName: describe, pid: describe } });
      setProducts(get(res, 'records', []));
      setTotal(get(res, 'total', 0));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const getProducts = async ({ page = 1, pageSize = 10, sortBy = 'updateTime', sortOrder = 'desc', filters = { describe: '', productName: '', pid: '' } }): Promise<any> => {
    try {
      setLoading(true);
      startLoading();
      const res = await queryMyProducts({
        page,
        pageSize,
        sortBy,
        sortOrder,
        filters
      });
      return res.data;
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
      return [];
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
      const res = await getProducts({ page: 1, pageSize, sortBy, sortOrder, filters: { describe: queryText, productName: queryText, pid: queryText } });
      setProducts(get(res, 'records', []));
      setTotal(get(res, 'total', 0));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    }
  };

  const handleChange = async (value: string, id: string) => {
    try {
      setPage(1);
      setIsData(true);
      const body = { page: 1, pageSize, sortBy, sortOrder, filters: { describe, productName: describe, pid: describe } };
      set(body, id, value);
      const res = await getProducts(body);
      setProducts(get(res, 'records', []));
      setTotal(get(res, 'total', 0));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    }
  };

  const fetchData = async () => {
    if (!isData) return;
    if (!loading) {
      setPage((prevPage) => prevPage + 1);
    }
    try {
      setLoading(true);
      const res = await queryMyProducts({
        page: page + 1,
        pageSize,
        sortBy,
        sortOrder,
        filters: { describe, productName: describe, pid: describe },
      });
      const data = get(res, 'data', {});
      if (!get(data, 'records')) return;
      if (data.records.length < pageSize) {
        setIsData(false);
      }
      setProducts((prevProducts) => [...prevProducts, ...data.records]);
      setTotal(get(data, 'total', total));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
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

  const goToCreate = () => {
    history.push(`/dashboard/product-create`);
  };

  const handleClick = async (item: ProductDetailType, type?: string) => {
    if (type === 'edit') {
      history.push(`/dashboard/product-edit/${item.pid}`);
      return
    }
    history.push(`/dashboard/product-detail/${item.pid}`);
  };

  async function handleRefresh(event: RefresherCustomEvent) {
    try {
      setPage(1);
      setIsData(true);
      const res = await queryMyProducts({
        page: 1,
        pageSize,
        sortBy,
        sortOrder,
        filters: { describe, productName: describe, pid: describe }
      });
      setProducts(get(res, 'data.records', []));
      setTotal(get(res, 'data.total', 0));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', '刷新失败，请重试'));
    } finally {
      event.detail.complete();
    }
  }

  return (
    <>
      <div className='my-product-search-box'>
        <IonSearchbar
          className='my-product-search-input'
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
          labelPlacement='floating'
          fill='outline'
          interface={window.innerWidth < 765 ? 'alert' : 'popover'}
          onIonChange={(e) => {
            setSortBy(e.detail.value);
            handleChange(e.detail.value, 'sortBy');
          }}
        >
          <IonSelectOption value='pid'>ID</IonSelectOption>
          <IonSelectOption value='createdTime'>创建时间</IonSelectOption>
          <IonSelectOption value='updateTime'>更新时间</IonSelectOption>
        </IonSelect>
        <IonSelect
          className='select-field'
          mode='md'
          value={sortOrder}
          label='顺序'
          labelPlacement='floating'
          fill='outline'
          interface={window.innerWidth < 765 ? 'alert' : 'popover'}
          onIonChange={(e) => {
            setSortOrder(e.detail.value);
            handleChange(e.detail.value, 'sortOrder');
          }}
        >
          <IonSelectOption value='asc'>升序</IonSelectOption>
          <IonSelectOption value='desc'>降序</IonSelectOption>
        </IonSelect>
        <IonButton
          className={`my-product-transparent-btn`}
          onClick={goToCreate}
          shape='round'
        >
          <IonIcon slot='icon-only' icon={addOutline}></IonIcon>
        </IonButton>
        <IonButton
          className={`my-product-transparent-btn refresh-btn ${rotate ? 'rotate' : ''}`}
          onClick={handleOnly}
          shape='round'
        >
          <IonIcon slot='icon-only' icon={refreshOutline}></IonIcon>
        </IonButton>
      </div>
      <IonContent className='ion-padding my-product-list-box'>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent>
          </IonRefresherContent>
        </IonRefresher>
        {
          isEmpty(products) && !loading ? (
            <EmptyState></EmptyState>
          ) : (
            <div className='my-product-products-grid' ref={containerRef} 
              onScroll={(e) => {
                const el = e.currentTarget as HTMLElement;
                const { scrollTop, scrollHeight, clientHeight } = el;
                const threshold = 120; // 距离底部120px触发
                if (!loading && isData && scrollTop + clientHeight >= scrollHeight - threshold) {
                  fetchData();
                }
              }}
            >
              {
                products.map((item, index) => (
                  <ProductCard
                    class='my-product-product-card'
                    product={item}
                    searchText={describe}
                    handleClick={handleClick}
                    handleInit={init}
                    key={item.pid}
                  />
                ))
              }
              {/* 加载中时显示骨架屏 */}
              {loading && Array.from({ length: 3 }).map((_, index) => (
                <ProductCard
                  key={`skeleton-${index}`}
                  loading={true}
                />
              ))}
            </div>
          )
        }
      </IonContent>
      <ScrollToTop  bottom={100} containerRef={containerRef} />
    </>
  );
};

export default MyProductList;
