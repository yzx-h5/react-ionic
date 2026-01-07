import { get } from 'lodash';
import React, { useState, useEffect } from 'react';
import {
  IonButton,
  IonContent,
  IonPage,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonBackButton,
  IonButtons,
  IonSpinner,
  IonCard,
  IonCardContent,
  IonDatetime,
  IonDatetimeButton,
  IonPopover,
  IonItem,
  IonLabel
} from '@ionic/react';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { getErrorMessage } from '@/utils/errorHandler';
import CustomInput from '@/components/custom-input';
import Toggle from '@/components/toggle';
import { getEventRegistryConfig, updateEventRegistryConfig, syncEventRegistryArticles } from '@/api/event-registry';
import { EventRegistryConfig } from '@/types/EventRegistryConfig';
import { SyncArticlesResult } from '@/types/EventRegistrySync';

const EventRegistryConfigPage: React.FC = () => {
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [isTouched, setTouched] = useState<boolean>(false);
  const [warnings, setWarnings] = useState<Array<any>>([]);
  const [config, setConfig] = useState<any>({
    key: 'default',
    articlesPage: 1,
    articlesCount: 0,
    triggerTime: '00:00',
    maxConcurrency: 5,
    processIntervalMs: 5000,
    enabled: true,
    lastTriggeredDate: ''
  });

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    try {
      setLoading(true);
      startLoading();
      const response = await getEventRegistryConfig();
      if (get(response, 'statusCode') === 200) {
        const data = get(response, 'data', {});
        setConfig(data as any);
      }
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
    } finally {
      setLoading(false);
      stopLoading();
    }
  };

  const handleSync = async () => {
    try {
      setSyncing(true);
      startLoading();
      const response = await syncEventRegistryArticles();
      if (get(response, 'statusCode') === 200) {
        const data = get(response, 'data') as SyncArticlesResult | undefined;
        if (data) {
          showAlert(`同步完成：总数 ${data.total}，成功 ${data.success}，失败 ${data.failed}，耗时 ${data.durationMs}ms`);
        } else {
          showAlert('同步完成，但未返回统计数据');
        }
      } else {
        showAlert(get(response, 'message', '同步失败'));
      }
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
    } finally {
      setSyncing(false);
      stopLoading();
    }
  };

  const handleWarningData = (warning: any) => {
    setWarnings((prevWarnings) => {
      const filtered = prevWarnings.filter((w) => w.id !== warning.id);
      return warning.message ? [...filtered, warning] : filtered;
    });
  };

  const handleSetConfig = (updatedConfig: any) => {
    setConfig(updatedConfig);
    setTouched(true);
  };

  const handleSave = async () => {
    try {
      startLoading();
      const updateData: Partial<EventRegistryConfig> = {
        ...config,
        articlesPage: Number(config.articlesPage) || 1,
        articlesCount: Number(config.articlesCount) || 0,
        maxConcurrency: Number(config.maxConcurrency) || 5,
        processIntervalMs: Number(config.processIntervalMs) || 5000,
      };
      const response = await updateEventRegistryConfig(updateData);
      if (get(response, 'statusCode') === 200) {
        showAlert('配置更新成功');
        setTouched(false);
        const data = get(response, 'data', {});
        setConfig(data as any);
      }
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
    } finally {
      stopLoading();
    }
  };

  const isFormValid = () => {
    return !!(
      config.key?.trim() &&
      config.articlesPage !== undefined &&
      config.articlesCount !== undefined &&
      config.triggerTime?.trim() &&
      config.maxConcurrency !== undefined &&
      config.processIntervalMs !== undefined
    );
  };

  if (loading) {
    return (
      <IonPage>
        <IonContent>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
            <IonSpinner name="crescent" />
          </div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonContent className="event-registry-config-content">
        <div className="event-registry-config-container">
          <IonCard>
            <IonCardContent>
              <CustomInput
                id="key"
                type="text"
                label="配置键"
                labelPlacement="floating"
                form={config}
                value={config.key}
                setValue={handleSetConfig}
                setTouched={setTouched}
                handleWarningData={handleWarningData}
                isTouched={isTouched}
                required={true}
                requiredMessage="请输入配置键"
              />

              <CustomInput
                id="articlesPage"
                type="number"
                label="文章页码"
                labelPlacement="floating"
                form={config}
                value={String(config.articlesPage || '')}
                setValue={handleSetConfig}
                setTouched={setTouched}
                handleWarningData={handleWarningData}
                isTouched={isTouched}
                required={true}
                requiredMessage="请输入文章页码"
              />

              <CustomInput
                id="articlesCount"
                type="number"
                label="文章数量"
                labelPlacement="floating"
                form={config}
                value={String(config.articlesCount || '')}
                setValue={handleSetConfig}
                setTouched={setTouched}
                handleWarningData={handleWarningData}
                isTouched={isTouched}
                required={true}
                requiredMessage="请输入文章数量"
              />

              <div className="data-time-field-wrapper">
                <IonItem className="data-time-field">
                  <IonLabel position="stacked">触发时间 <span style={{ color: 'var(--ion-color-danger)' }}>*</span></IonLabel>
                  <IonDatetimeButton datetime="trigger-time-datetime" />
                </IonItem>
              </div>
              <IonPopover keepContentsMounted={true}>
                <IonDatetime
                  id="trigger-time-datetime"
                  presentation="time"
                  preferWheel={true}
                  value={(() => {
                    // 将 HH:mm 格式转换为本地时间的 ISO 格式字符串
                    if (config.triggerTime) {
                      const [hours, minutes] = config.triggerTime.split(':');
                      const date = new Date();
                      date.setHours(parseInt(hours || '0', 10));
                      date.setMinutes(parseInt(minutes || '0', 10));
                      date.setSeconds(0);
                      date.setMilliseconds(0);
                      // 手动构建本地时间的 ISO 字符串，避免时区转换问题
                      const year = date.getFullYear();
                      const month = String(date.getMonth() + 1).padStart(2, '0');
                      const day = String(date.getDate()).padStart(2, '0');
                      const h = String(date.getHours()).padStart(2, '0');
                      const m = String(date.getMinutes()).padStart(2, '0');
                      const s = String(date.getSeconds()).padStart(2, '0');
                      // 使用本地时间构建 ISO 格式字符串（不带时区信息）
                      return `${year}-${month}-${day}T${h}:${m}:${s}`;
                    }
                    return undefined;
                  })()}
                  onIonChange={(e) => {
                    const timeValue = e.detail.value as string;
                    if (timeValue) {
                      // 从 ISO 格式字符串中直接提取时间部分（HH:mm）
                      // 格式可能是 "2024-01-01T00:00:00" 或 "2024-01-01T00:00:00Z" 等
                      const timeMatch = timeValue.match(/T(\d{2}):(\d{2})/);
                      if (timeMatch) {
                        const hours = timeMatch[1];
                        const minutes = timeMatch[2];
                        handleSetConfig({ ...config, triggerTime: `${hours}:${minutes}` });
                        setTouched(true);
                      } else {
                        // 如果正则匹配失败，使用 Date 对象作为后备方案
                        const date = new Date(timeValue);
                        const hours = String(date.getHours()).padStart(2, '0');
                        const minutes = String(date.getMinutes()).padStart(2, '0');
                        handleSetConfig({ ...config, triggerTime: `${hours}:${minutes}` });
                        setTouched(true);
                      }
                    }
                  }}
                  showDefaultButtons={true}
                  doneText="确定"
                  cancelText="取消"
                />
              </IonPopover>

              <CustomInput
                id="maxConcurrency"
                type="number"
                label="最大并发数"
                labelPlacement="floating"
                form={config}
                value={String(config.maxConcurrency || '')}
                setValue={handleSetConfig}
                setTouched={setTouched}
                handleWarningData={handleWarningData}
                isTouched={isTouched}
                required={true}
                requiredMessage="请输入最大并发数"
              />

              <CustomInput
                id="processIntervalMs"
                type="number"
                label="处理间隔（毫秒）"
                labelPlacement="floating"
                form={config}
                value={String(config.processIntervalMs || '')}
                setValue={handleSetConfig}
                setTouched={setTouched}
                handleWarningData={handleWarningData}
                isTouched={isTouched}
                required={true}
                requiredMessage="请输入处理间隔"
              />

              <Toggle
                label="启用"
                required={true}
                checked={config.enabled}
                onChange={(checked) => handleSetConfig({ ...config, enabled: checked })}
              />

              {config.lastTriggeredDate && (
                <CustomInput
                  id="lastTriggeredDate"
                  type="date"
                  label="最后触发日期"
                  labelPlacement="floating"
                  form={config}
                  value={config.lastTriggeredDate}
                  setValue={handleSetConfig}
                  setTouched={setTouched}
                  handleWarningData={handleWarningData}
                  isTouched={isTouched}
                  disabled={true}
                />
              )}

              {(config.createdTime || config.updateTime) && (
                <div className="config-info">
                  <p>
                    {config.updateTime && (
                      <span>更新时间: {new Date(config.updateTime).toLocaleString('zh-CN')}</span>
                    )}
                  </p>
                </div>
              )}

              <div className="save-button-container">
                <IonButton
                  className="orange-btn"
                  onClick={handleSave}
                  disabled={!isFormValid() || !isTouched}
                  size="default"
                >
                  保存配置
                </IonButton>
                <IonButton
                  className="orange-btn mg-l-10"
                  onClick={handleSync}
                  disabled={syncing}
                  size="default"
                >
                  立即执行
                </IonButton>
              </div>
            </IonCardContent>
          </IonCard>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default EventRegistryConfigPage;

