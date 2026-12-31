import { formatDateShort, parseTimeToDate } from '../components/NativeDateTimePicker';
import type { TaskItem } from '../types';
import { addDays, fromISODate, toISODate } from './helpers';

/** Works out the due date of tasks saved before `dueDate` existed. */
function inferDueDate(task: TaskItem): string {
  const stamp = Number(task.id.replace(/^t_/, ''));
  const created = stamp > 0 ? new Date(stamp) : new Date();
  const md = task.time.match(/^([A-Z][a-z]{2}) (\d{1,2}),/);
  if (md) {
    const month = 'JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(md[1]) / 3;
    const date = new Date(created.getFullYear(), month, Number(md[2]), 12);
    if (date < addDays(created, -180)) date.setFullYear(date.getFullYear() + 1);
    return toISODate(date);
  }
  return toISODate(task.time.startsWith('Tomorrow') ? addDays(created, 1) : created);
}

/** Keeps the label and bucket correct as days pass. */
export function normalizeTask(task: TaskItem): TaskItem {
  const dueDate = task.dueDate || inferDueDate(task);
  const clock = task.time.match(/\d{1,2}:\d{2}\s*[AP]M/i)?.[0];
  const label = formatDateShort(fromISODate(dueDate));
  return {
    ...task,
    dueDate,
    time: !clock ? task.time : label === 'Today' ? clock : `${label}, ${clock}`,
    bucket: dueDate > toISODate(new Date()) ? 'upcoming' : 'today',
  };
}

export function isOverdue(task: TaskItem): boolean {
  if (task.completed || !task.dueDate) return false;
  return parseTimeToDate(task.time, fromISODate(task.dueDate)).getTime() < Date.now();
}
