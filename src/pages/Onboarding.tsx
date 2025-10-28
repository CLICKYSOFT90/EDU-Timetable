import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { useStore } from '@/lib/store';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { addTeacher, addClass, addSubject, addRoom } from '@/lib/dataStorage';
import { CheckCircle2 } from 'lucide-react';

const TOTAL_STEPS = 6;

export const Onboarding = () => {
  const navigate = useNavigate();
  const { setSchoolData, setOnboardingComplete } = useStore();
  const [currentStep, setCurrentStep] = useState(1);

  // Step 1: School Details
  const [schoolName, setSchoolName] = useState('');
  const [shifts, setShifts] = useState<string[]>([]);
  const [workingDays, setWorkingDays] = useState<string[]>([]);

  // Step 2: Classes
  const [classes, setClasses] = useState<{ name: string; students: number }[]>([{ name: '', students: 0 }]);

  // Step 3: Teachers
  const [teachers, setTeachers] = useState<{ name: string; subject: string }[]>([{ name: '', subject: '' }]);

  // Step 4: Subjects
  const [subjects, setSubjects] = useState<{ name: string; lessons: number }[]>([{ name: '', lessons: 1 }]);

  // Step 5: Rooms
  const [rooms, setRooms] = useState<{ name: string; capacity: number; type: string }[]>([{ name: '', capacity: 0, type: 'Classroom' }]);

  const handleShiftsChange = (checked: boolean, shift: string) => {
    if (checked) {
      setShifts([...shifts, shift]);
    } else {
      setShifts(shifts.filter(s => s !== shift));
    }
  };

  const handleWorkingDaysChange = (checked: boolean, day: string) => {
    if (checked) {
      setWorkingDays([...workingDays, day]);
    } else {
      setWorkingDays(workingDays.filter(d => d !== day));
    }
  };

  const addNewClass = () => {
    setClasses([...classes, { name: '', students: 0 }]);
  };

  const addNewTeacher = () => {
    setTeachers([...teachers, { name: '', subject: '' }]);
  };

  const addNewSubject = () => {
    setSubjects([...subjects, { name: '', lessons: 1 }]);
  };

  const addNewRoom = () => {
    setRooms([...rooms, { name: '', capacity: 0, type: 'Classroom' }]);
  };

  const handleFinish = () => {
    if (!schoolName || shifts.length === 0 || workingDays.length === 0) {
      toast.error('Please complete all required fields');
      return;
    }

    // Save school') data
    setSchoolData({ name: schoolName, shifts, workingDays });
    setOnboardingComplete(true);

    // Save data to storage
    classes.forEach((cls) => {
      if (cls.name) {
        addClass({ name: cls.name, students: cls.students, subjects: [], allowedStartPeriod: 1 });
      }
    });

    teachers.forEach((teacher) => {
      if (teacher.name && teacher.subject) {
        addTeacher({
          name: teacher.name,
          subjects: teacher.subject,
          maxDaily: 6,
          maxWeekly: 30,
          buildings: 'Main Building',
          daysOff: [],
        });
      }
    });

    subjects.forEach((subject) => {
      if (subject.name) {
        addSubject({
          name: subject.name,
          lessonsPerWeek: subject.lessons,
          duration: 45,
          teachers: [],
        });
      }
    });

    rooms.forEach((room) => {
      if (room.name) {
        addRoom({
          name: room.name,
          capacity: room.capacity,
          type: room.type,
          building: 'Main Building',
          equipment: [],
        });
      }
    });

    toast.success('School setup completed successfully!');
    navigate('/dashboard');
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <Label htmlFor="schoolName">School Name *</Label>
              <Input
                id="schoolName"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="Enter school name"
                className="mt-2"
              />
            </div>

            <div>
              <Label>Shifts *</Label>
              <div className="mt-2 space-y-3">
                {['Morning', 'Afternoon', 'Evening'].map((shift) => (
                  <div key={shift} className="flex items-center space-x-2">
                    <Checkbox
                      id={shift}
                      checked={shifts.includes(shift)}
                      onCheckedChange={(checked) => handleShiftsChange(checked as boolean, shift)}
                    />
                    <Label htmlFor={shift} className="cursor-pointer">
                      {shift}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label>Working Days *</Label>
              <div className="mt-2 space-y-3">
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day) => (
                  <div key={day} className="flex items-center space-x-2">
                    <Checkbox
                      id={day}
                      checked={workingDays.includes(day)}
                      onCheckedChange={(checked) => handleWorkingDaysChange(checked as boolean, day)}
                    />
                    <Label htmlFor={day} className="cursor-pointer">
                      {day}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            {classes.map((cls, index) => (
              <div key={index} className="flex gap-3">
                <Input
                  placeholder="Class Name (e.g., 10A)"
                  value={cls.name}
                  onChange={(e) => {
                    const updated = [...classes];
                    updated[index].name = e.target.value;
                    setClasses(updated);
                  }}
                  className="flex-1"
                />
                <Input
                  type="number"
                  placeholder="Students"
                  value={cls.students || ''}
                  onChange={(e) => {
                    const updated = [...classes];
                    updated[index].students = parseInt(e.target.value) || 0;
                    setClasses(updated);
                  }}
                  className="w-32"
                />
              </div>
            ))}
            <Button onClick={addNewClass} variant="outline">
              + Add Class
            </Button>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            {teachers.map((teacher, index) => (
              <div key={index} className="flex gap-3">
                <Input
                  placeholder="Teacher Name"
                  value={teacher.name}
                  onChange={(e) => {
                    const updated = [...teachers];
                    updated[index].name = e.target.value;
                    setTeachers(updated);
                  }}
                  className="flex-1"
                />
                <Input
                  placeholder="Subject"
                  value={teacher.subject}
                  onChange={(e) => {
                    const updated = [...teachers];
                    updated[index].subject = e.target.value;
                    setTeachers(updated);
                  }}
                  className="flex-1"
                />
              </div>
            ))}
            <Button onClick={addNewTeacher} variant="outline">
              + Add Teacher
            </Button>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            {subjects.map((subject, index) => (
              <div key={index} className="flex gap-3">
                <Input
                  placeholder="Subject Name"
                  value={subject.name}
                  onChange={(e) => {
                    const updated = [...subjects];
                    updated[index].name = e.target.value;
                    setSubjects(updated);
                  }}
                  className="flex-1"
                />
                <Input
                  type="number"
                  placeholder="Lessons/Week"
                  value={subject.lessons || ''}
                  onChange={(e) => {
                    const updated = [...subjects];
                    updated[index].lessons = parseInt(e.target.value) || 1;
                    setSubjects(updated);
                  }}
                  className="w-32"
                />
              </div>
            ))}
            <Button onClick={addNewSubject} variant="outline">
              + Add Subject
            </Button>
          </div>
        );

      case 5:
        return (
          <div className="space-y-4">
            {rooms.map((room, index) => (
              <div key={index} className="flex gap-3">
                <Input
                  placeholder="Room Name"
                  value={room.name}
                  onChange={(e) => {
                    const updated = [...rooms];
                    updated[index].name = e.target.value;
                    setRooms(updated);
                  }}
                  className="flex-1"
                />
                <Input
                  type="number"
                  placeholder="Capacity"
                  value={room.capacity || ''}
                  onChange={(e) => {
                    const updated = [...rooms];
                    updated[index].capacity = parseInt(e.target.value) || 0;
                    setRooms(updated);
                  }}
                  className="w-32"
                />
                <Select
                  value={room.type}
                  onValueChange={(value) => {
                    const updated = [...rooms];
                    updated[index].type = value;
                    setRooms(updated);
                  }}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Classroom">Classroom</SelectItem>
                    <SelectItem value="Laboratory">Laboratory</SelectItem>
                    <SelectItem value="Gym">Gym</SelectItem>
                    <SelectItem value="Music">Music</SelectItem>
                    <SelectItem value="Computer">Computer Lab</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ))}
            <Button onClick={addNewRoom} variant="outline">
              + Add Room
            </Button>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Setup Complete!</h3>
              <p className="text-muted-foreground">
                You can now start creating your timetable.
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p>
                  <strong>School:</strong> {schoolName}
                </p>
                <p>
                  <strong>Classes:</strong> {classes.filter((c) => c.name).length}
                </p>
                <p>
                  <strong>Teachers:</strong> {teachers.filter((t) => t.name).length}
                </p>
                <p>
                  <strong>Subjects:</strong> {subjects.filter((s) => s.name).length}
                </p>
                <p>
                  <strong>Rooms:</strong> {rooms.filter((r) => r.name).length}
                </p>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>School Setup Wizard</CardTitle>
          <CardDescription>Configure your school timetable in a few simple steps</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Progress bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Step {currentStep} of {TOTAL_STEPS}</span>
              <span>{Math.round((currentStep / TOTAL_STEPS) * 100)}%</span>
            </div>
            <Progress value={(currentStep / TOTAL_STEPS) * 100} />
          </div>

          {/* Step indicators */}
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>School Info</span>
            <span>Classes</span>
            <span>Teachers</span>
            <span>Subjects</span>
            <span>Rooms</span>
            <span>Review</span>
          </div>

          {/* Step content */}
          <div className="min-h-[400px] py-6">
            {renderStep()}
          </div>

          {/* Navigation buttons */}
          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={() => setCurrentStep(currentStep - 1)}
              disabled={currentStep === 1}
            >
              Previous
            </Button>
            {currentStep < TOTAL_STEPS ? (
              <Button onClick={() => setCurrentStep(currentStep + 1)}>
                Next
              </Button>
            ) : (
              <Button onClick={handleFinish}>
                Finish Setup
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
