import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Undo2, Redo2, Plus, Lock, Unlock, RefreshCw } from 'lucide-react';
import { getLatestVersion, lockSlots, saveVersion as saveTimetableVersion } from '@/lib/versionManager';
import { type TimetableSlot, type Conflict, detectConflicts } from '@/lib/timetableGenerator';
import { getTeachers, getSubjects, getRooms, getClasses } from '@/lib/dataStorage';
import { toast } from 'sonner';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const PERIODS = [1, 2, 3, 4, 5, 6, 7];

interface HistoryState {
  timetable: TimetableSlot[];
  timestamp: number;
}

// Draggable lesson component
const DraggableLesson = ({ slot, isLocked }: { slot: TimetableSlot; isLocked: boolean }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: slot.id,
    disabled: isLocked,
    data: { slot },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`cursor-move ${isLocked ? 'cursor-not-allowed opacity-50' : ''}`}
    >
      <div className="text-sm">
        <div className="font-medium">{slot.subjectName}</div>
        <div className="text-xs text-muted-foreground">
          {slot.teacherName.split(' ')[0]} - {slot.roomName}
        </div>
        {isLocked && <Badge variant="outline" className="mt-1 text-xs">Locked</Badge>}
      </div>
    </div>
  );
};

// Droppable cell component
const DropZone = ({ day, period, slot, conflicts, isLocked, onClick, onLock }: {
  day: string;
  period: number;
  slot: TimetableSlot | null;
  conflicts: Conflict[];
  isLocked: boolean;
  onClick: () => void;
  onLock: () => void;
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: `${day}-${period}`,
    data: { day, period },
  });

  const hasConflict = conflicts.length > 0;

  return (
    <td
      ref={setNodeRef}
      onClick={onClick}
      className={`border border-border p-3 transition-colors min-w-[150px] ${
        hasConflict ? 'bg-red-100' : isOver ? 'bg-blue-50' : 'hover:bg-accent/30'
      } ${isLocked ? 'ring-2 ring-blue-500' : ''} cursor-pointer`}
    >
      {slot ? (
        <div className="relative">
          <DraggableLesson slot={slot} isLocked={isLocked} />
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-0 right-0 h-6 w-6"
            onClick={(e) => {
              e.stopPropagation();
              onLock();
            }}
          >
            {isLocked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
          </Button>
        </div>
      ) : (
        <div className="text-muted-foreground text-sm text-center py-2">Drop here</div>
      )}
    </td>
  );
};

export const Timetable = () => {
  const [view, setView] = useState('class');
  const [selectedItem, setSelectedItem] = useState('');
  const [timetable, setTimetable] = useState<TimetableSlot[]>([]);
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [lockedSlots, setLockedSlots] = useState<Set<string>>(new Set());
  
  // Undo/Redo
  const [history, setHistory] = useState<HistoryState[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  
  // Dialog states
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<TimetableSlot | null>(null);
  
  // Form state
  const [newLesson, setNewLesson] = useState({
    day: 'Monday',
    period: 1,
    class: '',
    subject: '',
    teacher: '',
    room: '',
  });

  // Drag sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    loadTimetable();
  }, []);

  const loadTimetable = () => {
    const version = getLatestVersion();
    if (version) {
      const initialTimetable = version.timetable;
      setTimetable(initialTimetable);
      setConflicts(version.conflicts);
      setLockedSlots(new Set(version.lockedSlots || []));
      
      // Initialize history
      setHistory([{ timetable: initialTimetable, timestamp: Date.now() }]);
      setHistoryIndex(0);
    }
  };

  const addToHistory = (newTimetable: TimetableSlot[]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push({ timetable: newTimetable, timestamp: Date.now() });
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    
    // Autosave
    debouncedSave(newTimetable);
  };

  const debouncedSave = useCallback(
    debounce((timetableData: TimetableSlot[]) => {
      const teachers = getTeachers();
      const rooms = getRooms();
      const newConflicts = detectConflicts(timetableData, teachers, rooms);
      saveTimetableVersion(timetableData, newConflicts, {
        totalSlots: PERIODS.length * DAYS.length * 10,
        filledSlots: timetableData.length,
        freeSlots: 0,
        conflicts: newConflicts.length,
        teachers: [],
        rooms: [],
      });
      toast.success('Changes saved');
    }, 2000),
    []
  );

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const handleUndo = () => {
    if (canUndo) {
      setHistoryIndex(historyIndex - 1);
      setTimetable(history[historyIndex - 1].timetable);
      toast.success('Undone');
    }
  };

  const handleRedo = () => {
    if (canRedo) {
      setHistoryIndex(historyIndex + 1);
      setTimetable(history[historyIndex + 1].timetable);
      toast.success('Redone');
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) return;

    const draggedSlot = timetable.find((s) => s.id === active.id);
    if (!draggedSlot || lockedSlots.has(draggedSlot.id)) return;

    const [day, periodStr] = over.id.toString().split('-');
    const period = parseInt(periodStr);

    // Find if there's already a slot at the drop location
    const existingSlot = timetable.find(
      (s) => s.classId === draggedSlot.classId && s.day === day && s.period === period
    );

    const updatedTimetable = timetable.map((slot) => {
      if (slot.id === active.id) {
        return { ...slot, day, period };
      }
      if (existingSlot && slot.id === existingSlot.id) {
        return { ...slot, day: draggedSlot.day, period: draggedSlot.period };
      }
      return slot;
    });

    setTimetable(updatedTimetable);
    addToHistory(updatedTimetable);
    toast.success('Lesson moved');
  };

  const toggleLock = (slotId: string) => {
    const newLocked = new Set(lockedSlots);
    if (newLocked.has(slotId)) {
      newLocked.delete(slotId);
      toast.success('Slot unlocked');
    } else {
      newLocked.add(slotId);
      toast.success('Slot locked');
    }
    setLockedSlots(newLocked);
  };

  const handleEditSlot = (slot: TimetableSlot) => {
    setSelectedSlot(slot);
    setNewLesson({
      day: slot.day,
      period: slot.period,
      class: slot.className,
      subject: slot.subjectName,
      teacher: slot.teacherName,
      room: slot.roomName,
    });
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = () => {
    if (!selectedSlot) return;

    const teachers = getTeachers();
    const subjects = getSubjects();
    const rooms = getRooms();
    const classes = getClasses();

    const teacher = teachers.find((t) => t.name === newLesson.teacher);
    const subject = subjects.find((s) => s.name === newLesson.subject);
    const room = rooms.find((r) => r.name === newLesson.room);
    const cls = classes.find((c) => c.name === newLesson.class);

    if (!teacher || !subject || !room || !cls) {
      toast.error('Invalid selection');
      return;
    }

    const updated = timetable.map((slot) =>
      slot.id === selectedSlot.id
        ? {
            ...slot,
            day: newLesson.day,
            period: newLesson.period,
            subjectName: newLesson.subject,
            teacherName: newLesson.teacher,
            roomName: newLesson.room,
            className: newLesson.class,
          }
        : slot
    );

    setTimetable(updated);
    addToHistory(updated);
    setIsEditDialogOpen(false);
    toast.success('Lesson updated');
  };

  const handleAddLesson = () => {
    const teachers = getTeachers();
    const subjects = getSubjects();
    const rooms = getRooms();
    const classes = getClasses();

    const teacher = teachers.find((t) => t.name === newLesson.teacher);
    const subject = subjects.find((s) => s.name === newLesson.subject);
    const room = rooms.find((r) => r.name === newLesson.room);
    const cls = classes.find((c) => c.name === newLesson.class);

    if (!teacher || !subject || !room || !cls) {
      toast.error('Please fill all fields');
      return;
    }

    const newSlot: TimetableSlot = {
      id: `slot_${Date.now()}`,
      classId: cls.id,
      className: cls.name,
      subjectId: subject.id,
      subjectName: subject.name,
      teacherId: teacher.id,
      teacherName: teacher.name,
      roomId: room.id,
      roomName: room.name,
      day: newLesson.day,
      period: newLesson.period,
    };

    setTimetable([...timetable, newSlot]);
    addToHistory([...timetable, newSlot]);
    setIsAddDialogOpen(false);
    setNewLesson({ day: 'Monday', period: 1, class: '', subject: '', teacher: '', room: '' });
    toast.success('Lesson added');
  };

  const getSlotsForItem = (itemId: string) => {
    if (view === 'class') {
      return timetable.filter((s) => s.classId === itemId || s.className === itemId);
    } else if (view === 'teacher') {
      return timetable.filter((s) => s.teacherId === itemId || s.teacherName === itemId);
    } else {
      return timetable.filter((s) => s.roomId === itemId || s.roomName === itemId);
    }
  };

  const getConflictsForSlot = (slotId: string) => {
    return conflicts.filter((c) => c.slotIds.includes(slotId));
  };

  const buildGridData = () => {
    const grid: Record<string, Record<number, TimetableSlot | null>> = {};
    DAYS.forEach((day) => {
      grid[day] = {};
      PERIODS.forEach((period) => {
        grid[day][period] = null;
      });
    });

    getSlotsForItem(selectedItem).forEach((slot) => {
      if (slot.day && grid[slot.day] && slot.period !== undefined) {
        grid[slot.day][slot.period] = slot;
      }
    });

    return grid;
  };

  const availableItems = Array.from(
    new Set(
      timetable.map((s) =>
        view === 'class' ? s.className : view === 'teacher' ? s.teacherName : s.roomName
      )
    )
  );

  useEffect(() => {
    if (availableItems.length > 0 && !selectedItem) {
      setSelectedItem(availableItems[0]);
    }
  }, [availableItems, selectedItem]);

  const gridData = buildGridData();
  const teachers = getTeachers();
  const subjects = getSubjects();
  const rooms = getRooms();
  const classes = getClasses();

  // If no timetable data, show message
  if (timetable.length === 0) {
    return (
      <div>
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Timetable Editor</CardTitle>
            <CardDescription>No timetable data available</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">You need to generate a timetable first.</p>
              <Button onClick={() => window.location.href = '/generate'}>
                Go to Generate Timetable
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <div>
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Timetable Editor</CardTitle>
                <CardDescription>Drag lessons to rearrange, click to edit, lock to freeze</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button onClick={handleUndo} disabled={!canUndo} variant="outline" size="sm">
                  <Undo2 className="mr-2 h-4 w-4" />
                  Undo
                </Button>
                <Button onClick={handleRedo} disabled={!canRedo} variant="outline" size="sm">
                  <Redo2 className="mr-2 h-4 w-4" />
                  Redo
                </Button>
                <Button onClick={loadTimetable} variant="outline" size="sm">
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Refresh
                </Button>
                <Button onClick={() => setIsAddDialogOpen(true)} size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Lesson
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 mb-4">
              <Select value={view} onValueChange={setView}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="class">By Class</SelectItem>
                  <SelectItem value="teacher">By Teacher</SelectItem>
                  <SelectItem value="room">By Room</SelectItem>
                </SelectContent>
              </Select>
              <Select value={selectedItem} onValueChange={setSelectedItem}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableItems.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="border border-border bg-muted p-3 text-left font-medium sticky left-0 z-10">
                      Period
                    </th>
                    {DAYS.map((day) => (
                      <th className="border border-border bg-muted p-3 text-left font-medium" key={day}>
                        {day}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {PERIODS.map((period) => (
                    <tr key={period}>
                      <td className="border border-border p-3 font-medium bg-muted sticky left-0">
                        {period}
                      </td>
                      {DAYS.map((day) => {
                        const slot = gridData[day]?.[period];
                        const slotConflicts = slot ? getConflictsForSlot(slot.id) : [];
                        const isLocked = slot && lockedSlots.has(slot.id);

                        return (
                          <DropZone
                            key={`${day}-${period}`}
                            day={day}
                            period={period}
                            slot={slot}
                            conflicts={slotConflicts}
                            isLocked={!!isLocked}
                            onClick={() => slot && handleEditSlot(slot)}
                            onLock={() => slot && toggleLock(slot.id)}
                          />
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Add Lesson Dialog */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Lesson</DialogTitle>
              <DialogDescription>Create a new lesson in the timetable</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Day</Label>
                  <Select value={newLesson.day} onValueChange={(v) => setNewLesson({ ...newLesson, day: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DAYS.map((d) => (
                        <SelectItem key={d} value={d}>{d}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Period</Label>
                  <Select value={newLesson.period.toString()} onValueChange={(v) => setNewLesson({ ...newLesson, period: parseInt(v) })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PERIODS.map((p) => (
                        <SelectItem key={p} value={p.toString()}>{p}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Class</Label>
                <Select value={newLesson.class} onValueChange={(v) => setNewLesson({ ...newLesson, class: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map((c) => (
                      <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Subject</Label>
                <Select value={newLesson.subject} onValueChange={(v) => setNewLesson({ ...newLesson, subject: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map((s) => (
                      <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Teacher</Label>
                <Select value={newLesson.teacher} onValueChange={(v) => setNewLesson({ ...newLesson, teacher: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select teacher" />
                  </SelectTrigger>
                  <SelectContent>
                    {teachers.map((t) => (
                      <SelectItem key={t.id} value={t.name}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Room</Label>
                <Select value={newLesson.room} onValueChange={(v) => setNewLesson({ ...newLesson, room: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select room" />
                  </SelectTrigger>
                  <SelectContent>
                    {rooms.map((r) => (
                      <SelectItem key={r.id} value={r.name}>{r.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddLesson}>
                Add Lesson
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Lesson Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Lesson</DialogTitle>
              <DialogDescription>Modify lesson details</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Day</Label>
                  <Select value={newLesson.day} onValueChange={(v) => setNewLesson({ ...newLesson, day: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DAYS.map((d) => (
                        <SelectItem key={d} value={d}>{d}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Period</Label>
                  <Select value={newLesson.period.toString()} onValueChange={(v) => setNewLesson({ ...newLesson, period: parseInt(v) })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PERIODS.map((p) => (
                        <SelectItem key={p} value={p.toString()}>{p}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Class</Label>
                <Select value={newLesson.class} onValueChange={(v) => setNewLesson({ ...newLesson, class: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map((c) => (
                      <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Subject</Label>
                <Select value={newLesson.subject} onValueChange={(v) => setNewLesson({ ...newLesson, subject: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map((s) => (
                      <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Teacher</Label>
                <Select value={newLesson.teacher} onValueChange={(v) => setNewLesson({ ...newLesson, teacher: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {teachers.map((t) => (
                      <SelectItem key={t.id} value={t.name}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Room</Label>
                <Select value={newLesson.room} onValueChange={(v) => setNewLesson({ ...newLesson, room: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {rooms.map((r) => (
                      <SelectItem key={r.id} value={r.name}>{r.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveEdit}>
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DndContext>
  );
};

// Debounce utility
function debounce<T extends (...args: any[]) => any>(func: T, wait: number): T {
  let timeout: NodeJS.Timeout | null = null;
  return ((...args: any[]) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  }) as T;
}

export default Timetable;

