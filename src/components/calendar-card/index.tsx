import React, { useState, useEffect, useRef } from 'react';
import { IonCard, IonCardHeader, IonCardContent, IonButton, IonIcon } from '@ionic/react';
import { chevronBack, chevronForward } from 'ionicons/icons';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import zhCnLocale from '@fullcalendar/core/locales/zh-cn';
import { allHolidays } from './holidays';
import { CalendarCardProps } from '../../types/CalendarCard';
import { 
  formatDateStr, 
  getLunarInfo, 
  getCalendarHeight, 
  generateYearOptions,
  isSameMonth,
  getFirstDayOfMonth,
  getTodayStr
} from '../../utils/calendarUtils';
import './index.scss';

const CalendarCard: React.FC<CalendarCardProps> = ({ className }) => {
  const [calendarView, setCalendarView] = useState('dayGridMonth');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [jumpDate, setJumpDate] = useState('');
  const [currentViewDate, setCurrentViewDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(new Date().toISOString().split('T')[0]); 
  const [isInitialized, setIsInitialized] = useState(false); 
  const calendarRef = useRef<FullCalendar>(null);



  
  const updateSelectedDateForCurrentView = (viewStart: Date) => {
    const today = new Date();
    const todayStr = getTodayStr();
    
    
    if (isSameMonth(viewStart, today)) {
      setSelectedDate(todayStr);
    } else {
      
      const firstDayOfMonth = getFirstDayOfMonth(viewStart.getFullYear(), viewStart.getMonth());
      setSelectedDate(formatDateStr(firstDayOfMonth));
    }
    
    
    setTimeout(() => {
      refreshCalendarView();
    }, 30);
  };



  
  const handlePrevMonth = () => {
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      calendarApi.prev();
      
    }
  };

  
  const handleNextMonth = () => {
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      calendarApi.next();
      
    }
  };

  
  const handleYearChange = (year: number) => {
    setSelectedYear(year);
    
    const currentMonth = currentViewDate.getMonth();
    const newDate = getFirstDayOfMonth(year, currentMonth);
    setCurrentViewDate(newDate);
    
    
    const today = new Date();
    
    if (isSameMonth(newDate, today)) {
      setSelectedDate(getTodayStr());
    } else {
      setSelectedDate(formatDateStr(newDate));
    }
    
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      calendarApi.gotoDate(newDate); 
      
      
      setTimeout(() => {
        refreshCalendarView();
      }, 50);
    }
  };

  
  const handleDateJump = () => {
    if (jumpDate && calendarRef.current) {
      const targetDate = new Date(jumpDate);
      if (!isNaN(targetDate.getTime())) {
        const calendarApi = calendarRef.current.getApi();
        calendarApi.gotoDate(targetDate);
        setSelectedYear(targetDate.getFullYear());
        setCurrentViewDate(targetDate);
        setSelectedDate(formatDateStr(targetDate)); 
        setJumpDate(''); 
        
        
        refreshCalendarView();
      }
    }
  };

  
  const goToToday = () => {
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      const today = new Date();
      calendarApi.gotoDate(today);
      setSelectedYear(today.getFullYear());
      setCurrentViewDate(today);
      setSelectedDate(getTodayStr()); 
      
      
      refreshCalendarView();
    }
  };

  
  const handleDateClick = (dateInfo: any) => {
    const clickedDate = dateInfo.dateStr;
    setSelectedDate(clickedDate);

    
    const date = new Date(clickedDate);
    setCurrentViewDate(date);
    setSelectedYear(date.getFullYear());
    
    
    refreshCalendarView();
  };

  
  const getDayCellClassNames = (dateInfo: any) => {
    const dateStr = dateInfo.dateStr;
    const classNames = [];

    
    if (selectedDate && dateStr === selectedDate) {
      classNames.push('fc-day-selected');
    }

    return classNames;
  };

  
  const refreshCalendarView = () => {
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      
      setTimeout(() => {
        calendarApi.updateSize();
      }, 10);
    }
  };

  
  const yearOptions = generateYearOptions();



  
  const renderDayCell = (dayInfo: any) => {
    const date = dayInfo.date;
    const dayNumber = date.getDate();
    const lunar = getLunarInfo(date);

    
    const lunarText = lunar.cnDay === '初一' ? lunar.cnMonth : lunar.cnDay;

    return (
      <div className="custom-day-cell">
        <div className="solar-date">{dayNumber}</div>
        <div className="lunar-date">{lunarText}</div>
        {lunar.lFestival && (
          <div className="lunar-festival">{lunar.lFestival}</div>
        )}
      </div>
    );
  };

  
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const todayRef = useRef<HTMLDivElement>(null);

  
  const getMonthDays = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const days: string[] = [];
    const totalDays = new Date(year, month + 1, 0).getDate();
    for (let d = 1; d <= totalDays; d++) {
      const date = new Date(year, month, d);
      days.push(formatDateStr(date));
    }
    return days;
  };
  const monthDays = getMonthDays();

  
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

  
  useEffect(() => {
    const today = new Date();
    const todayStr = getTodayStr();
    
    
    setCurrentViewDate(today);
    setSelectedYear(today.getFullYear());
    setSelectedDate(todayStr);
    
    
    setTimeout(() => {
      setIsInitialized(true);
    }, 300);
  }, []);

  
  useEffect(() => {
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      calendarApi.changeView(calendarView);
      updateSelectedDateForCurrentView(calendarApi.getDate());
    }
  }, [calendarView]);

  
  useEffect(() => {
    const updateCustomTitle = () => {
      const customTitleButton = document.querySelector('.fc-customTitle-button');
      if (customTitleButton) {
        let viewDate: Date;
        
        
        if (calendarRef.current) {
          const calendarApi = calendarRef.current.getApi();
          const currentDate = calendarApi.getDate();
          viewDate = currentDate;
        } else {
          
          viewDate = currentViewDate;
        }
        
        const year = viewDate.getFullYear();
        const month = viewDate.getMonth() + 1; 

        
        const firstDayOfMonth = new Date(year, viewDate.getMonth(), 1);
        const lunar = getLunarInfo(firstDayOfMonth);
        const lunarText = `农历${lunar.cnMonth}`;

        
        const title = `${year}年${month}月`;

        customTitleButton.innerHTML = `
          <span class="calendar-title-main">${title}</span>
          <span class="calendar-title-lunar">(${lunarText})</span>
        `;
      }
    };

    
    updateCustomTitle();
    const timer = setTimeout(updateCustomTitle, 100);
    return () => clearTimeout(timer);
  }, [currentViewDate, calendarView]);

  
  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  
  const viewOptions = [
    { value: 'dayGridMonth', label: '月视图' },
    { value: 'timeGridWeek', label: '周视图' },
    { value: 'timeGridDay', label: '日视图' },
    { value: 'listMonth', label: '列表视图' }
  ];

  return (
    <IonCard className={`calendar-card ${className || ''}`}>
      <IonCardHeader>
        <div className="calendar-header">
          <div className="calendar-controls">
            {}
            <select
              className="year-selector"
              value={selectedYear}
              onChange={(e) => handleYearChange(Number(e.target.value))}
            >
              {yearOptions.map(year => (
                <option key={year} value={year}>
                  {year}年
                </option>
              ))}
            </select>

            {}
            <div className="date-jump">
              <IonButton
                size="small"
                fill="clear"
                onClick={goToToday}
                className="today-button"
              >
                今天
              </IonButton>
            </div>

            {}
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
            <div className="month-navigation">
              <IonButton
                size="small"
                fill="clear"
                onClick={handlePrevMonth}
                className="prev-month-button"
              >
                <IonIcon icon={chevronBack} />
              </IonButton>
              <IonButton
                size="small"
                fill="clear"
                onClick={handleNextMonth}
                className="next-month-button"
              >
                <IonIcon icon={chevronForward} />
              </IonButton>
            </div>
          </div>
        </div>
      </IonCardHeader>

      <IonCardContent>
        <div className="calendar-container">
          <FullCalendar
            ref={calendarRef}
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
            headerToolbar={{
              left: '',
              center: 'customTitle',
              right: ''
            }}
            customButtons={{
              customTitle: {
                text: '',
                click: () => { }
              }
            }}
            initialView={calendarView}
            initialDate={new Date()}
            editable={false}
            selectable={false}
            selectMirror={false}
            dayMaxEvents={false}
            weekends={true}
            events={allHolidays}
            contentHeight={getCalendarHeight(calendarView)}
            locale={zhCnLocale}
            firstDay={1}
            eventDisplay="auto"
            moreLinkClick="popover"
            dayMaxEventRows={10}
            dayHeaderFormat={{ weekday: 'short' }}
            slotMinTime="06:00:00"
            slotMaxTime="22:00:00"
            allDaySlot={true}
            nowIndicator={true}
            businessHours={{
              daysOfWeek: [1, 2, 3, 4, 5], 
              startTime: '09:00',
              endTime: '18:00',
            }}
            eventTimeFormat={{
              hour: '2-digit',
              minute: '2-digit',
              hour12: false
            }}
            dayCellContent={renderDayCell}
            dayCellClassNames={getDayCellClassNames}
            dateClick={handleDateClick}
            eventClick={(info) => {
              info.jsEvent.preventDefault();
            }}
            eventMouseEnter={(info) => {
              
              info.el.style.transform = 'scale(1.05)';
              info.el.style.transition = 'transform 0.2s ease';
              info.el.style.zIndex = '10';
            }}
            eventMouseLeave={(info) => {
              
              info.el.style.transform = 'scale(1)';
              info.el.style.zIndex = '1';
            }}
            datesSet={(dateInfo) => {
              
              const viewStart = dateInfo.view.currentStart || dateInfo.start;
              setCurrentViewDate(viewStart);
              setSelectedYear(viewStart.getFullYear());
              
              
              if (isInitialized) {
                
                const today = new Date();
                const todayStr = getTodayStr();
                
                
                if (isSameMonth(viewStart, today)) {
                  setSelectedDate(todayStr);
                } else {
                  
                  const firstDayOfMonth = getFirstDayOfMonth(viewStart.getFullYear(), viewStart.getMonth());
                  setSelectedDate(formatDateStr(firstDayOfMonth));
                }
                
                
                setTimeout(() => {
                  refreshCalendarView();
                }, 50);
              }
            }}
          />
        </div>
      </IonCardContent>
    </IonCard>
  );
};

export default CalendarCard; 