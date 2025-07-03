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
  IonInfiniteScroll,
  IonInfiniteScrollContent,
} from '@ionic/react';
import { addOutline, refreshOutline } from 'ionicons/icons';

import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { query } from '@/api/products';
import { SETREFRESAH } from '@/redux/type';
import ProductCard from '@/components/product-card';
import { ProductDetailType } from '@/type/ProductDetail';
import ScrollToTop from '@/components/scroll-to-top';
import EmptyState from '@/components/empty-state';
import './index.scss';

const MyProductList: React.FC<any> = (props) => {
  const userInfoState = useSelector((state: any) => state.userInfo)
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
  const [isData, setIsData] = useState(true);
  const [sortBy, setSortBy] = useState<string>('updateTime');
  const [sortOrder, setSortOrder] = useState<string>('desc');
  const [pageSize, setPageSize] = useState(10);
  const refresh = useSelector((state: any) => state.refresh);
  const previousPathRef = useRef(location.pathname)
  const dispatch = useDispatch()

  useEffect(() => {
    if (previousPathRef.current === location.pathname) {
      if (refresh) {
        handleOnly();
        dispatch({ type: SETREFRESAH, data: false });
      }
      return;
    }
  }, [location]);

  const init = async () => {
    try {
      startLoading();
      setPage(1);
      setIsData(true);
      const res = await getProducts({ page: 1, pageSize, sortBy, sortOrder, filters: { describe, productName: describe, pid: describe, uid: userInfoState._id } });
      setProducts(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const getProducts = async ({ page = 1, pageSize = 10, sortBy = 'updateTime', sortOrder = 'desc', filters = { describe: '', productName: '', pid: '', uid: userInfoState._id } }): Promise<any> => {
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
      const res = await getProducts({ page: 1, pageSize, sortBy, sortOrder, filters: { describe: queryText, productName: queryText, pid: queryText, uid: userInfoState._id } });
      setProducts(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    }
  };

  const handleChange = async (value: string, id: string) => {
    try {
      setPage(1);
      setIsData(true);
      const body = { page: 1, pageSize, sortBy, sortOrder, filters: { describe, productName: describe, pid: describe, uid: userInfoState._id } };
      set(body, id, value);
      const res = await getProducts(body);
      setProducts(get(res, 'records', []));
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
      const res = await query({
        page: page + 1,
        pageSize,
        sortBy,
        sortOrder,
        filters: { describe, productName: describe, pid: describe, uid: userInfoState._id },
      });
      const data = get(res, 'data', {});
      if (!get(data, 'records')) return;
      if (data.records.length < pageSize) {
        setIsData(false);
      }
      setProducts((prevProducts) => [...prevProducts, ...data.records]);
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

  return (
    <>
      <div className='my-product-search-box'>
        <IonSearchbar
          className='my-product-search-input'
          value={ describe }
          debounce={ 1500 }
          placeholder='搜索内容'
          onIonInput={ handleInput }
          showClearButton='always'
          color='light'
        />
        <IonSelect
          className='select-field'
          mode='md'
          value={ sortBy }
          label='sortBy'
          labelPlacement='floating'
          fill='outline'
          interface={ window.innerWidth < 765 ? 'alert' : 'popover' }
          onIonChange={ (e) => {
            setSortBy(e.detail.value);
            handleChange(e.detail.value, 'sortBy');
          } }
        >
          <IonSelectOption value='pid'>Id</IonSelectOption>
          <IonSelectOption value='createdTime'>createdTime</IonSelectOption>
          <IonSelectOption value='updateTime'>updateTime</IonSelectOption>
        </IonSelect>
        <IonSelect
          className='select-field'
          mode='md'
          value={ sortOrder }
          label='sortOrder'
          labelPlacement='floating'
          fill='outline'
          interface={ window.innerWidth < 765 ? 'alert' : 'popover' }
          onIonChange={ (e) => {
            setSortOrder(e.detail.value);
            handleChange(e.detail.value, 'sortOrder');
          } }
        >
          <IonSelectOption value='asc'>asc</IonSelectOption>
          <IonSelectOption value='desc'>desc</IonSelectOption>
        </IonSelect>
        <IonButton
          className={ `transparent-btn` }
          onClick={ goToCreate }
          shape='round'
        >
          <IonIcon slot='icon-only' icon={ addOutline }></IonIcon>
        </IonButton>
        <IonButton
          className={ `transparent-btn ${rotate ? 'rotate' : ''}` }
          onClick={ handleOnly }
          shape='round'
        >
          <IonIcon slot='icon-only' icon={ refreshOutline }></IonIcon>
        </IonButton>
      </div>

      <IonContent className='ion-padding my-product-list-box' ref={ containerRef }>
        <IonList className='my-product-products-ul' >
          {
            isEmpty(products) ? <EmptyState></EmptyState> : products.map((item, index) => (
              <ProductCard
                class='my-product-product-card'
                product={ item }
                searchText={ describe }
                handleClick={ handleClick }
                handleInit={ init }
                key={ item.pid }
              />
            ))
          }
        </IonList>
        <IonInfiniteScroll
          onIonInfinite={ (ev) => {
            fetchData();
            setTimeout(() => ev.target.complete(), 500);
          } }
        >
          <IonInfiniteScrollContent></IonInfiniteScrollContent>
        </IonInfiniteScroll>
        <ScrollToTop containerRef={ containerRef } />
      </IonContent>
    </>
  );
};

export default MyProductList;
