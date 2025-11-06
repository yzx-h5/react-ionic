import React, { useState, useEffect, useMemo } from 'react';
import {
  IonModal,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonButtons,
  IonIcon,
  IonChip,
  IonRefresher,
  IonRefresherContent,
  useIonToast,
  useIonAlert,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonSpinner,
} from '@ionic/react';
import {
  closeOutline,
  trashOutline,
  copyOutline,
  cloudDownloadOutline,
  eyeOutline,
  createOutline,
} from 'ionicons/icons';
import { ColumnDef } from '@tanstack/react-table';
import {
  queryTemplate,
  deleteTemplate,
  cloneTemplate,
  getTemplateStats,
} from '@/api/template';
import { Template, QueryTemplateParams } from '@/types/Template';
import { ComponentInstance } from '../types';
import PreviewModal from './PreviewModal';
import EditTemplateModal from './EditTemplateModal';
import TanStackTable from '@/components/react-table';
import Pagination from '@/components/pagination';
import './TemplateModal.scss';

interface TemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadTemplate: (template: Template) => void;
  onEditTemplate?: (template: Template) => void;
  refreshTrigger?: number;
}

const TemplateModal: React.FC<TemplateModalProps> = ({
  isOpen,
  onClose,
  onLoadTemplate,
  onEditTemplate,
  refreshTrigger,
}) => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [present] = useIonToast();
  const [presentAlert] = useIonAlert();

  // 预览弹窗状态
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

  // 统计信息
  const [stats, setStats] = useState({ total: 0, activeCount: 0, inactiveCount: 0 });

  // 查询参数
  const [queryParams, setQueryParams] = useState<QueryTemplateParams>({
    page: 1,
    pageSize: 10,
    sortBy: 'createdTime',
    sortOrder: 'desc',
    status: '',
    channel: '',
  });

  const [total, setTotal] = useState(0);
  const searchTimerRef = React.useRef<NodeJS.Timeout | null>(null);
  const shouldResetPageRef = React.useRef<boolean>(true);
  const isInitializedRef = React.useRef<boolean>(false);

  const handlePageChange = (selectedPage: number, pageSize: number) => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
    
    shouldResetPageRef.current = false;
    
    setQueryParams(prev => ({
      ...prev,
      page: selectedPage + 1,
      pageSize,
    }));
  };

  const handleSort = (columnId: string, sortOrder: string) => {
    setQueryParams(prev => {
      const isSortChanged = prev.sortBy !== columnId || prev.sortOrder !== sortOrder;
      
      if (!isSortChanged) {
        return prev;
      }
      
      return {
        ...prev,
        sortBy: columnId,
        sortOrder: sortOrder as 'asc' | 'desc',
        page: 1,
      };
    });
  };

  const loadTemplates = async (refresh = false) => {
    try {
      setLoading(true);
      const params: any = {
        page: queryParams.page,
        pageSize: queryParams.pageSize,
        sortBy: queryParams.sortBy,
        sortOrder: queryParams.sortOrder,
      };

      if (searchText) params.templateName = searchText;
      if (queryParams.channel) params.channel = queryParams.channel;
      if (queryParams.status) params.status = queryParams.status;

      const response = await queryTemplate(params);

      if (response.statusCode === 200) {
        setTemplates(response.data.records);
        setTotal(response.data.total);
      }
    } catch (error) {
      console.error('加载模板列表失败:', error);
      present({
        message: '加载模板列表失败',
        duration: 2000,
        color: 'danger',
        position: 'top',
      });
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await getTemplateStats();
      if (response.statusCode === 200) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('获取统计信息失败:', error);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadTemplates();
      loadStats();
    }
  }, [isOpen, queryParams.page, queryParams.pageSize, queryParams.sortBy, queryParams.sortOrder, queryParams.status, queryParams.channel]);

  useEffect(() => {
    if (isOpen && refreshTrigger !== undefined && refreshTrigger > 0) {
      loadTemplates();
      loadStats();
    }
  }, [refreshTrigger]);

  useEffect(() => {
    if (!isOpen) {
      isInitializedRef.current = false;
      return;
    }
    
    if (!isInitializedRef.current) {
      isInitializedRef.current = true;
      return;
    }
    
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    
    shouldResetPageRef.current = true;
    
    searchTimerRef.current = setTimeout(() => {
      if (shouldResetPageRef.current) {
        setQueryParams(prev => ({ ...prev, page: 1 }));
      }
      shouldResetPageRef.current = true;
      searchTimerRef.current = null;
    }, 500);
    
    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
        searchTimerRef.current = null;
      }
    };
  }, [isOpen, searchText]);

  const handleLoadTemplate = async (template: Template) => {
    try {
      JSON.parse(template.templateData);
      onLoadTemplate(template);
      present({
        message: `模板 "${template.templateName}" 加载成功！`,
        duration: 2000,
        color: 'success',
        position: 'top',
      });
      onClose();
    } catch (error) {
      present({
        message: '模板数据解析失败',
        duration: 2000,
        color: 'danger',
        position: 'top',
      });
    }
  };

  const handleDeleteTemplate = async (template: Template) => {
    presentAlert({
      header: '确认删除',
      message: `确定要删除模板 "${template.templateName}" 吗？`,
      buttons: [
        {
          text: '取消',
          role: 'cancel',
        },
        {
          text: '删除',
          role: 'destructive',
          handler: async () => {
            try {
              const response = await deleteTemplate({ id: template.id });
              if (response.statusCode === 200) {
                present({
                  message: '删除成功',
                  duration: 2000,
                  color: 'success',
                  position: 'top',
                });
                loadTemplates();
                loadStats();
              }
            } catch (error: any) {
              console.error('删除模板失败:', error);
              present({
                message: error?.response?.data?.message || '删除失败',
                duration: 2000,
                color: 'danger',
                position: 'top',
              });
            }
          },
        },
      ],
    });
  };

  const handleCloneTemplate = async (template: Template) => {
    try {
      const response = await cloneTemplate({
        id: template.id,
        templateName: `${template.templateName} (副本)`,
      });
      if (response.statusCode === 200) {
        present({
          message: '克隆成功',
          duration: 2000,
          color: 'success',
          position: 'top',
        });
        loadTemplates();
        loadStats();
      }
    } catch (error: any) {
      console.error('克隆模板失败:', error);
      present({
        message: error?.response?.data?.message || '克隆失败',
        duration: 2000,
        color: 'danger',
        position: 'top',
      });
    }
  };

  const handleRefresh = async (event: CustomEvent) => {
    await loadTemplates(true);
    await loadStats();
    event.detail.complete();
  };

  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    return d.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getUserName = (uid: any) => {
    if (typeof uid === 'string') return uid;
    return uid?.realName || uid?.username || '未知用户';
  };

  const handlePreviewTemplate = (template: Template) => {
    try {
      JSON.parse(template.templateData);
      setSelectedTemplate(template);
      setShowPreviewModal(true);
    } catch (error) {
      present({
        message: '模板数据解析失败',
        duration: 2000,
        color: 'danger',
        position: 'top',
      });
    }
  };

  const handleEditTemplate = (template: Template) => {
    if (onEditTemplate) {
      onEditTemplate(template);
    }
  };

  const columns = useMemo<ColumnDef<Template>[]>(
    () => [
      {
        accessorKey: 'templateName',
        header: '模板名称',
        cell: ({ row }) => (
          <div style={{ fontWeight: 500 }}>{row.original.templateName}</div>
        ),
      },
      {
        accessorKey: 'channel',
        header: '渠道',
        cell: ({ row }) => {
          const channelMap: Record<string, string> = {
            mobile: '移动端',
            pc: 'PC端',
            'mini-program': '小程序',
          };
          const channel = row.original.channel || '';
          return <span>{channelMap[channel] || channel}</span>;
        },
      },
      {
        accessorKey: 'version',
        header: '版本',
        size: 80,
        cell: ({ row }) => <IonChip color="tertiary">v{row.original.version}</IonChip>,
      },
      {
        accessorKey: 'status',
        header: '状态',
        size: 80,
        cell: ({ row }) => (
          <IonChip color={row.original.status === 'active' ? 'success' : 'medium'}>
            {row.original.status === 'active' ? '启用' : '禁用'}
          </IonChip>
        ),
      },
      {
        accessorKey: 'uid',
        header: '创建者',
        cell: ({ row }) => <span>{getUserName(row.original.uid)}</span>,
      },
      {
        accessorKey: 'createdTime',
        header: '创建时间',
        cell: ({ row }) => <span>{formatDate(row.original.createdTime)}</span>,
      },
      {
        id: 'actions',
        header: '操作',
        size: 220,
        cell: ({ row }) => (
          <div className="action-buttons">
            <IonButton
              size="small"
              fill="clear"
              color="medium"
              onClick={() => handlePreviewTemplate(row.original)}
              title="预览"
            >
              <IonIcon slot="icon-only" icon={eyeOutline} />
            </IonButton>
            <IonButton
              size="small"
              fill="clear"
              color="primary"
              onClick={() => handleEditTemplate(row.original)}
              title="编辑"
            >
              <IonIcon slot="icon-only" icon={createOutline} />
            </IonButton>
            <IonButton
              size="small"
              fill="clear"
              onClick={() => handleLoadTemplate(row.original)}
              title="加载"
            >
              <IonIcon slot="icon-only" icon={cloudDownloadOutline} />
            </IonButton>
            <IonButton
              size="small"
              fill="clear"
              color="secondary"
              onClick={() => handleCloneTemplate(row.original)}
              title="克隆"
            >
              <IonIcon slot="icon-only" icon={copyOutline} />
            </IonButton>
            <IonButton
              size="small"
              fill="clear"
              color="danger"
              onClick={() => handleDeleteTemplate(row.original)}
              title="删除"
            >
              <IonIcon slot="icon-only" icon={trashOutline} />
            </IonButton>
          </div>
        ),
      },
    ],
    []
  );

  return (
    <IonModal isOpen={isOpen} onDidDismiss={onClose} className="template-modal">
      <IonHeader>
        <IonToolbar>
          <IonTitle>
            模板管理
            {stats.total > 0 && (
              <span className="stats-text">
                （总数：{stats.total} 启用：{stats.activeCount} 禁用：{stats.inactiveCount}）
              </span>
            )}
          </IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={onClose}>
              <IonIcon icon={closeOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        <div className="template-list-container">
          <div className="filter-bar">
            <IonSearchbar
              value={searchText}
              onIonInput={(e) => setSearchText(e.detail.value || '')}
              placeholder="搜索模板名称"
              debounce={500}
            />

            <div className="filter-controls">
              <IonSelect
                className="select-field"
                mode="md"
                value={queryParams.channel}
                label="渠道"
                labelPlacement="floating"
                fill="outline"
                interface={window.innerWidth < 765 ? 'alert' : 'popover'}
                onIonChange={(e) => setQueryParams(prev => ({ ...prev, channel: e.detail.value || '', page: 1 }))}
              >
                <IonSelectOption value="">全部渠道</IonSelectOption>
                <IonSelectOption value="mobile">移动端</IonSelectOption>
                <IonSelectOption value="pc">PC端</IonSelectOption>
                <IonSelectOption value="mini-program">小程序</IonSelectOption>
              </IonSelect>

              <IonSelect
                className="select-field"
                mode="md"
                value={queryParams.status}
                label="状态"
                labelPlacement="floating"
                fill="outline"
                interface={window.innerWidth < 765 ? 'alert' : 'popover'}
                onIonChange={(e) => setQueryParams(prev => ({ ...prev, status: e.detail.value || '', page: 1 }))}
              >
                <IonSelectOption value="">全部状态</IonSelectOption>
                <IonSelectOption value="active">启用</IonSelectOption>
                <IonSelectOption value="inactive">禁用</IonSelectOption>
              </IonSelect>
            </div>
          </div>

          <div className="table-wrapper">
            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
                <IonSpinner name="crescent" />
              </div>
            ) : templates.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--ion-color-medium)' }}>
                暂无模板数据
              </div>
            ) : (
              <TanStackTable
                data={templates}
                columns={columns}
                enablePagination={false}
                enableSorting={true}
                onSort={handleSort}
                initialSorting={
                  queryParams.sortBy
                    ? [
                        {
                          id: queryParams.sortBy,
                          desc: queryParams.sortOrder === 'desc',
                        },
                      ]
                    : []
                }
                maxHeight="calc(100vh - 350px)"
              />
            )}
          </div>

          {total > 0 && (
            <div className="pagination-wrapper">
              <Pagination
                totalPages={total}
                initialPage={queryParams.page}
                initPageSize={queryParams.pageSize}
                pageSizeOptions={[5, 10, 15, 20, 30]}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>
      </IonContent>

      {/* 预览模板弹窗 - 复用 PreviewModal */}
      {selectedTemplate && (
        <PreviewModal
          isOpen={showPreviewModal}
          components={JSON.parse(selectedTemplate.templateData)}
          onClose={() => setShowPreviewModal(false)}
        />
      )}
    </IonModal>
  );
};

export default TemplateModal;
