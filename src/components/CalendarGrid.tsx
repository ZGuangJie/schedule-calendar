/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Sparkles,
  Info,
  Layers,
  CalendarDays,
  Download
} from 'lucide-react';
import { toPng } from 'html-to-image';
import { ScheduleConfig, DayInfo } from '../types';
import { generateMonthGrid, PRESET_COLORS, getMidnight } from '../utils/scheduleHelpers';

interface CalendarGridProps {
  config: ScheduleConfig;
  today: Date;
}

export default function CalendarGrid({ config, today }: CalendarGridProps) {
  const calendarRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth()); // 0-11
  const [selectedDay, setSelectedDay] = useState<DayInfo | null>(null);

  const handleExportImage = () => {
    if (!gridRef.current) return;
    setIsExporting(true);

    toPng(gridRef.current, {
      backgroundColor: '#ffffff',
      style: {
        borderRadius: '12px',
        padding: '16px',
      },
      quality: 1,
      pixelRatio: 2, // High resolution crisp density
    })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = `值班排班表-${currentYear}年${getMonthNameChinese(currentMonth)}.png`;
        link.href = dataUrl;
        link.click();
        setIsExporting(false);
      })
      .catch((err) => {
        console.error('Failed to export calendar image:', err);
        alert('生成图片失败，请重试');
        setIsExporting(false);
      });
  };

  // Weekday abbreviations starting from Monday
  const WEEKDAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

  const monthGridDays = generateMonthGrid(currentYear, currentMonth, config, today);

  // Month navigation helpers
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
    setSelectedDay(null);
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
    setSelectedDay(null);
  };

  const handleGoToToday = () => {
    setCurrentYear(today.getFullYear());
    setCurrentMonth(today.getMonth());
    setSelectedDay(null);
  };

  const getMonthNameChinese = (m: number) => {
    const ChineseMonths = [
      '一月', '二月', '三月', '四月', '五月', '六月',
      '七月', '八月', '九月', '十月', '十一月', '十二月'
    ];
    return ChineseMonths[m];
  };

  const getMonthStats = () => {
    const currentMonthDays = monthGridDays.filter(d => d.isCurrentMonth);
    const totalDays = currentMonthDays.length;
    const dutyDaysCount = currentMonthDays.filter(d => d.dutyPerson !== null).length;
    return { totalDays, dutyDaysCount };
  };

  const { totalDays, dutyDaysCount } = getMonthStats();

  return (
    <div ref={calendarRef} className="flex flex-col gap-5 bg-white rounded-2xl p-6 border border-natural-border shadow-sm">
      {/* Calendar Header with navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-natural-border pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-natural-warm rounded-xl text-natural-brand">
            <CalendarDays className="w-5.5 h-5.5" />
          </div>
          <div>
            <h3 className="text-3xl font-serif text-[#3D3C34] leading-none flex items-baseline gap-2">
              <span>{getMonthNameChinese(currentMonth)}</span>
              <span className="text-sm font-sans tracking-[0.15em] uppercase text-natural-muted font-normal">{currentYear}</span>
            </h3>
            <p className="text-xs text-natural-muted mt-2 select-none font-medium">
              本章共 {totalDays} 天，今日已自动循环规划 {dutyDaysCount} 天值勤。
            </p>
          </div>
        </div>

        {/* Navigation Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportImage}
            disabled={isExporting}
            className="px-4 py-2 text-xs font-semibold text-natural-brand border border-natural-border-medium rounded-full bg-natural-light hover:bg-natural-warm transition-all cursor-pointer focus:outline-none flex items-center gap-1.5 disabled:opacity-50"
            title="导出当前值班表为图片"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExporting ? '生成中...' : '导出图片'}</span>
          </button>

          <button
            onClick={handleGoToToday}
            className="px-4 py-2 text-xs font-semibold text-natural-brand border border-natural-border-medium rounded-full bg-natural-light hover:bg-natural-warm transition-all cursor-pointer focus:outline-none"
          >
            回今天
          </button>
          
          <div className="flex items-center border border-natural-border-medium rounded-full bg-natural-warm/40 p-1">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 text-natural-text hover:text-[#3D3C34] rounded-full hover:bg-white transition-colors cursor-pointer"
              aria-label="上个月"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="h-4 w-px bg-natural-border mx-1" />
            <button
              onClick={handleNextMonth}
              className="p-1.5 text-natural-text hover:text-[#3D3C34] rounded-full hover:bg-white transition-colors cursor-pointer"
              aria-label="下个月"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Weekday Grid Header */}
      <div className="grid grid-cols-7 gap-1 text-center font-bold text-[10px] text-natural-muted uppercase tracking-widest py-1.5 select-none bg-natural-light rounded-t-xl">
        {WEEKDAYS.map((day, idx) => (
          <div 
            key={day} 
            className={`py-1 ${
              idx === 5 || idx === 6 ? 'text-amber-700/80' : ''
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid Days */}
      <div ref={gridRef} className="grid grid-cols-7 gap-1 bg-natural-warm/30 p-1.5 rounded-2xl border border-natural-border">
        {monthGridDays.map((day, idx) => {
          const isSelected = selectedDay?.dateString === day.dateString;
          const isPassedInCurrentMonth = day.isCurrentMonth && day.isPassed;
          
          // Determine overall style classes
          let cellStyle = "relative flex flex-col items-stretch justify-between min-h-[96px] sm:min-h-[104px] p-3 rounded-xl transition-all duration-200 cursor-pointer select-none ";
          
          if (!day.isCurrentMonth) {
            cellStyle += "bg-[#FAF9F6] text-[#A3A091] pointer-events-none opacity-30 ";
          } else if (isPassedInCurrentMonth) {
            // "当月已经过去的时间显示灰色"
            cellStyle += "bg-neutral-100/50 text-natural-muted/60 opacity-50 border border-[#F0EEE6] line-through ";
          } else {
            // Future or today
            cellStyle += "bg-white border border-[#F0EEE6] hover:shadow-sm hover:border-natural-accent hover:-translate-y-0.5 ";
          }

          if (day.isToday) {
            cellStyle += " ring-2 ring-inset ring-natural-accent bg-[#FDFBF7] border-natural-accent z-10 ";
          }

          if (isSelected) {
            cellStyle += " ring-2 ring-natural-brand/40 bg-natural-warm/20 border-natural-brand z-10 ";
          }

          return (
            <div
              key={`${day.dateString}-${idx}`}
              onClick={() => day.isCurrentMonth && setSelectedDay(day)}
              className={cellStyle}
            >
              {/* Date Number Header Row */}
              <div className="flex items-center justify-between">
                <span className={`text-xs font-mono font-bold ${
                  day.isToday 
                  ? 'bg-natural-accent text-white rounded-full w-5 h-5 flex items-center justify-center shadow-sm' 
                  : isPassedInCurrentMonth
                  ? 'text-natural-muted/40 line-through'
                  : 'text-natural-text'
                }`}>
                  {day.date.getDate()}
                </span>
                
                {day.isToday && (
                  <span className="text-[8px] bg-natural-accent text-white px-1.5 py-0.5 rounded scale-90 origin-right font-bold tracking-tight">
                    TODAY
                  </span>
                )}
              </div>

              {/* Duty Assignment Area */}
              <div className="mt-auto pt-2 flex flex-col justify-end">
                {day.dutyPerson ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`rounded py-1 px-1.5 border text-center transition-all ${
                      isPassedInCurrentMonth
                      ? 'bg-gray-50 border-[#F0EEE6] text-[#A3A091] font-serif font-bold text-xs'
                      : (function() {
                          const colorPreset = PRESET_COLORS[parseInt(day.dutyPerson!.color) % PRESET_COLORS.length];
                          return `${colorPreset.bg} ${colorPreset.border} ${colorPreset.text} font-serif font-bold text-xs`;
                        })()
                    }`}
                  >
                    {/* Visual dot & surname placement */}
                    <div className="flex items-center justify-center gap-1">
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        isPassedInCurrentMonth 
                        ? 'bg-gray-300' 
                        : PRESET_COLORS[parseInt(day.dutyPerson.color) % PRESET_COLORS.length].accent
                      }`} />
                      <span className="text-[11px] sm:text-xs truncate tracking-tight font-bold">
                        {day.dutyPerson.name}
                      </span>
                    </div>
                  </motion.div>
                ) : (
                  // Default gray rest placeholders/dots for schedule
                  day.isCurrentMonth && (day.date >= new Date(config.startDate)) && (
                    <div className="text-[10px] text-natural-muted/50 text-center py-1 select-none font-serif">
                      休息
                    </div>
                  )
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Day details box below calendar */}
      <AnimatePresence mode="wait">
        {selectedDay && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mt-2 bg-natural-warm border border-natural-border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-white rounded-lg text-natural-accent border border-natural-border-medium">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-natural-muted font-medium">选中日期快照</p>
                <h4 className="text-sm font-semibold text-natural-text">
                  {selectedDay.date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
                </h4>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="text-right">
                <span className="text-xs text-natural-muted block font-medium">当日安排</span>
                {selectedDay.dutyPerson ? (
                  <span className="text-sm font-semibold text-natural-brand flex items-center gap-1.5 justify-end font-serif font-bold">
                    <span className="w-2 h-2 rounded-full bg-natural-accent inline-block"/>
                    {selectedDay.dutyPerson.name} 值班
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-natural-muted font-serif">常规休息 / 无安排</span>
                )}
              </div>

              {selectedDay.dutyPerson && (
                <div className="w-8 h-8 rounded bg-natural-accent text-white flex items-center justify-center font-bold text-sm shadow-sm ml-2">
                  {selectedDay.dutyPerson.name[0]}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dynamic Indicators Legend */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-natural-muted border-t border-natural-border pt-4 px-1 select-none font-medium">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-white border border-[#F0EEE6]" />
          <span>待安排/循环未来天</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-[#FAF9F6] ring-2 ring-inset ring-natural-accent" />
          <span>公历今天此刻</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-neutral-100 opacity-50 border border-transparent" />
          <span className="text-[#A3A091]">当月已过去时间(灰色)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-[#FAF9F6] opacity-30" />
          <span>非本月外部隔页单元</span>
        </div>
      </div>
    </div>
  );
}
