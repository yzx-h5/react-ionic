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
  const [selectedDate, setSelectedDate] = useState<string | null>(new Date().toISOString().split('T')[0]); // 添加选中日期状态
  const [isInitialized, setIsInitialized] = useState(false); // 添加初始化标记
  const calendarRef = useRef<FullCalendar>(null);



  // 智能选择当前视图的日期（用于特殊情况，主要逻辑在 datesSet 中）
  const updateSelectedDateForCurrentView = (viewStart: Date) => {
    const today = new Date();
    const todayStr = getTodayStr();
    
    // 如果当前视图包含今天，就选中今天
    if (isSameMonth(viewStart, today)) {
      setSelectedDate(todayStr);
    } else {
      // 否则选择当月的1号
      const firstDayOfMonth = getFirstDayOfMonth(viewStart.getFullYear(), viewStart.getMonth());
      setSelectedDate(formatDateStr(firstDayOfMonth));
    }
    
    // 延迟刷新日历视图以更新高亮
    setTimeout(() => {
      refreshCalendarView();
    }, 30);
  };



  // 处理上一月
  const handlePrevMonth = () => {
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      calendarApi.prev();
      // datesSet 回调会自动处理日期选择和刷新
    }
  };

  // 处理下一月
  const handleNextMonth = () => {
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      calendarApi.next();
      // datesSet 回调会自动处理日期选择和刷新
    }
  };

  // 处理年份切换
  const handleYearChange = (year: number) => {
    setSelectedYear(year);
    // 保持当前月份，只切换年份
    const currentMonth = currentViewDate.getMonth();
    const newDate = getFirstDayOfMonth(year, currentMonth);
    setCurrentViewDate(newDate);
    
    // 智能选择日期：如果新年份的当前月包含今天，选择今天，否则选择1号
    const today = new Date();
    
    if (isSameMonth(newDate, today)) {
      setSelectedDate(getTodayStr());
    } else {
      setSelectedDate(formatDateStr(newDate));
    }
    
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      calendarApi.gotoDate(newDate); // 跳转到该年份的当前月份
      
      // 延迟刷新确保视图已更新
      setTimeout(() => {
        refreshCalendarView();
      }, 50);
    }
  };

  // 处理日期跳转
  const handleDateJump = () => {
    if (jumpDate && calendarRef.current) {
      const targetDate = new Date(jumpDate);
      if (!isNaN(targetDate.getTime())) {
        const calendarApi = calendarRef.current.getApi();
        calendarApi.gotoDate(targetDate);
        setSelectedYear(targetDate.getFullYear());
        setCurrentViewDate(targetDate);
        setSelectedDate(formatDateStr(targetDate)); // 选中跳转到的日期
        setJumpDate(''); // 清空输入框
        
        // 刷新日历视图以更新高亮
        refreshCalendarView();
      }
    }
  };

  // 跳转到今天
  const goToToday = () => {
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      const today = new Date();
      calendarApi.gotoDate(today);
      setSelectedYear(today.getFullYear());
      setCurrentViewDate(today);
      setSelectedDate(getTodayStr()); // 选中今天
      
      // 刷新日历视图以更新高亮
      refreshCalendarView();
    }
  };

  // 处理日期点击
  const handleDateClick = (dateInfo: any) => {
    const clickedDate = dateInfo.dateStr;
    setSelectedDate(clickedDate);

    // 更新当前视图日期
    const date = new Date(clickedDate);
    setCurrentViewDate(date);
    setSelectedYear(date.getFullYear());
    
    // 刷新日历视图以更新高亮
    refreshCalendarView();
  };

  // 为日期单元格添加样式类名
  const getDayCellClassNames = (dateInfo: any) => {
    const dateStr = dateInfo.dateStr;
    const classNames = [];

    // 如果是选中的日期，添加选中样式类
    if (selectedDate && dateStr === selectedDate) {
      classNames.push('fc-day-selected');
    }

    return classNames;
  };

  // 强制更新日历视图以应用新的类名
  const refreshCalendarView = () => {
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      // 强制重新渲染事件和视图
      setTimeout(() => {
        calendarApi.updateSize();
      }, 10);
    }
  };

  // 生成年份选项 (2020-2030)
  const yearOptions = generateYearOptions();



  // 自定义日期单元格内容
  const renderDayCell = (dayInfo: any) => {
    const date = dayInfo.date;
    const dayNumber = date.getDate();
    const lunar = getLunarInfo(date);

    // 显示农历日期，如果是初一则显示月份，否则显示日期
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

  // 横向滚动日历条相关
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const todayRef = useRef<HTMLDivElement>(null);

  // 获取本月所有日期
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

  // 初始化当前日期状态
  useEffect(() => {
    const today = new Date();
    const todayStr = getTodayStr();
    
    // 立即设置状态，确保正确的初始值
    setCurrentViewDate(today);
    setSelectedYear(today.getFullYear());
    setSelectedDate(todayStr);
    
    // 延迟设置初始化标记，确保日历完全加载
    setTimeout(() => {
      setIsInitialized(true);
    }, 300);
  }, []);

  // 处理视图切换
  useEffect(() => {
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      calendarApi.changeView(calendarView);
      updateSelectedDateForCurrentView(calendarApi.getDate());
    }
  }, [calendarView]);

  // 更新自定义标题
  useEffect(() => {
    const updateCustomTitle = () => {
      const customTitleButton = document.querySelector('.fc-customTitle-button');
      if (customTitleButton) {
        let viewDate: Date;
        
        // 优先从 FullCalendar API 获取当前视图日期
        if (calendarRef.current) {
          const calendarApi = calendarRef.current.getApi();
          const currentDate = calendarApi.getDate();
          viewDate = currentDate;
        } else {
          // 备用方案：使用状态中的 currentViewDate
          viewDate = currentViewDate;
        }
        
        const year = viewDate.getFullYear();
        const month = viewDate.getMonth() + 1; // getMonth()返回0-11，所以要+1

        // 获取当前月份第一天的农历信息
        const firstDayOfMonth = new Date(year, viewDate.getMonth(), 1);
        const lunar = getLunarInfo(firstDayOfMonth);
        const lunarText = `农历${lunar.cnMonth}`;

        // 只显示年月
        const title = `${year}年${month}月`;

        customTitleButton.innerHTML = `
          <span class="calendar-title-main">${title}</span>
          <span class="calendar-title-lunar">(${lunarText})</span>
        `;
      }
    };

    // 立即执行一次，然后延迟执行确保DOM已渲染
    updateCustomTitle();
    const timer = setTimeout(updateCustomTitle, 100);
    return () => clearTimeout(timer);
  }, [currentViewDate, calendarView]);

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
    <IonCard className={`calendar-card ${className || ''}`}>
      <IonCardHeader>
        <div className="calendar-header">
          <div className="calendar-controls">
            {/* 年份选择器 */}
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

            {/* 日期跳转 */}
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

            {/* 视图选择器 */}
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
              daysOfWeek: [1, 2, 3, 4, 5], // 周一到周五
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
              // 可以在这里添加点击事件处理
              console.log('节假日点击:', info.event.title, info.event.start);
            }}
            eventMouseEnter={(info) => {
              // 鼠标悬停效果
              info.el.style.transform = 'scale(1.05)';
              info.el.style.transition = 'transform 0.2s ease';
              info.el.style.zIndex = '10';
            }}
            eventMouseLeave={(info) => {
              // 鼠标离开效果
              info.el.style.transform = 'scale(1)';
              info.el.style.zIndex = '1';
            }}
            datesSet={(dateInfo) => {
              // 使用 view.currentStart 确保获取正确的视图开始日期
              const viewStart = dateInfo.view.currentStart || dateInfo.start;
              setCurrentViewDate(viewStart);
              setSelectedYear(viewStart.getFullYear());
              
              // 只有在初始化完成后才执行智能日期选择
              if (isInitialized) {
                // 智能选择新视图中的日期
                const today = new Date();
                const todayStr = getTodayStr();
                
                // 如果新视图包含今天，选中今天
                if (isSameMonth(viewStart, today)) {
                  setSelectedDate(todayStr);
                } else {
                  // 否则选择新月份的1号
                  const firstDayOfMonth = getFirstDayOfMonth(viewStart.getFullYear(), viewStart.getMonth());
                  setSelectedDate(formatDateStr(firstDayOfMonth));
                }
                
                // 延迟刷新确保视图已更新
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