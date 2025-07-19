import React, { useState, useEffect, useRef } from 'react';
import { IonCard, IonCardHeader, IonCardContent, IonButton, IonIcon, IonButtons } from '@ionic/react';
import { calendar } from 'ionicons/icons';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import zhCnLocale from '@fullcalendar/core/locales/zh-cn';
import './index.scss';

interface CalendarCardProps {
  className?: string;
}

const CalendarCard: React.FC<CalendarCardProps> = ({ className }) => {
  const [calendarView, setCalendarView] = useState('dayGridMonth');

  // 根据视图类型动态调整高度
  const getCalendarHeight = () => {
    switch (calendarView) {
      case 'timeGridWeek':
        return '350px';
      case 'timeGridDay':
        return '400px';
      case 'listMonth':
        return '300px';
      default:
        return '320px';
    }
  };

  // 横向滚动日历条相关
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const todayRef = useRef<HTMLDivElement>(null);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // 获取本月所有日期
  const getMonthDays = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const days: string[] = [];
    const totalDays = new Date(year, month + 1, 0).getDate();
    for (let d = 1; d <= totalDays; d++) {
      const date = new Date(year, month, d);
      days.push(date.toISOString().split('T')[0]);
    }
    return days;
  };
  const monthDays = getMonthDays();

  // 滚动让今天居中
  useEffect(() => {
    if (scrollContainerRef.current && todayRef.current) {
      const container = scrollContainerRef.current;
      const todayElem = todayRef.current;
      const containerWidth = container.offsetWidth;
      const todayLeft = todayElem.offsetLeft;
      const todayWidth = todayElem.offsetWidth;
      container.scrollLeft = todayLeft - containerWidth / 2 + todayWidth / 2;
    }
  }, []);

  // 星期几表头
  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  // 日历视图选项
  const viewOptions = [
    { value: 'dayGridMonth', label: '月视图' },
    { value: 'timeGridWeek', label: '周视图' },
    { value: 'timeGridDay', label: '日视图' },
    { value: 'listMonth', label: '列表视图' }
  ];

  return (
    <IonCard className={ `calendar-card ${className || ''}` }>
      <IonCardHeader>
        <div className="calendar-header">
          <div className="calendar-title-section">
            <IonIcon icon={ calendar } className="calendar-icon" />
          </div>
          <IonButtons>
            <select
              className="view-selector"
              value={ calendarView }
              onChange={ (e) => setCalendarView(e.target.value) }
            >
              { viewOptions.map(option => (
                <option key={ option.value } value={ option.value }>
                  { option.label }
                </option>
              )) }
            </select>
          </IonButtons>
        </div>
      </IonCardHeader>

      <IonCardContent>
        <div className="calendar-container">
          <FullCalendar
            key={ calendarView } // 强制重新渲染以切换视图
            plugins={ [dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin] }
            headerToolbar={ {
              left: 'prev,next today',
              center: 'title',
              right: ''
            } }
            initialView={ calendarView }
            editable={ false }
            selectable={ false }
            selectMirror={ false }
            dayMaxEvents={ true }
            weekends={ true }
            events={ [] }
            contentHeight={ getCalendarHeight() }
            locale={ zhCnLocale }
            firstDay={ 1 }
            eventDisplay="block"
            dayHeaderFormat={ { weekday: 'short' } }
            slotMinTime="06:00:00"
            slotMaxTime="22:00:00"
            allDaySlot={ true }
            nowIndicator={ true }
            businessHours={ {
              daysOfWeek: [1, 2, 3, 4, 5], // 周一到周五
              startTime: '09:00',
              endTime: '18:00',
            } }
            eventTimeFormat={ {
              hour: '2-digit',
              minute: '2-digit',
              hour12: false
            } }
          />
        </div>
      </IonCardContent>
    </IonCard>
  );
};

export default CalendarCard; 