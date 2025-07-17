import React, { useState, useEffect } from 'react';
import { IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonIcon, IonButtons, IonItem, IonLabel, IonModal, IonHeader, IonToolbar, IonTitle, IonInput, IonTextarea, IonDatetime, IonCheckbox, IonSpinner, IonToast, IonAlert } from '@ionic/react';
import { add, calendar, time, location } from 'ionicons/icons';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import zhCnLocale from '@fullcalendar/core/locales/zh-cn';
import { calendarDB, CalendarEvent } from '@/utils/indexedDB';
import './index.scss';

interface CalendarCardProps {
  className?: string;
}

const CalendarCard: React.FC<CalendarCardProps> = ({ className }) => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<any>(null);

  // 初始化数据库并加载事件
  const initializeDB = async () => {
    try {
      setLoading(true);
      await calendarDB.init();
      
      // 尝试加载现有事件
      const existingEvents = await calendarDB.getAllEvents();
      
      if (existingEvents.length === 0) {
        // 如果没有事件，创建默认事件
        const defaultEvents: CalendarEvent[] = [
          {
            id: '1',
            title: '团队会议',
            start: new Date().toISOString().split('T')[0] + 'T10:00:00',
            end: new Date().toISOString().split('T')[0] + 'T11:00:00',
            description: '每周团队例会',
            location: '会议室A',
            color: '#3880ff'
          },
          {
            id: '2',
            title: '项目截止日期',
            start: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            allDay: true,
            description: 'React项目最终截止',
            color: '#eb445a'
          },
          {
            id: '3',
            title: '客户演示',
            start: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] + 'T14:30:00',
            end: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] + 'T16:00:00',
            description: '向客户展示最新功能',
            location: '线上会议',
            color: '#2dd36f'
          }
        ];
        
        await calendarDB.saveEvents(defaultEvents);
        setEvents(defaultEvents);
      } else {
        setEvents(existingEvents);
      }
    } catch (error) {
      console.error('初始化数据库失败:', error);
      showToastMessage('数据库初始化失败');
    } finally {
      setLoading(false);
    }
  };

  // 显示提示信息
  const showToastMessage = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
  };

  const [isAddEventModalOpen, setIsAddEventModalOpen] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    start: '',
    end: '',
    allDay: false,
    description: '',
    location: '',
    color: '#3880ff'
  });

  const [calendarView, setCalendarView] = useState('dayGridMonth');

  // 根据视图类型动态调整高度
  const getCalendarHeight = () => {
    switch (calendarView) {
      case 'timeGridWeek':
        return '400px';
      case 'timeGridDay':
        return '450px';
      case 'listMonth':
        return '300px';
      default:
        return '350px';
    }
  };

  // 处理日期点击
  const handleDateClick = (arg: any) => {
    const clickedDate = arg.dateStr;
    setNewEvent({
      ...newEvent,
      start: clickedDate + 'T09:00:00',
      end: clickedDate + 'T10:00:00'
    });
    setIsAddEventModalOpen(true);
  };

  // 处理事件点击（删除）
  const handleEventClick = async (clickInfo: any) => {
    if (confirm(`确定要删除事件 "${clickInfo.event.title}" 吗？`)) {
      try {
        await calendarDB.deleteEvent(clickInfo.event.id);
        clickInfo.event.remove();
        const updatedEvents = events.filter(event => event.id !== clickInfo.event.id);
        setEvents(updatedEvents);
        showToastMessage('事件删除成功');
      } catch (error) {
        console.error('删除事件失败:', error);
        showToastMessage('删除事件失败');
      }
    }
  };

  // 添加新事件
  const handleAddEvent = async () => {
    if (!newEvent.title.trim()) return;

    const eventToAdd: CalendarEvent = {
      id: Date.now().toString(),
      title: newEvent.title,
      start: newEvent.start,
      end: newEvent.allDay ? undefined : newEvent.end,
      allDay: newEvent.allDay,
      description: newEvent.description,
      location: newEvent.location,
      color: newEvent.color
    };

    try {
      await calendarDB.addEvent(eventToAdd);
      setEvents([...events, eventToAdd]);
      setIsAddEventModalOpen(false);
      setNewEvent({
        title: '',
        start: '',
        end: '',
        allDay: false,
        description: '',
        location: '',
        color: '#3880ff'
      });
      showToastMessage('事件添加成功');
    } catch (error) {
      console.error('添加事件失败:', error);
      showToastMessage('添加事件失败');
    }
  };

  // 处理事件拖拽
  const handleEventDrop = async (dropInfo: any) => {
    try {
      const event = events.find(e => e.id === dropInfo.event.id);
      if (event) {
        const updatedEvent: CalendarEvent = {
          ...event,
          start: dropInfo.event.start.toISOString(),
          end: dropInfo.event.end ? dropInfo.event.end.toISOString() : undefined
        };
        
        await calendarDB.updateEvent(updatedEvent);
        const updatedEvents = events.map(e => e.id === event.id ? updatedEvent : e);
        setEvents(updatedEvents);
        showToastMessage('事件时间已更新');
      }
    } catch (error) {
      console.error('更新事件失败:', error);
      showToastMessage('更新事件失败');
      dropInfo.revert();
    }
  };

  // 处理事件调整大小
  const handleEventResize = async (resizeInfo: any) => {
    try {
      const event = events.find(e => e.id === resizeInfo.event.id);
      if (event) {
        const updatedEvent: CalendarEvent = {
          ...event,
          start: resizeInfo.event.start.toISOString(),
          end: resizeInfo.event.end ? resizeInfo.event.end.toISOString() : undefined
        };
        
        await calendarDB.updateEvent(updatedEvent);
        const updatedEvents = events.map(e => e.id === event.id ? updatedEvent : e);
        setEvents(updatedEvents);
        showToastMessage('事件时长已更新');
      }
    } catch (error) {
      console.error('更新事件失败:', error);
      showToastMessage('更新事件失败');
      resizeInfo.revert();
    }
  };

  // 组件初始化
  useEffect(() => {
    initializeDB();
    
    // 组件卸载时关闭数据库连接
    return () => {
      calendarDB.close();
    };
  }, []);

  // 日历视图选项
  const viewOptions = [
    { value: 'dayGridMonth', label: '月视图' },
    { value: 'timeGridWeek', label: '周视图' },
    { value: 'timeGridDay', label: '日视图' },
    { value: 'listMonth', label: '列表视图' }
  ];

  return (
    <>
      <IonCard className={`calendar-card ${className || ''}`}>
        <IonCardHeader>
          <div className="calendar-header">
            <div className="calendar-title-section">
              <IonIcon icon={calendar} className="calendar-icon" />
              <IonCardTitle>智能日历</IonCardTitle>
            </div>
            <IonButtons>
              <select 
                className="view-selector"
                value={calendarView} 
                onChange={(e) => setCalendarView(e.target.value)}
              >
                {viewOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <IonButton 
                fill="clear" 
                size="small" 
                onClick={() => setIsAddEventModalOpen(true)}
              >
                <IonIcon icon={add} />
              </IonButton>
            </IonButtons>
          </div>
        </IonCardHeader>
        
        <IonCardContent>
          <div className="calendar-container">
            <FullCalendar
              key={calendarView} // 强制重新渲染以切换视图
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: ''
              }}
              initialView={calendarView}
              editable={true}
              selectable={true}
              selectMirror={true}
              dayMaxEvents={true}
              weekends={true}
              events={events}
              dateClick={handleDateClick}
              eventClick={handleEventClick}
              height="auto"
              contentHeight={getCalendarHeight()}
              locale={zhCnLocale}
              firstDay={1}
              eventDisplay="block"
              dayHeaderFormat={{ weekday: 'short' }}
              slotMinTime="06:00:00"
              slotMaxTime="22:00:00"
              allDaySlot={true}
              nowIndicator={true}
              businessHours={{
                daysOfWeek: [1, 2, 3, 4, 5], // 周一到周五
                startTime: '09:00',
                endTime: '18:00',
              }}
              eventTimeFormat={{
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
              }}
              eventMouseEnter={(info) => {
                info.el.style.cursor = 'pointer';
                info.el.title = `${info.event.title}\n${info.event.extendedProps.description || ''}`;
              }}
            />
          </div>
          
          <div className="calendar-stats">
            <div className="stat-item">
              <span className="stat-label">本月事件</span>
              <span className="stat-value">{events.length}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">今日事件</span>
              <span className="stat-value">
                {events.filter(event => 
                  event.start.startsWith(new Date().toISOString().split('T')[0])
                ).length}
              </span>
            </div>
          </div>
        </IonCardContent>
      </IonCard>

      {/* 添加事件模态框 */}
      <IonModal 
        isOpen={isAddEventModalOpen} 
        onDidDismiss={() => setIsAddEventModalOpen(false)}
        className="add-event-modal"
      >
        <IonHeader>
          <IonToolbar>
            <IonTitle>添加新事件</IonTitle>
            <IonButtons slot="end">
              <IonButton onClick={() => setIsAddEventModalOpen(false)}>取消</IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>
        
        <IonCardContent className="add-event-content">
          <IonItem>
            <IonLabel position="stacked">事件标题 *</IonLabel>
            <IonInput
              value={newEvent.title}
              placeholder="输入事件标题"
              onIonInput={(e) => setNewEvent({...newEvent, title: e.detail.value!})}
            />
          </IonItem>

          <IonItem>
            <IonLabel position="stacked">开始时间</IonLabel>
            <IonDatetime
              value={newEvent.start}
              onIonChange={(e) => setNewEvent({...newEvent, start: e.detail.value as string})}
              presentation="date-time"
              preferWheel={true}
            />
          </IonItem>

          <IonItem>
            <IonCheckbox
              checked={newEvent.allDay}
              onIonChange={(e) => setNewEvent({...newEvent, allDay: e.detail.checked})}
            />
            <IonLabel className="ion-margin-start">全天事件</IonLabel>
          </IonItem>

          {!newEvent.allDay && (
            <IonItem>
              <IonLabel position="stacked">结束时间</IonLabel>
              <IonDatetime
                value={newEvent.end}
                onIonChange={(e) => setNewEvent({...newEvent, end: e.detail.value as string})}
                presentation="date-time"
                preferWheel={true}
              />
            </IonItem>
          )}

          <IonItem>
            <IonLabel position="stacked">描述</IonLabel>
            <IonTextarea
              value={newEvent.description}
              placeholder="事件描述（可选）"
              onIonInput={(e) => setNewEvent({...newEvent, description: e.detail.value!})}
              rows={3}
            />
          </IonItem>

          <IonItem>
            <IonLabel position="stacked">地点</IonLabel>
            <IonInput
              value={newEvent.location}
              placeholder="事件地点（可选）"
              onIonInput={(e) => setNewEvent({...newEvent, location: e.detail.value!})}
            />
          </IonItem>

          <IonItem>
            <IonLabel position="stacked">颜色</IonLabel>
            <div className="color-picker">
              {['#3880ff', '#2dd36f', '#ffc409', '#eb445a', '#92949c', '#9d4edd'].map(color => (
                <div
                  key={color}
                  className={`color-option ${newEvent.color === color ? 'selected' : ''}`}
                  style={{ backgroundColor: color }}
                  onClick={() => setNewEvent({...newEvent, color})}
                />
              ))}
            </div>
          </IonItem>

          <div className="modal-buttons">
            <IonButton
              expand="block"
              onClick={handleAddEvent}
              disabled={!newEvent.title.trim()}
            >
              添加事件
            </IonButton>
          </div>
        </IonCardContent>
      </IonModal>
    </>
  );
};

export default CalendarCard; 