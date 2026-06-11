/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  CalendarDays, 
  HelpCircle, 
  Sparkles,
  Heart,
  Palette
} from 'lucide-react';
import Clock from './components/Clock';
import ScheduleSettings from './components/ScheduleSettings';
import CalendarGrid from './components/CalendarGrid';
import { ScheduleConfig } from './types';

export default function App() {
  const today = new Date();

  // Format current date as YYYY-MM-DD
  const todayStr = today.toISOString().split('T')[0];

  // Default configuration
  const getDefaultConfig = (): ScheduleConfig => ({
    startDate: todayStr,
    intervalDays: 2,
    consecutiveDays: 1,
    personnelList: [
      { id: '1', name: '杨', color: '0' },
      { id: '2', name: '朱', color: '1' },
    ],
  });

  // localStorage key
  const STORAGE_KEY = 'schedule-config';

  // Load saved config from localStorage
  const loadConfig = (): ScheduleConfig => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to load config from localStorage:', e);
    }
    return getDefaultConfig();
  };

  // Save config to localStorage
  const saveConfig = (config: ScheduleConfig) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch (e) {
      console.warn('Failed to save config to localStorage:', e);
    }
  };

  // Initialize the configuration state
  const [scheduleConfig, setScheduleConfig] = useState<ScheduleConfig>(loadConfig);

  // Save config whenever it changes
  const handleConfigChange = (newConfig: ScheduleConfig) => {
    setScheduleConfig(newConfig);
    saveConfig(newConfig);
  };

  // Help modal or tooltips can be described as subtle overlay
  const [showExplanation, setShowExplanation] = useState(false);

  return (
    <div className="min-h-screen bg-natural-bg text-natural-text font-sans selection:bg-natural-brand/10 selection:text-natural-brand transition-colors duration-300 pb-16">
      {/* Decorative Top Accent Aura */}
      <div className="absolute top-0 left-0 w-full h-[320px] bg-gradient-to-b from-natural-warm/80 via-natural-light/20 to-transparent pointer-events-none" />

      {/* Main Container */}
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-7">
        
        {/* Navigation / Header Brand Bar */}
        <header className="flex items-center justify-between py-3 border-b border-natural-border">
          <div className="flex items-center gap-3 select-none">
            <span className="w-10 h-10 rounded-full bg-natural-accent flex items-center justify-center text-white shadow-sm">
              <CalendarDays className="w-5.5 h-5.5" strokeWidth={2} />
            </span>
            <div>
              <h1 className="text-xl font-serif italic text-natural-brand font-semibold tracking-wide">
                Duty Scheduler <span className="text-xs not-italic font-sans text-natural-muted ml-2 font-normal">排班管理系统</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowExplanation(prev => !prev)}
              className="text-natural-accent hover:text-natural-brand text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span>使用规则指南</span>
            </button>
            <div className="h-4 w-px bg-natural-border" />
            <div className="text-xs text-natural-muted select-none flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-natural-accent" />
              <span>Natural Tones Theme</span>
            </div>
          </div>
        </header>

        {/* Explain Card */}
        {showExplanation && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-natural-warm text-natural-text rounded-2xl p-5 border border-natural-border-medium shadow-sm relative overflow-hidden"
          >
            {/* Background pattern */}
            <div className="absolute right-0 bottom-0 w-32 h-32 bg-natural-accent/5 rounded-full blur-2xl -mr-8 -mb-8" />
            
            <h4 className="text-sm font-semibold text-natural-brand flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-natural-accent" />
              简约排班日历使用说明
            </h4>
            <ul className="text-xs space-y-2 leading-relaxed text-natural-text/90 list-disc list-inside">
              <li>每次打开本系统，日历均会初始化加载到<strong>今日时间此刻</strong>，展现极致舒适安宁的设计美感。</li>
              <li>在左侧设置面板中，可自由调整<strong>值班起始日期</strong>，设置<strong>排班间隔天数</strong>以及<strong>同一个人连续值岗几天</strong>。</li>
              <li>快捷修改或添加当值人（推荐输入简洁的姓，如“张”、“王”、“李”、“赵”），系统将为您自动循环预测出班表。</li>
              <li><strong>当月已经过去的时间</strong>将带有雅致的复古磨砂置灰设计，随时分流已知过去与未然未来的执勤时空。</li>
            </ul>
          </motion.div>
        )}

        {/* Real-time Clock Moment */}
        <Clock />

        {/* Workspace Layout Grid */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Settings Section (4 columns wide on large screen) */}
          <div className="lg:col-span-4 space-y-6">
            <ScheduleSettings
              config={scheduleConfig}
              onChange={handleConfigChange}
            />
          </div>

          {/* Calendar Section (8 columns wide) */}
          <div className="lg:col-span-8">
            <CalendarGrid 
              config={scheduleConfig} 
              today={today}
            />
          </div>

        </main>

        {/* Footer info brand */}
        <footer className="pt-8 border-t border-natural-border flex flex-col sm:flex-row items-center justify-between text-xs text-natural-muted select-none gap-4">
          <p>© 2026 Schedule Calendar. 致力于极简主义的高效交互排班系统。</p>
          <p className="flex items-center gap-1">
            精心打磨，突出美感 <Heart className="w-3.5 h-3.5 text-natural-accent fill-natural-accent/20" /> Natural Warm Utility
          </p>
        </footer>

      </div>
    </div>
  );
}
