import { format, subDays } from 'date-fns';

const today = new Date();
const dates = Array.from({ length: 7 }).map((_, i) => format(subDays(today, i), 'yyyy-MM-dd'));

export const mockAttendance = [
  // Today
  { _id: 'a1', user: { _id: 'u1', name: 'John Doe' }, date: dates[0], status: 'present', checkIn: '08:55', checkOut: null },
  { _id: 'a2', user: { _id: 'u5', name: 'Jessica Wong' }, date: dates[0], status: 'late', checkIn: '09:30', checkOut: null },
  { _id: 'a3', user: { _id: 'u6', name: 'Alex Rivera' }, date: dates[0], status: 'absent', checkIn: null, checkOut: null },
  { _id: 'a4', user: { _id: 'u7', name: 'David Kim' }, date: dates[0], status: 'present', checkIn: '08:50', checkOut: null },
  { _id: 'a5', user: { _id: 'u8', name: 'Emily Davis' }, date: dates[0], status: 'leave', checkIn: null, checkOut: null },
  
  // Yesterday
  { _id: 'a6', user: { _id: 'u1', name: 'John Doe' }, date: dates[1], status: 'present', checkIn: '09:00', checkOut: '18:05' },
  { _id: 'a7', user: { _id: 'u5', name: 'Jessica Wong' }, date: dates[1], status: 'present', checkIn: '08:45', checkOut: '17:50' },
  { _id: 'a8', user: { _id: 'u6', name: 'Alex Rivera' }, date: dates[1], status: 'present', checkIn: '09:10', checkOut: '18:15' },
  { _id: 'a9', user: { _id: 'u7', name: 'David Kim' }, date: dates[1], status: 'present', checkIn: '08:55', checkOut: '18:00' },
  { _id: 'a10', user: { _id: 'u8', name: 'Emily Davis' }, date: dates[1], status: 'leave', checkIn: null, checkOut: null },
  
  // 2 days ago
  { _id: 'a11', user: { _id: 'u1', name: 'John Doe' }, date: dates[2], status: 'present', checkIn: '09:05', checkOut: '18:10' },
  { _id: 'a12', user: { _id: 'u5', name: 'Jessica Wong' }, date: dates[2], status: 'absent', checkIn: null, checkOut: null },
  { _id: 'a13', user: { _id: 'u6', name: 'Alex Rivera' }, date: dates[2], status: 'present', checkIn: '08:50', checkOut: '18:00' },
];
