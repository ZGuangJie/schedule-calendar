/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  CalendarRange, 
  Settings2, 
  Plus, 
  Trash2, 
  RefreshCcw,
  CalendarCheck,
  CheckCircle,
  Clock
} from 'lucide-react';
import { ScheduleConfig, PresetPerson } from '../types';
import { PRESET_COLORS } from '../utils/scheduleHelpers';

interface ScheduleSettingsProps {
  config: ScheduleConfig;
  onChange: (newConfig: ScheduleConfig) => void;
}

export default function ScheduleSettings({ config, onChange }: ScheduleSettingsProps) {
  const [newName, setNewName] = useState('');

  // Update specific config fields
  const updateField = (field: keyof ScheduleConfig, value: any) => {
    onChange({
      ...config,
      [field]: value,
    });
  };

  // Add a person (only a surname / short name)
  const handleAddPerson = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    if (trimmed.length > 8) {
      alert('为了日历美观展示，名字请不要超过8个字哦');
      return;
    }

    const availableColorIdx = config.personnelList.length % PRESET_COLORS.length;
    const newPerson: PresetPerson = {
      id: Math.random().toString(36).substr(2, 9),
      name: trimmed,
      color: String(availableColorIdx), // Store preset color index
    };

    const newPersonnelList = [...config.personnelList, newPerson];
    onChange({
      ...config,
      personnelList: newPersonnelList,
    });
    setNewName('');
  };

  // Remove a person
  const handleRemovePerson = (id: string) => {
    if (config.personnelList.length <= 1) {
      alert('至少需要保留 1 位值班人员哦');
      return;
    }
    const filtered = config.personnelList.filter(p => p.id !== id);
    
    // Re-index color codes so they stay varied
    const updated = filtered.map((p, idx) => ({
      ...p,
      color: String(idx % PRESET_COLORS.length),
    }));

    onChange({
      ...config,
      personnelList: updated,
    });
  };

  // Update a single person's name
  const handleUpdatePersonName = (id: string, name: string) => {
    const updated = config.personnelList.map(p => {
      if (p.id === id) {
        return { ...p, name: name.trim().slice(0, 8) };
      }
      return p;
    });
    onChange({
      ...config,
      personnelList: updated,
    });
  };

  // Reset to default presets
  const handleResetPresets = () => {
    const defaults: PresetPerson[] = [
      { id: '1', name: '张', color: '0' },
      { id: '2', name: '王', color: '1' },
      { id: '3', name: '李', color: '2' },
      { id: '4', name: '赵', color: '3' },
    ];
    onChange({
      startDate: new Date().toISOString().split('T')[0],
      intervalDays: 1,
      consecutiveDays: 1,
      personnelList: defaults,
    });
  };

  return (
    <div className="flex flex-col gap-6 bg-[#F3F0E9] rounded-2xl p-6 border border-natural-border shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-natural-border pb-4">
        <div className="flex items-center gap-2.5">
          <Settings2 className="w-5 h-5 text-natural-brand" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-natural-brand font-display">规则与参数设置</h3>
        </div>
        <button
          onClick={handleResetPresets}
          className="text-xs text-natural-muted hover:text-natural-brand font-medium flex items-center gap-1 transition-colors px-2 py-1 rounded hover:bg-natural-bg"
          title="回滚到默认设置"
        >
          <RefreshCcw className="w-3 h-3" />
          重置默认
        </button>
      </div>

      {/* Date Config */}
      <div className="space-y-4">
        <div>
          <label className="block text-[11px] font-bold text-natural-muted uppercase tracking-widest mb-2 flex items-center gap-1.5">
            <CalendarCheck className="w-3.5 h-3.5 text-natural-accent" />
            值班起始日期
          </label>
          <input
            type="date"
            value={config.startDate}
            onChange={(e) => updateField('startDate', e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-natural-border-medium bg-white text-[#4A4941] font-medium text-sm focus:outline-none focus:ring-1 focus:ring-natural-accent transition-all"
          />
          <p className="text-xs text-natural-muted mt-1.5">由此日期起，将排班计划依次循环安排。</p>
        </div>

        {/* Interval & Consecutive Config */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-bold text-natural-muted uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <CalendarRange className="w-3.5 h-3.5 text-natural-accent" />
              排班间隔 (天)
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
                max="30"
                value={config.intervalDays}
                onChange={(e) => updateField('intervalDays', Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full pl-3.5 pr-8 py-2 rounded-xl border border-natural-border-medium bg-white text-[#4A4941] font-medium text-sm focus:outline-none focus:ring-1 focus:ring-natural-accent transition-all"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-natural-muted font-medium">
                天
              </span>
            </div>
            <p className="text-[11px] text-natural-muted mt-1">每隔几日排一个值班。1为每日均值假。</p>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-natural-muted uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-natural-accent" />
              单人连值 (天)
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
                max="14"
                value={config.consecutiveDays}
                onChange={(e) => updateField('consecutiveDays', Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full pl-3.5 pr-8 py-2 rounded-xl border border-natural-border-medium bg-white text-[#4A4941] font-medium text-sm focus:outline-none focus:ring-1 focus:ring-natural-accent transition-all"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-natural-muted font-medium">
                天
              </span>
            </div>
            <p className="text-[11px] text-natural-muted mt-1">同一个人连续值班的自然天数。</p>
          </div>
        </div>
      </div>

      {/* Personnel List */}
      <div className="space-y-3 pt-2">
        <label className="block text-[11px] font-bold text-natural-muted uppercase tracking-widest flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-natural-accent" />
            轮值人员列表 ({config.personnelList.length} 人)
          </span>
          <span className="text-[11px] font-normal text-natural-muted lowercase">修改或删除</span>
        </label>

        {/* Existing Personnel */}
        <div className="max-h-[220px] overflow-y-auto space-y-2 pr-1 custom-scrollbar">
          {config.personnelList.map((person, index) => {
            const colorPreset = PRESET_COLORS[parseInt(person.color) % PRESET_COLORS.length];
            return (
              <motion.div
                key={person.id}
                layoutId={`person-${person.id}`}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 group p-2 rounded-xl border border-natural-border-medium bg-white transition-all shadow-sm"
              >
                {/* Visual Avatar badge (displays surname/first letter) */}
                <div className="w-7 h-7 rounded bg-natural-border flex items-center justify-center text-natural-brand font-bold text-xs uppercase shadow-none pointer-events-none">
                  {person.name ? person.name[0] : '#'}
                </div>

                {/* Input block directly editing in list */}
                <input
                  type="text"
                  value={person.name}
                  placeholder="姓名"
                  onChange={(e) => handleUpdatePersonName(person.id, e.target.value)}
                  className="flex-1 bg-transparent border-none py-0.5 px-1 text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-natural-accent rounded text-[#4A4941]"
                />

                <span className="text-[11px] font-mono text-natural-muted select-none px-1">
                  #{index + 1}
                </span>

                <button
                  type="button"
                  onClick={() => handleRemovePerson(person.id)}
                  className="text-natural-muted hover:text-red-600 p-1 rounded hover:bg-natural-bg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                  title="移除值班人"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Add Person input form */}
        <form onSubmit={handleAddPerson} className="flex gap-2 mt-2">
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="输入姓名或姓 (如 张)"
            className="flex-1 px-3.5 py-2 rounded-xl text-sm border border-natural-border-medium bg-white text-natural-text focus:outline-none focus:ring-1 focus:ring-natural-accent transition-all font-medium"
          />
          <button
            type="submit"
            className="bg-natural-brand hover:opacity-90 text-white font-medium px-4 py-2 rounded-xl text-sm flex items-center justify-center transition-all hover:scale-[1.02] active:scale-[0.98] shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
          </button>
        </form>
      </div>

      {/* Rules Info */}
      <div className="bg-white/80 rounded-xl p-4 border border-natural-border text-xs text-natural-muted space-y-1.5 select-none">
        <div className="flex items-center gap-1.5 font-bold text-natural-brand mb-0.5">
          <CheckCircle className="w-3.5 h-3.5 text-natural-accent" />
          <span>当前排班逻辑摘要</span>
        </div>
        <p>1. 自 <span className="font-semibold text-natural-text">{config.startDate}</span> 天起执行排班。</p>
        <p>2. 排班名单一共有 <span className="font-semibold text-natural-text">{config.personnelList.length}</span> 位伙伴依次循环。</p>
        <p>3. 每次值勤相隔 <span className="font-semibold text-natural-text">{config.intervalDays}</span> 天。</p>
        <p>4. 每个人连续排班值勤 <span className="font-semibold text-slate-800">{config.consecutiveDays}</span> 天。</p>
      </div>
    </div>
  );
}
