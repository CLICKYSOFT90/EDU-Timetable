// Simple script to reset localStorage data
// Run this in browser console to clear existing data and load new defaults

console.log('Clearing existing data...');
localStorage.removeItem('edu_timetable_classes');
localStorage.removeItem('edu_timetable_subjects');
localStorage.removeItem('edu_timetable_teachers');
localStorage.removeItem('edu_timetable_workload');
console.log('All data cleared. Refresh the page to load new default data with Russian teachers, subjects, and classes.');