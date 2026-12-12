// Hourly wake-up at the top of each India-time hour; only the saved hour may post.
export const DAILY_SCHEDULE_UTC = '30 * * * *';
export function broadcastTimeLabel(hour = 0): string {
  return `${hour % 12 || 12}:00 ${hour < 12 ? 'AM' : 'PM'}${hour === 0 ? ' (Midnight)' : hour === 12 ? ' (Noon)' : ''}`;
}
export function indiaHour(now = new Date()): number {
  return Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', hourCycle: 'h23' }).format(now));
}
export function isBroadcastHour(hour: number, now = new Date()): boolean {
  return Number.isInteger(hour) && hour >= 0 && hour <= 23 && indiaHour(now) === hour;
}