import { Reminder } from '../types/hiace';

/**
 * Formats Yemeni local phone number to international WhatsApp format (967...)
 */
export function formatYemeniPhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('967')) return digits;
  if (digits.startsWith('00967')) return digits.slice(2);
  if (digits.startsWith('0')) return `967${digits.slice(1)}`;
  return `967${digits}`;
}

export function isWithinYemenSendHours(date = new Date()): boolean {
  const hour = date.getHours();
  return hour >= 8 && hour < 20; // Only 8 AM to 8 PM
}

export function getDaysUntilDue(dueDateIso: string): number {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const due = new Date(dueDateIso);
  const startOfDue = new Date(due.getFullYear(), due.getMonth(), due.getDate()).getTime();
  return Math.round((startOfDue - startOfToday) / 86400000);
}

export function buildReminderWhatsAppMessage(rem: Reminder, workshopName: string): string {
  const days = Math.max(0, getDaysUntilDue(rem.dueDate));
  const daysText = days === 0 ? 'اليوم' : `${days} أيام`;
  return `السلام عليكم يا ${rem.customerName}، باصك رقم لوحة ${rem.plateNumber}، باقي ${daysText} على موعد ${rem.titleAr}، تعال للورشة قبل ما يخرب أكثر. اسم الورشة: ${workshopName} - دكتور هايس.`;
}

export function buildWhatsAppHref(phone: string, message: string): string {
  const formatted = formatYemeniPhoneForWhatsApp(phone);
  return `https://wa.me/${formatted}?text=${encodeURIComponent(message)}`;
}
