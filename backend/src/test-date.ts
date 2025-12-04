// Quick test of isWeekend function
const date1 = new Date('2025-11-29T10:00:00Z'); // Saturday
const date2 = new Date('2025-12-01T10:00:00Z'); // Monday

console.log('Saturday:', date1.toISOString(), 'Day:', date1.getDay(), 'Is weekend:', date1.getDay() === 0 || date1.getDay() === 6);
console.log('Monday:', date2.toISOString(), 'Day:', date2.getDay(), 'Is weekend:', date2.getDay() === 0 || date2.getDay() === 6);
