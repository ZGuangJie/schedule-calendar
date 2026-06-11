/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Clock as ClockIcon, Calendar as CalendarIcon, UserCheck } from 'lucide-react';

export default function Clock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatWeek = (date: Date) => {
    return date.toLocaleDateString('zh-CN', { weekday: 'long' });
  };

  return (
    <div className="relative overflow-hidden rounded-2xl bg-natural-brand text-natural-light p-6 shadow-md border border-natural-brand/50 transition-all duration-300 hover:shadow-lg">
      {/* Decorative organic aesthetic blobs */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-natural-accent/20 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-natural-warm/15 rounded-full blur-3xl -ml-16 -mb-16 pointer-events-none" />

      <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/10 backdrop-blur-md rounded-xl text-natural-light">
            <ClockIcon className="w-6 h-6 animate-pulse text-[#E8E4D9]" />
          </div>
          <div>
            <p className="text-xs text-[#FAF9F6]/70 font-medium tracking-wider uppercase">当前时刻 — 实事求是</p>
            <h2 className="text-3xl font-bold tracking-tight font-display mt-0.5">{formatTime(time)}</h2>
          </div>
        </div>

        <div className="h-px md:h-8 w-full md:w-px bg-white/10" />

        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/10 backdrop-blur-md rounded-xl text-natural-light">
            <CalendarIcon className="w-6 h-6 text-[#E8E4D9]" />
          </div>
          <div>
            <p className="text-xs text-[#FAF9F6]/70 font-medium tracking-wider">公历日期</p>
            <p className="text-base font-semibold text-[#FAF9F6] mt-0.5">{formatDate(time)}</p>
          </div>
        </div>

        <div className="h-px md:h-8 w-full md:w-px bg-white/10" />

        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/10 backdrop-blur-md rounded-xl text-natural-light">
            <UserCheck className="w-6 h-6 text-[#E8E4D9]" />
          </div>
          <div>
            <p className="text-xs text-[#FAF9F6]/70 font-medium tracking-wider">星期 / 周期</p>
            <p className="text-base font-semibold text-[#FAF9F6] mt-0.5">{formatWeek(time)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
