import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, LoaderCircle, Wrench } from 'lucide-react';
import type { ToolCallData } from '../../types';

interface ToolCallWidgetProps {
  data: ToolCallData;
}

export const ToolCallWidget: React.FC<ToolCallWidgetProps> = ({ data }) => {
  const isRunning = data.status === 'running';
  const isSuccess = data.status === 'success';

  return (
    <motion.div
      layout
      transition={{ type: 'spring', stiffness: 430, damping: 36, mass: 0.55 }}
      className={`w-full max-w-[520px] rounded-xl border bg-white px-4 py-3 shadow-sm transition-colors ${
        isRunning
          ? 'border-amber-200 bg-amber-50/40'
          : isSuccess
            ? 'border-emerald-200 bg-emerald-50/40'
            : 'border-red-200 bg-red-50/40'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${
              isRunning ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-700'
            }`}
          >
            {isRunning ? <LoaderCircle size={14} className="animate-spin" /> : <Wrench size={14} />}
          </span>
          <span className="truncate text-sm font-semibold text-gray-800">{data.toolName}</span>
        </div>

        <div
          className={`shrink-0 text-xs font-semibold ${
            isRunning ? 'text-amber-600' : isSuccess ? 'text-emerald-600' : 'text-red-600'
          }`}
        >
          {isRunning ? '调用中...' : isSuccess ? '已完成' : '失败'}
        </div>
      </div>

      {data.detail ? (
        <div className="mt-2 flex items-start gap-1 text-xs text-gray-500">
          {isSuccess ? <CheckCircle2 size={13} className="mt-0.5 text-emerald-600" /> : null}
          <span className="line-clamp-2">{data.detail}</span>
        </div>
      ) : null}
    </motion.div>
  );
};
