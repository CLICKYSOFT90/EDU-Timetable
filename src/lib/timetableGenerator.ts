import { getTeachers, getClasses, getSubjects, getRooms } from './dataStorage';

export interface TimetableSlot {
  id: string;
  classId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  roomId: string;
  roomName: string;
  day: string;
  period: number;
  locked?: boolean;
}

export interface Conflict {
  type: 'teacher' | 'room' | 'class' | 'constraint';
  severity: 'error' | 'warning';
  message: string;
  slotIds: string[];
}

export interface GenerationStats {
  totalSlots: number;
  filledSlots: number;
  freeSlots: number;
  conflicts: number;
  teachers: {
    id: string;
    name: string;
    plannedLessons: number;
    maxLessons: number;
    utilization: number;
  }[];
  rooms: {
    id: string;
    name: string;
    usedPeriods: number;
    capacity: number;
    utilization: number;
  }[];
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const PERIODS_PER_DAY = 7;

// Mock generator - creates realistic timetable with constraints
export const generateTimetable = async (
  onProgress?: (progress: number, status: string) => void
): Promise<{ timetable: TimetableSlot[]; conflicts: Conflict[]; stats: GenerationStats }> => {
  
  onProgress?.(10, 'Loading teachers, classes, subjects, and rooms...');
  await sleep(500);

  const teachers = getTeachers();
  const classes = getClasses();
  const subjects = getSubjects();
  const rooms = getRooms();

  if (teachers.length === 0 || classes.length === 0 || subjects.length === 0 || rooms.length === 0) {
    throw new Error("Not enough data. Please add teachers, classes, subjects, and rooms.");
  }

  onProgress?.(20, 'Allocating subjects to classes...');
  await sleep(500);

  const timetable: TimetableSlot[] = [];
  const subjectsToAssign: { classId: string; className: string; subjectId: string; subjectName: string; lessonsPerWeek: number }[] = [];

  // Generate subject assignments for each class
  classes.forEach((cls) => {
    if (!cls.name) return;
    
    // Add common subjects
    const commonSubjects = ['Math', 'English', 'Science', 'History', 'PE', 'Art', 'Music'];
    commonSubjects.forEach((subjName) => {
      const subject = subjects.find((s) => s.name === subjName);
      if (subject) {
        subjectsToAssign.push({
          classId: cls.id,
          className: cls.name,
          subjectId: subject.id,
          subjectName: subject.name,
          lessonsPerWeek: subject.lessonsPerWeek || 2,
        });
      }
    });
  });

  onProgress?.(40, 'Assigning teachers and rooms...');
  await sleep(500);

  const slots: Map<string, TimetableSlot> = new Map();

  // Simple allocation algorithm (very basic, mock implementation)
  subjectsToAssign.forEach((assignment, index) => {
    const totalSlots = assignment.lessonsPerWeek;
    
    // Try to distribute across days
    for (let i = 0; i < totalSlots; i++) {
      const day = DAYS[i % DAYS.length];
      const period = (i % PERIODS_PER_DAY) + 1;
      
      // Find a teacher who teaches this subject
      const teacher = teachers.find((t) => 
        t.subjects.toLowerCase().includes(assignment.subjectName.toLowerCase())
      ) || teachers[0];

      // Find an available room
      const room = rooms[i % rooms.length];

      const slotId = `${assignment.classId}-${day}-${period}-${assignment.subjectId}`;
      
      if (!slots.has(slotId)) {
        const slot: TimetableSlot = {
          id: slotId,
          classId: assignment.classId,
          className: assignment.className,
          subjectId: assignment.subjectId,
          subjectName: assignment.subjectName,
          teacherId: teacher.id,
          teacherName: teacher.name,
          roomId: room.id,
          roomName: room.name,
          day,
          period,
        };
        slots.set(slotId, slot);
      }
    }
  });

  onProgress?.(60, 'Validating constraints...');
  await sleep(500);

  timetable.push(...Array.from(slots.values()));

  onProgress?.(80, 'Detecting conflicts...');
  await sleep(500);

  const conflicts = detectConflicts(timetable, teachers, rooms);

  onProgress?.(90, 'Calculating statistics...');
  await sleep(500);

  const stats = calculateStats(timetable, teachers, rooms, conflicts.length);

  onProgress?.(100, 'Timetable generated successfully!');

  return { timetable, conflicts, stats };
};

export const detectConflicts = (timetable: TimetableSlot[], teachers: any[], rooms: any[]): Conflict[] => {
  const conflicts: Conflict[] = [];

  // Check teacher double-booking
  const teacherSlots = new Map<string, string[]>();
  timetable.forEach((slot) => {
    const key = `${slot.teacherId}-${slot.day}-${slot.period}`;
    if (!teacherSlots.has(key)) {
      teacherSlots.set(key, []);
    }
    teacherSlots.get(key)!.push(slot.id);
  });

  teacherSlots.forEach((slotIds, key) => {
    if (slotIds.length > 1) {
      conflicts.push({
        type: 'teacher',
        severity: 'error',
        message: `Teacher double-booked on ${key.split('-')[2]} at period ${key.split('-')[3]}`,
        slotIds,
      });
    }
  });

  // Check room double-booking
  const roomSlots = new Map<string, string[]>();
  timetable.forEach((slot) => {
    const key = `${slot.roomId}-${slot.day}-${slot.period}`;
    if (!roomSlots.has(key)) {
      roomSlots.set(key, []);
    }
    roomSlots.get(key)!.push(slot.id);
  });

  roomSlots.forEach((slotIds, key) => {
    if (slotIds.length > 1) {
      conflicts.push({
        type: 'room',
        severity: 'error',
        message: `Room double-booked on ${key.split('-')[2]} at period ${key.split('-')[3]}`,
        slotIds,
      });
    }
  });

  // Check teacher workload
  const teacherLoad = new Map<string, number>();
  timetable.forEach((slot) => {
    teacherLoad.set(slot.teacherId, (teacherLoad.get(slot.teacherId) || 0) + 1);
  });

  teachers.forEach((teacher) => {
    const load = teacherLoad.get(teacher.id) || 0;
    if (load > teacher.maxWeekly) {
      conflicts.push({
        type: 'teacher',
        severity: 'warning',
        message: `${teacher.name} workload (${load}) exceeds limit (${teacher.maxWeekly})`,
        slotIds: timetable.filter((s) => s.teacherId === teacher.id).map((s) => s.id),
      });
    }
  });

  return conflicts;
};

export const calculateStats = (
  timetable: TimetableSlot[],
  teachers: any[],
  rooms: any[],
  conflictCount: number
): GenerationStats => {
  const totalPossibleSlots = PERIODS_PER_DAY * DAYS.length * 10; // Approximate
  const filledSlots = timetable.length;

  // Teacher stats
  const teacherStats = teachers.map((teacher) => {
    const plannedLessons = timetable.filter((s) => s.teacherId === teacher.id).length;
    return {
      id: teacher.id,
      name: teacher.name,
      plannedLessons,
      maxLessons: teacher.maxWeekly,
      utilization: teacher.maxWeekly > 0 ? (plannedLessons / teacher.maxWeekly) * 100 : 0,
    };
  });

  // Room stats
  const roomStats = rooms.map((room) => {
    const usedPeriods = timetable.filter((s) => s.roomId === room.id).length;
    return {
      id: room.id,
      name: room.name,
      usedPeriods,
      capacity: 40, // Approximate
      utilization: (usedPeriods / (PERIODS_PER_DAY * DAYS.length)) * 100,
    };
  });

  return {
    totalSlots: totalPossibleSlots,
    filledSlots,
    freeSlots: totalPossibleSlots - filledSlots,
    conflicts: conflictCount,
    teachers: teacherStats,
    rooms: roomStats,
  };
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
