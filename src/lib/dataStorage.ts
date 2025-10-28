// Static JSON data storage utility

export interface Teacher {
  id: string;
  name: string;
  subjects: string;
  maxDaily: number;
  maxWeekly: number;
  buildings: string;
  daysOff: string[];
}

export interface Subject {
  id: string;
  name: string;
  lessonsPerWeek: number;
  duration: number;
  teachers: string[];
  canDouble?: boolean;
  difficulty?: string;
  limit?: number; // Limit column from image
  complexity?: string; // Complexity range (e.g., "7-10", "4", etc.)
  easy?: boolean; // Easy checkbox
  autoSplitting?: boolean; // Auto-splitting checkbox
  restrictions?: string; // Restrictions column
}

export interface Room {
  id: string;
  name: string;
  capacity: number;
  type: string;
  building: string;
  equipment: string[];
}

export interface Class {
  id: string;
  name: string;
  students: number;
  subjects: string[];
  allowedStartPeriod?: number; // Period number from which classes can start
}

export interface TimetableEntry {
  id: string;
  classId: string;
  subjectId: string;
  teacherId: string;
  roomId: string;
  day: string;
  time: string;
}

export interface TeachingWorkload {
  id: string;
  teacherName: string;
  subjectAssignments: { [classId: string]: boolean }; // classId -> isAssigned
  totalLessons: number;
  daysOff: number;
}

// Storage keys
const TEACHERS_KEY = 'edu_timetable_teachers';
const SUBJECTS_KEY = 'edu_timetable_subjects';
const ROOMS_KEY = 'edu_timetable_rooms';
const CLASSES_KEY = 'edu_timetable_classes';
const TIMETABLE_KEY = 'edu_timetable_timetable';
const WORKLOAD_KEY = 'edu_timetable_workload';

// Generic storage functions
const getFromStorage = <T>(key: string, defaultValue: T[] = []): T[] => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch {
    return defaultValue;
  }
};

const saveToStorage = <T>(key: string, data: T[]) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Teachers
export const getTeachers = (): Teacher[] => getFromStorage<Teacher>(TEACHERS_KEY, [
  { id: "1", name: "Иванова Елена Петровна", subjects: "Математика, Алгебра", maxDaily: 6, maxWeekly: 30, buildings: "Главное здание", daysOff: [] },
  { id: "2", name: "Петров Александр Сергеевич", subjects: "Физика, Астрономия", maxDaily: 5, maxWeekly: 25, buildings: "Главное здание", daysOff: ["Saturday"] },
  { id: "3", name: "Смирнова Ольга Викторовна", subjects: "Русский, Литература", maxDaily: 6, maxWeekly: 28, buildings: "Главное здание", daysOff: [] },
  { id: "4", name: "Козлов Михаил Андреевич", subjects: "История, Обществознание", maxDaily: 5, maxWeekly: 22, buildings: "Главное здание", daysOff: ["Wednesday"] },
  { id: "5", name: "Новикова Анна Дмитриевна", subjects: "Биология, Экология", maxDaily: 5, maxWeekly: 24, buildings: "Биологический корпус", daysOff: [] },
  { id: "6", name: "Волков Сергей Николаевич", subjects: "Химия", maxDaily: 4, maxWeekly: 20, buildings: "Лабораторный корпус", daysOff: ["Friday"] },
  { id: "7", name: "Морозова Татьяна Алексеевна", subjects: "География, Краеведение", maxDaily: 5, maxWeekly: 23, buildings: "Главное здание", daysOff: [] },
  { id: "8", name: "Федоров Дмитрий Владимирович", subjects: "Информатика", maxDaily: 6, maxWeekly: 26, buildings: "Компьютерный класс", daysOff: [] },
  { id: "9", name: "Лебедева Марина Игоревна", subjects: "Ин яз, Ин яз 2", maxDaily: 6, maxWeekly: 30, buildings: "Главное здание", daysOff: ["Thursday"] },
  { id: "10", name: "Соколов Андрей Павлович", subjects: "Физ-ра", maxDaily: 7, maxWeekly: 32, buildings: "Спортзал", daysOff: [] },
  { id: "11", name: "Захарова Людмила Станиславовна", subjects: "Музыка, МХК", maxDaily: 4, maxWeekly: 18, buildings: "Главное здание", daysOff: ["Monday"] },
  { id: "12", name: "Романов Игорь Евгеньевич", subjects: "Труд", maxDaily: 5, maxWeekly: 24, buildings: "Мастерские", daysOff: [] },
  { id: "13", name: "Кузнецова Светлана Михайловна", subjects: "ИЗО, Черчение", maxDaily: 4, maxWeekly: 20, buildings: "Главное здание", daysOff: ["Tuesday"] },
  { id: "14", name: "Орлов Василий Иванович", subjects: "ОБЖ, Граждановедение", maxDaily: 4, maxWeekly: 18, buildings: "Главное здание", daysOff: [] },
  { id: "15", name: "Павлова Наталья Александровна", subjects: "Ритмика", maxDaily: 3, maxWeekly: 15, buildings: "Спортзал", daysOff: ["Friday"] }
]);

export const saveTeachers = (teachers: Teacher[]) => saveToStorage(TEACHERS_KEY, teachers);

export const addTeacher = (teacher: Omit<Teacher, 'id'>): Teacher => {
  const teachers = getTeachers();
  const newTeacher = { ...teacher, id: `teacher_${Date.now()}` };
  teachers.push(newTeacher);
  saveTeachers(teachers);
  return newTeacher;
};

export const updateTeacher = (id: string, updates: Partial<Teacher>): Teacher | null => {
  const teachers = getTeachers();
  const index = teachers.findIndex(t => t.id === id);
  if (index === -1) return null;
  
  teachers[index] = { ...teachers[index], ...updates };
  saveTeachers(teachers);
  return teachers[index];
};

export const deleteTeacher = (id: string): boolean => {
  const teachers = getTeachers();
  const filtered = teachers.filter(t => t.id !== id);
  if (filtered.length === teachers.length) return false;
  
  saveTeachers(filtered);
  return true;
};

// Subjects
export const getSubjects = (): Subject[] => getFromStorage<Subject>(SUBJECTS_KEY, [
  { id: "1", name: "Алгебра", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "7-10", limit: 1, easy: false, autoSplitting: false, restrictions: "" },
  { id: "2", name: "Астрономия", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "4", limit: 1, easy: false, autoSplitting: false, restrictions: "" },
  { id: "3", name: "Биология", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "7-10", limit: 1, easy: false, autoSplitting: false, restrictions: "" },
  { id: "4", name: "География", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "3-7", limit: 1, easy: false, autoSplitting: false, restrictions: "" },
  { id: "5", name: "Геометрия", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "8-12", limit: 1, easy: false, autoSplitting: false, restrictions: "" },
  { id: "6", name: "Граждановедение", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "5-9", limit: 1, easy: false, autoSplitting: false, restrictions: "" },
  { id: "7", name: "ИЗО", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "1-3", limit: 1, easy: false, autoSplitting: false, restrictions: "" },
  { id: "8", name: "Ин яз", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "8-11", limit: 1, easy: false, autoSplitting: true, restrictions: "" },
  { id: "9", name: "Ин яз 2", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "8-11", limit: 1, easy: false, autoSplitting: true, restrictions: "" },
  { id: "10", name: "Информатика", lessonsPerWeek: 2, duration: 45, teachers: [], complexity: "4-10", limit: 2, easy: false, autoSplitting: true, restrictions: "" },
  { id: "11", name: "История", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "5-10", limit: 1, easy: false, autoSplitting: false, restrictions: "" },
  { id: "12", name: "Краеведение", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "2-9", limit: 1, easy: false, autoSplitting: false, restrictions: "" },
  { id: "13", name: "Литература", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "4-8", limit: 1, easy: false, autoSplitting: false, restrictions: "" },
  { id: "14", name: "Математика", lessonsPerWeek: 2, duration: 45, teachers: [], complexity: "10-13", limit: 2, easy: false, autoSplitting: false, restrictions: "" },
  { id: "15", name: "Музыка", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "1-2", limit: 1, easy: false, autoSplitting: false, restrictions: "" },
  { id: "16", name: "МХК", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "5-8", limit: 1, easy: false, autoSplitting: false, restrictions: "" },
  { id: "17", name: "ОБЖ", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "1-3", limit: 1, easy: false, autoSplitting: false, restrictions: "" },
  { id: "18", name: "Обществознание", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "5", limit: 1, easy: false, autoSplitting: false, restrictions: "" },
  { id: "19", name: "Природоведение", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "7-8", limit: 1, easy: false, autoSplitting: false, restrictions: "" },
  { id: "20", name: "Ритмика", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "4", limit: 1, easy: false, autoSplitting: false, restrictions: "" },
  { id: "21", name: "Русский", lessonsPerWeek: 2, duration: 45, teachers: [], complexity: "6-12", limit: 2, easy: false, autoSplitting: false, restrictions: "" },
  { id: "22", name: "Труд", lessonsPerWeek: 2, duration: 45, teachers: [], complexity: "1-4", limit: 2, easy: false, autoSplitting: true, restrictions: "" },
  { id: "23", name: "Физика", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "8-13", limit: 1, easy: false, autoSplitting: false, restrictions: "" },
  { id: "24", name: "Физ-ра", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "1", limit: 1, easy: false, autoSplitting: true, restrictions: "" },
  { id: "25", name: "Химия", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "10-13", limit: 1, easy: false, autoSplitting: true, restrictions: "" },
  { id: "26", name: "Черчение", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "4-5", limit: 1, easy: false, autoSplitting: false, restrictions: "" },
  { id: "27", name: "Экология", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "1-6", limit: 1, easy: false, autoSplitting: false, restrictions: "" },
  { id: "28", name: "Экономика", lessonsPerWeek: 1, duration: 45, teachers: [], complexity: "6-11", limit: 1, easy: false, autoSplitting: false, restrictions: "" }
]);

export const saveSubjects = (subjects: Subject[]) => saveToStorage(SUBJECTS_KEY, subjects);

export const addSubject = (subject: Omit<Subject, 'id'>): Subject => {
  const subjects = getSubjects();
  const newSubject = { ...subject, id: `subject_${Date.now()}` };
  subjects.push(newSubject);
  saveSubjects(subjects);
  return newSubject;
};

export const updateSubject = (id: string, updates: Partial<Subject>): Subject | null => {
  const subjects = getSubjects();
  const index = subjects.findIndex(s => s.id === id);
  if (index === -1) return null;
  
  subjects[index] = { ...subjects[index], ...updates };
  saveSubjects(subjects);
  return subjects[index];
};

export const deleteSubject = (id: string): boolean => {
  const subjects = getSubjects();
  const filtered = subjects.filter(s => s.id !== id);
  if (filtered.length === subjects.length) return false;
  
  saveSubjects(filtered);
  return true;
};

// Rooms
export const getRooms = (): Room[] => getFromStorage<Room>(ROOMS_KEY, [
  { id: "1", name: "Room 101", capacity: 30, type: "Classroom", building: "Main", equipment: ["Projector", "Whiteboard"] },
  { id: "2", name: "Lab 201", capacity: 25, type: "Laboratory", building: "Science", equipment: ["Computers", "Lab Equipment"] }
]);

export const saveRooms = (rooms: Room[]) => saveToStorage(ROOMS_KEY, rooms);

export const addRoom = (room: Omit<Room, 'id'>): Room => {
  const rooms = getRooms();
  const newRoom = { ...room, id: `room_${Date.now()}` };
  rooms.push(newRoom);
  saveRooms(rooms);
  return newRoom;
};

export const updateRoom = (id: string, updates: Partial<Room>): Room | null => {
  const rooms = getRooms();
  const index = rooms.findIndex(r => r.id === id);
  if (index === -1) return null;
  
  rooms[index] = { ...rooms[index], ...updates };
  saveRooms(rooms);
  return rooms[index];
};

export const deleteRoom = (id: string): boolean => {
  const rooms = getRooms();
  const filtered = rooms.filter(r => r.id !== id);
  if (filtered.length === rooms.length) return false;
  
  saveRooms(filtered);
  return true;
};

// Classes
export const getClasses = (): Class[] => getFromStorage<Class>(CLASSES_KEY, [
  { id: "1", name: "5a", students: 0, subjects: [], allowedStartPeriod: 1 },
  { id: "2", name: "5b", students: 0, subjects: [], allowedStartPeriod: 1 },
  { id: "3", name: "6a", students: 0, subjects: [], allowedStartPeriod: 1 },
  { id: "4", name: "6b", students: 0, subjects: [], allowedStartPeriod: 1 },
  { id: "5", name: "7a", students: 0, subjects: [], allowedStartPeriod: 1 },
  { id: "6", name: "7b", students: 0, subjects: [], allowedStartPeriod: 1 },
  { id: "7", name: "8a", students: 0, subjects: [], allowedStartPeriod: 1 },
  { id: "8", name: "8b", students: 0, subjects: [], allowedStartPeriod: 1 },
  { id: "9", name: "9a", students: 0, subjects: [], allowedStartPeriod: 1 },
  { id: "10", name: "9b", students: 0, subjects: [], allowedStartPeriod: 1 },
  { id: "11", name: "10a", students: 0, subjects: [], allowedStartPeriod: 1 },
  { id: "12", name: "10b", students: 0, subjects: [], allowedStartPeriod: 1 },
  { id: "13", name: "11a", students: 0, subjects: [], allowedStartPeriod: 1 },
  { id: "14", name: "11b", students: 0, subjects: [], allowedStartPeriod: 1 }
]);

export const saveClasses = (classes: Class[]) => saveToStorage(CLASSES_KEY, classes);

export const addClass = (classData: Omit<Class, 'id'>): Class => {
  const classes = getClasses();
  const newClass = { ...classData, id: `class_${Date.now()}` };
  classes.push(newClass);
  saveClasses(classes);
  return newClass;
};

export const updateClass = (id: string, updates: Partial<Class>): Class | null => {
  const classes = getClasses();
  const index = classes.findIndex(c => c.id === id);
  if (index === -1) return null;
  
  classes[index] = { ...classes[index], ...updates };
  saveClasses(classes);
  return classes[index];
};

export const deleteClass = (id: string): boolean => {
  const classes = getClasses();
  const filtered = classes.filter(c => c.id !== id);
  if (filtered.length === classes.length) return false;
  
  saveClasses(filtered);
  return true;
};

// Timetable
export const getTimetable = (): TimetableEntry[] => getFromStorage<TimetableEntry>(TIMETABLE_KEY);

export const saveTimetable = (timetable: TimetableEntry[]) => saveToStorage(TIMETABLE_KEY, timetable);

export const addTimetableEntry = (entry: Omit<TimetableEntry, 'id'>): TimetableEntry => {
  const timetable = getTimetable();
  const newEntry = { ...entry, id: `entry_${Date.now()}` };
  timetable.push(newEntry);
  saveTimetable(timetable);
  return newEntry;
};

export const updateTimetableEntry = (id: string, updates: Partial<TimetableEntry>): TimetableEntry | null => {
  const timetable = getTimetable();
  const index = timetable.findIndex(e => e.id === id);
  if (index === -1) return null;
  
  timetable[index] = { ...timetable[index], ...updates };
  saveTimetable(timetable);
  return timetable[index];
};

export const deleteTimetableEntry = (id: string): boolean => {
  const timetable = getTimetable();
  const filtered = timetable.filter(e => e.id !== id);
  if (filtered.length === timetable.length) return false;
  
  saveTimetable(filtered);
  return true;
};

// Teaching Workload
export const getTeachingWorkload = (): TeachingWorkload[] => getFromStorage<TeachingWorkload>(WORKLOAD_KEY, [
  {
    id: "1",
    teacherName: "Total",
    subjectAssignments: {
      "1": false, "2": false, "3": false, "4": false, "5": false, "6": false, 
      "7": false, "8": false, "9": false, "10": false, "11": false, "12": false, "13": false, "14": false
    },
    totalLessons: 0,
    daysOff: 0
  }
]);

export const saveTeachingWorkload = (workload: TeachingWorkload[]) => saveToStorage(WORKLOAD_KEY, workload);

export const addTeachingWorkload = (workloadData: Omit<TeachingWorkload, 'id'>): TeachingWorkload => {
  const workload = getTeachingWorkload();
  const newWorkload = { ...workloadData, id: `workload_${Date.now()}` };
  workload.push(newWorkload);
  saveTeachingWorkload(workload);
  return newWorkload;
};

export const updateTeachingWorkload = (id: string, updates: Partial<TeachingWorkload>): TeachingWorkload | null => {
  const workload = getTeachingWorkload();
  const index = workload.findIndex(w => w.id === id);
  if (index === -1) return null;
  
  workload[index] = { ...workload[index], ...updates };
  saveTeachingWorkload(workload);
  return workload[index];
};

export const deleteTeachingWorkload = (id: string): boolean => {
  const workload = getTeachingWorkload();
  const filtered = workload.filter(w => w.id !== id);
  if (filtered.length === workload.length) return false;
  
  saveTeachingWorkload(filtered);
  return true;
};

// Clear all data (for testing)
export const clearAllData = () => {
  localStorage.removeItem(TEACHERS_KEY);
  localStorage.removeItem(SUBJECTS_KEY);
  localStorage.removeItem(ROOMS_KEY);
  localStorage.removeItem(CLASSES_KEY);
  localStorage.removeItem(TIMETABLE_KEY);
  localStorage.removeItem(WORKLOAD_KEY);
};