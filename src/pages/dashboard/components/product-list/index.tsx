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
  IonRefresherContent,
  IonRefresher,
  RefresherCustomEvent,
} from '@ionic/react';
import { addOutline, refreshOutline } from 'ionicons/icons';

import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { query } from '@/api/products';
import { SETREFRESAH } from '@/redux/type';
import ProductCard from '@/components/product-card';
import { RootState } from '@/redux/types';
import { ProductDetailType } from '@/types/ProductDetail';
import ScrollToTop from '@/components/scroll-to-top';
import EmptyState from '@/components/empty-state';
import './index.scss';

interface ProductListProps {
  [key: string]: unknown;
}

const ProductList: React.FC<ProductListProps> = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const history = useHistory();
  const location = useLocation();
  const { startLoading, stopLoading } = useLoading();
  const [rotate, setRotate] = useState(false);
  const { showAlert } = useAlert();
  const [describe, setDescribe] = useState('');
  const [products, setProducts] = useState<ProductDetailType[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [isData, setIsData] = useState(true);
  const [sortBy, setSortBy] = useState<string>('updateTime');
  const [sortOrder, setSortOrder] = useState<string>('desc');
  const [pageSize, setPageSize] = useState(10);
  const refresh = useSelector((state: RootState) => state.refresh);
  const previousPathRef = useRef(location.pathname);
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
    } catch (ex: unknown) {
      const errorMessage = ex && typeof ex === 'object' && 'response' in ex 
        ? get(ex, 'response.data.message', String(ex))
        : String(ex);
      showAlert(errorMessage);
    } finally {
      stopLoading();
    }
  };

  const getProducts = async ({ page = 1, pageSize = 10, sortBy = 'updateTime', sortOrder = 'desc', filters = { describe: '', productName: '', pid: '' } }): Promise<{ records: ProductDetailType[]; total?: number }> => {
    try {
      setLoading(true);
      startLoading();
      const res = await query({
        page,
        pageSize,
        sortBy,
        sortOrder,
        filters
      });
      return res.data;
    } catch (ex: unknown) {
      const errorMessage = ex && typeof ex === 'object' && 'response' in ex 
        ? get(ex, 'response.data.message', String(ex))
        : String(ex);
      showAlert(errorMessage);
      return { records: [] };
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
    } catch (ex: unknown) {
      const errorMessage = ex && typeof ex === 'object' && 'response' in ex 
        ? get(ex, 'response.data.message', String(ex))
        : String(ex);
      showAlert(errorMessage);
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
    } catch (ex: unknown) {
      const errorMessage = ex && typeof ex === 'object' && 'response' in ex 
        ? get(ex, 'response.data.message', String(ex))
        : String(ex);
      showAlert(errorMessage);
    }
  };

  const fetchData = async () => {
    if (!isData) return;
    if (!loading) {
      setPage((prevPage) => prevPage + 1);
    }
    try {
      setLoading(true);
      const res = await query({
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
    } catch (ex: unknown) {
      const errorMessage = ex && typeof ex === 'object' && 'response' in ex 
        ? get(ex, 'response.data.message', String(ex))
        : String(ex);
      showAlert(errorMessage);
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

  const handleClick = (item: ProductDetailType, type?: string) => {
    const route = type === 'edit'
      ? `/dashboard/product-edit/${item.pid}`
      : `/dashboard/product-detail/${item.pid}`;

    history.push(route);
  };

  async function handleRefresh(event: RefresherCustomEvent) {
    try {
      setPage(1);
      setIsData(true);
      const res = await query({
        page: 1,
        pageSize,
        sortBy,
        sortOrder,
        filters: { describe, productName: describe, pid: describe }
      });
      setProducts(get(res, 'data.records', []));
    } catch (ex: unknown) {
      const errorMessage = ex && typeof ex === 'object' && 'response' in ex 
        ? get(ex, 'response.data.message', '刷新失败，请重试')
        : '刷新失败，请重试';
      showAlert(errorMessage);
    } finally {
      event.detail.complete();
    }
  }

  return (
    <>
      <div className='product-list-search-box'>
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
          <IonSelectOption value='pid'>ID</IonSelectOption>
          <IonSelectOption value='createdTime'>创建时间</IonSelectOption>
          <IonSelectOption value='updateTime'>更新时间</IonSelectOption>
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
          className={`product-list-transparent-btn`}
          onClick={goToCreate}
          shape='round'
        >
          <IonIcon slot='icon-only' icon={addOutline}></IonIcon>
        </IonButton>
        <IonButton
          className={`product-list-transparent-btn refresh-btn ${rotate ? 'product-list-rotate' : ''}`}
          onClick={handleOnly}
          shape='round'
        >
          <IonIcon slot='icon-only' icon={refreshOutline}></IonIcon>
        </IonButton>
      </div>

      <IonContent className='ion-padding product-list-box'>
        <IonRefresher slot='fixed' onIonRefresh={handleRefresh}>
          <IonRefresherContent></IonRefresherContent>
        </IonRefresher>
        {
          isEmpty(products) && !loading ? (
            <EmptyState></EmptyState>
          ) : (
            <div className='product-list-products-ul' ref={containerRef}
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
                    class='product-list-product-card'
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
              <ScrollToTop bottom={100} containerRef={containerRef} />
            </div>
          )
        }
      </IonContent>
    </>
  );
};

export default ProductList;
