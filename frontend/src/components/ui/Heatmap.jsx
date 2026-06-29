import React, { useMemo } from 'react';

export const Heatmap = ({ calendarData }) => {
  const gridData = useMemo(() => {
    // Generate dates for the past 150 days (approx. 21 weeks)
    const dates = [];
    const today = new Date();
    
    // Setup date to 150 days ago, aligned to the starting Sunday
    const startDate = new Date();
    startDate.setDate(today.getDate() - 150);
    const startDay = startDate.getDay();
    startDate.setDate(startDate.getDate() - startDay); // Shift to nearest Sunday

    const currentDate = new Date(startDate);
    const calendarMap = new Map();

    // Map existing calendar records to YYYY-MM-DD
    if (calendarData && Array.isArray(calendarData)) {
      calendarData.forEach((record) => {
        calendarMap.set(record.date, record);
      });
    }

    while (currentDate <= today) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const record = calendarMap.get(dateStr);
      
      dates.push({
        date: new Date(currentDate),
        dateString: dateStr,
        status: record ? record.status : 'None',
        subjectName: record ? record.subjectName : null,
      });

      currentDate.setDate(currentDate.getDate() + 1);
    }

    return dates;
  }, [calendarData]);

  // Group by week (7 days each)
  const weeks = useMemo(() => {
    const weekList = [];
    let currentWeek = [];

    gridData.forEach((day, index) => {
      currentWeek.push(day);
      if (currentWeek.length === 7 || index === gridData.length - 1) {
        weekList.push(currentWeek);
        currentWeek = [];
      }
    });

    return weekList;
  }, [gridData]);

  // Colors mapping based on status
  const getColorClass = (status) => {
    switch (status) {
      case 'Present':
        return 'bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-650';
      case 'Absent':
        return 'bg-rose-500 hover:bg-rose-600 dark:bg-rose-650';
      case 'Late':
        return 'bg-amber-400 hover:bg-amber-500 dark:bg-amber-500';
      case 'Excused':
        return 'bg-blue-400 hover:bg-blue-500 dark:bg-blue-500';
      default:
        return 'bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700';
    }
  };

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Identify distinct months for horizontal headings
  const monthHeadings = useMemo(() => {
    const headings = [];
    let lastMonth = -1;

    weeks.forEach((week, weekIndex) => {
      const firstDayOfWeek = week[0];
      if (firstDayOfWeek) {
        const month = firstDayOfWeek.date.getMonth();
        if (month !== lastMonth) {
          headings.push({ name: monthNames[month], index: weekIndex });
          lastMonth = month;
        }
      }
    });

    return headings;
  }, [weeks]);

  return (
    <div className="w-full overflow-x-auto no-scrollbar p-2">
      <div className="min-w-[640px] flex flex-col">
        {/* Months labels */}
        <div className="flex text-[10px] text-slate-450 dark:text-slate-500 mb-1 pl-8 relative h-4">
          {monthHeadings.map((heading, i) => (
            <div
              key={i}
              className="absolute"
              style={{ left: `${heading.index * 13 + 32}px` }}
            >
              {heading.name}
            </div>
          ))}
        </div>

        {/* Heatmap Grid */}
        <div className="flex gap-1">
          {/* Days vertical labels */}
          <div className="flex flex-col gap-[3px] text-[10px] text-slate-450 dark:text-slate-500 w-6 pr-1 justify-between select-none">
            {dayNames.map((day, i) => (
              <span key={i} className="h-[10px] leading-[10px]">
                {i % 2 === 1 ? day : ''}
              </span>
            ))}
          </div>

          {/* Weeks layout */}
          <div className="flex gap-[3px]">
            {weeks.map((week, weekIdx) => (
              <div key={weekIdx} className="flex flex-col gap-[3px]">
                {week.map((day, dayIdx) => {
                  const label = `${day.dateString}: ${day.status}${
                    day.subjectName ? ` (${day.subjectName})` : ''
                  }`;
                  return (
                    <div
                      key={dayIdx}
                      className={`h-[10px] w-[10px] rounded-[2px] transition-colors cursor-pointer relative group ${getColorClass(
                        day.status
                      )}`}
                      title={label}
                    >
                      {/* Premium hovering tooltip */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-20 bg-slate-900 text-white text-[10px] font-semibold rounded px-2 py-1 whitespace-nowrap shadow-md pointer-events-none">
                        {label}
                        <div className="w-1.5 h-1.5 bg-slate-900 rotate-45 absolute top-full left-1/2 -translate-x-1/2 -translate-y-1"></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-2 mt-4 text-[10px] text-slate-500 dark:text-slate-400 self-end">
          <span>Less</span>
          <div className="h-[10px] w-[10px] rounded-[2px] bg-slate-200 dark:bg-slate-800" />
          <div className="h-[10px] w-[10px] rounded-[2px] bg-blue-400" />
          <div className="h-[10px] w-[10px] rounded-[2px] bg-amber-400" />
          <div className="h-[10px] w-[10px] rounded-[2px] bg-rose-500" />
          <div className="h-[10px] w-[10px] rounded-[2px] bg-emerald-500" />
          <span>More Present</span>
        </div>
      </div>
    </div>
  );
};
export default Heatmap;
