import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Lock, Unlock, AlertCircle, RefreshCw } from 'lucide-react';
import { getLatestVersion } from '@/lib/versionManager';
import { type TimetableSlot, type Conflict } from '@/lib/timetableGenerator';
import { toast } from 'sonner';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const PERIODS = [1, 2, 3, 4, 5, 6, 7];

export const Timetable = () => {
  const [view, setView] = useState('class');
  const [selectedItem, setSelectedItem] = useState('');
  const [timetable, setTimetable] = useState<TimetableSlot[]>([]);
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [lockedSlots, setLockedSlots] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadTimetable();
  }, []);

  const loadTimetable = () => {
    const version = getLatestVersion();
    if (version) {
      setTimetable(version.timetable);
      setConflicts(version.conflicts);
      setLockedSlots(new Set(version.lockedSlots || []));
    }
  };

  const toggleLock = (slotId: string) => {
    const newLocked = new Set(lockedSlots);
    if (newLocked.has(slotId)) {
      newLocked.delete(slotId);
      toast.success('Slot unlocked');
    } else {
      newLocked.add(slotId);
      toast.success('Slot locked - will be preserved in next generation');
    }
    setLockedSlots(newLocked);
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
  const itemConflicts = conflicts.filter((c) =>
    getSlotsForItem(selectedItem).some((s) => c.slotIds.includes(s.id))
  );

  return (
    <div>
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Timetable View</CardTitle>
            <div className="flex items-center gap-2">
              <Button onClick={loadTimetable} variant="outline" size="sm">
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh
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

          {itemConflicts.length > 0 && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>{itemConflicts.length} conflicts detected</strong>
                {itemConflicts.map((c) => c.message).join('; ')}
              </AlertDescription>
            </Alert>
          )}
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
                      const hasConflict = slotConflicts.length > 0;

                      return (
                        <td
                          key={`${day}-${period}`}
                          className={`border border-border p-3 cursor-pointer transition-colors ${
                            hasConflict ? 'bg-red-100 hover:bg-red-200' : 'hover:bg-accent/50'
                          } ${isLocked ? 'ring-2 ring-blue-500' : ''}`}
                        >
                          {slot ? (
                            <div className="space-y-1">
                              <div className="text-sm font-medium">
                                {slot.subjectName} ({slot.className})
                              </div>
                              {view === 'class' && (
                                <div className="text-xs text-muted-foreground">
                                  {slot.teacherName} - {slot.roomName}
                                </div>
                              )}
                              {view === 'teacher' && (
                                <div className="text-xs text-muted-foreground">
                                  {slot.className} - {slot.roomName}
                                </div>
                              )}
                              {view === 'room' && (
                                <div className="text-xs text-muted-foreground">
                                  {slot.className} - {slot.teacherName}
                                </div>
                              )}
                              <div className="flex items-center gap-1 mt-1">
                                {isLocked && <Badge variant="outline">Locked</Badge>}
                                {hasConflict && <Badge variant="destructive">Conflict</Badge>}
                              </div>
                            </div>
                          ) : (
                            <div className="text-muted-foreground text-sm">-</div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Period Locking</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Lock specific periods to preserve them when generating new versions. Click on a cell and use the lock button.
          </p>
          <div className="text-sm">
            <strong>Locked slots:</strong> {lockedSlots.size} / {timetable.length}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Timetable;

