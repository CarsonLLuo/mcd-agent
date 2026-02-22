import React from 'react';
import { CalendarDays, Sparkles } from 'lucide-react';
import type { CalendarDay } from '../../types';

interface CalendarWidgetProps {
  days: CalendarDay[];
}

export const CalendarWidget: React.FC<CalendarWidgetProps> = ({ days }) => {
  return (
    <div className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
      <div className="bg-[#1f2937] p-4 text-white flex items-center justify-between">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <CalendarDays size={18} />
          麦麦日历
        </h3>
        <span className="text-xs bg-white/15 px-2 py-1 rounded-full">近三天</span>
      </div>

      <div className="max-h-[380px] overflow-y-auto p-3 space-y-3">
        {days.map((day) => (
          <section key={`${day.date}-${day.dateText}`} className="rounded-xl border border-gray-100 p-3 bg-gray-50/60">
            <div className="flex items-center justify-between mb-2">
              <div className="font-semibold text-gray-900 text-sm">
                {day.dateText || day.date || '未标注日期'} {day.today ? '· 今天' : ''}
              </div>
              <div className="text-xs text-gray-500">{day.eventCount} 个活动</div>
            </div>

            <div className="space-y-2">
              {day.events.length > 0 ? (
                day.events.map((event, index) => (
                  <div key={`${day.date}-${index}`} className="rounded-lg bg-white border border-gray-100 p-2.5">
                    {event.imageUrl ? (
                      <img
                        src={event.imageUrl}
                        alt={event.title}
                        className="w-full h-28 object-cover rounded-md border border-gray-100 mb-2"
                        loading="lazy"
                      />
                    ) : null}
                    <div className="text-sm font-medium text-gray-800 leading-snug">{event.title}</div>
                    {event.subTitle ? <div className="text-xs text-gray-500 mt-1">{event.subTitle}</div> : null}
                    <div className="mt-1.5 text-[11px] text-gray-400 flex items-center gap-1">
                      <Sparkles size={11} />
                      类型 {event.eventType}
                      {event.price ? ` · ¥${event.price}` : ''}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-xs text-gray-500">当日暂无可展示活动。</div>
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
