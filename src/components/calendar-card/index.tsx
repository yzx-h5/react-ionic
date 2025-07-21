import React, { useState, useEffect, useRef } from 'react';
import { IonCard, IonCardHeader, IonCardContent, IonButton, IonIcon } from '@ionic/react';
import { calendar, chevronBack, chevronForward } from 'ionicons/icons';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import zhCnLocale from '@fullcalendar/core/locales/zh-cn';
import lunarjs from '@tenado/lunarjs';
import { allHolidays } from './holidays';
import { CalendarCardProps } from '../../types/CalendarCard';
import './index.scss';

const CalendarCard: React.FC<CalendarCardProps> = ({ className }) => {
  const [calendarView, setCalendarView] = useState('dayGridMonth');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [jumpDate, setJumpDate] = useState('');
  const [currentViewDate, setCurrentViewDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(new Date().toISOString().split('T')[0]); // 添加选中日期状态
  const calendarRef = useRef<FullCalendar>(null);

  // 格式化日期为 YYYY-MM-DD 格式
  const formatDateStr = (date: Date): string => {
    return date.toISOString().split('T')[0];
  };

  // 根据视图类型动态调整高度
  const getCalendarHeight = () => {
    switch (calendarView) {
      case 'timeGridWeek':
        return '400px';
      case 'timeGridDay':
        return '450px';
      case 'listMonth':
        return '350px';
      default:
        return '400px'; // 增加月视图高度，为节日显示留出更多空间
    }
  };

  // 处理上一月
  const handlePrevMonth = () => {
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      calendarApi.prev();
    }
  };

  // 处理下一月
  const handleNextMonth = () => {
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      calendarApi.next();
    }
  };

  // 处理年份切换
  const handleYearChange = (year: number) => {
    setSelectedYear(year);
    const newDate = new Date(year, 0, 1);
    setCurrentViewDate(newDate);
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      calendarApi.gotoDate(newDate); // 跳转到该年份的1月1日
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
        setSelectedDate(formatDateStr(targetDate)); // 选中跳转到的日期，使用统一格式
        setJumpDate(''); // 清空输入框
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
      setSelectedDate(formatDateStr(today)); // 选中今天，使用统一格式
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

  // 生成年份选项 (2020-2030)
  const yearOptions = [];
  for (let year = 2020; year <= 2030; year++) {
    yearOptions.push(year);
  }

  // 获取农历信息
  const getLunarInfo = (date: Date) => {
    try {
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const day = date.getDate();

      const lunarData = lunarjs.solar2lunar(year, month, day);
      return {
        cnDay: lunarData.cnDay,
        cnMonth: lunarData.cnMonth,
        lFestival: lunarData.lFestival,
        zodiac: lunarData.zodiac,
        astro: lunarData.astro
      };
    } catch (error) {
      console.error('农历转换失败:', error);
      return {
        cnDay: '',
        cnMonth: '',
        lFestival: '',
        zodiac: '',
        astro: ''
      };
    }
  };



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

  // 初始化当前日期状态
  useEffect(() => {
    const today = new Date();
    setCurrentViewDate(today);
    setSelectedYear(today.getFullYear());
    setSelectedDate(formatDateStr(today)); // 确保今天被选中
  }, []);

  // 处理视图切换
  useEffect(() => {
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      calendarApi.changeView(calendarView);
    }
  }, [calendarView]);

  // 更新自定义标题
  useEffect(() => {
    const updateCustomTitle = () => {
      const customTitleButton = document.querySelector('.fc-customTitle-button');
      if (customTitleButton) {
        // 获取今天的日期信息
        const today = new Date();
        const year = today.getFullYear();
        const month = today.getMonth() + 1;
        const day = today.getDate();

        // 获取今天的农历信息
        const todayLunar = getLunarInfo(today);
        const lunarText = `${todayLunar.cnMonth}${todayLunar.cnDay}`;

        // 标题始终显示今天的完整日期
        const title = `${year}年${month}月${day}日`;

        customTitleButton.innerHTML = `
          <span class="calendar-title-main">${title}</span>
          <span class="calendar-title-lunar">(${lunarText})</span>
        `;
      }
    };

    // 延迟执行，确保DOM已渲染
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
              {/* <input
                type="date"
                className="date-input"
                value={jumpDate}
                onChange={(e) => setJumpDate(e.target.value)}
                placeholder="选择日期"
              />
              <IonButton
                size="small"
                fill="clear"
                onClick={handleDateJump}
                className="jump-button"
              >
                跳转
              </IonButton> */}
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
            contentHeight={getCalendarHeight()}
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
              setCurrentViewDate(dateInfo.start);
            }}
          />
        </div>
      </IonCardContent>
    </IonCard>
  );
};

export default CalendarCard; 