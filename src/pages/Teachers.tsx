import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import { getTeachers, addTeacher, deleteTeacher as removeTeacher, type Teacher } from "@/lib/dataStorage";

const Teachers = () => {
  const navigate = useNavigate();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [newTeacher, setNewTeacher] = useState({ name: "", subjects: "", maxDaily: 6, maxWeekly: 24, buildings: "", daysOff: [] as string[] });

  const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  useEffect(() => {
    // Load teachers from storage when component mounts
    setTeachers(getTeachers());
  }, []);

  const handleAddTeacher = () => {
    if (!newTeacher.name || !newTeacher.subjects) {
      toast.error("Please fill in all required fields");
      return;
    }
    const teacher = addTeacher(newTeacher);
    setTeachers(getTeachers()); // Refresh from storage
    setNewTeacher({ name: "", subjects: "", maxDaily: 6, maxWeekly: 24, buildings: "", daysOff: [] });
    setIsOpen(false);
    toast.success("Teacher added successfully");
  };

  const handleDeleteTeacher = (id: string) => {
    removeTeacher(id);
    setTeachers(getTeachers()); // Refresh from storage
    toast.success("Teacher removed");
  };

  const toggleDayOff = (day: string) => {
    const current = newTeacher.daysOff;
    setNewTeacher({
      ...newTeacher,
      daysOff: current.includes(day) ? current.filter(d => d !== day) : [...current, day]
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Teachers Management</h1>
            <p className="text-sm text-muted-foreground">Configure teacher profiles and availability</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Teachers List</CardTitle>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="mr-2 h-4 w-4" /> Add Teacher</Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Teacher</DialogTitle>
                  <DialogDescription>Enter teacher details and availability constraints</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">Name *</Label>
                      <Input id="name" value={newTeacher.name} onChange={(e) => setNewTeacher({...newTeacher, name: e.target.value})} />
                    </div>
                    <div>
                      <Label htmlFor="subjects">Subjects (comma-separated) *</Label>
                      <Input id="subjects" value={newTeacher.subjects} onChange={(e) => setNewTeacher({...newTeacher, subjects: e.target.value})} />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="maxDaily">Max Lessons/Day</Label>
                      <Input id="maxDaily" type="number" value={newTeacher.maxDaily} onChange={(e) => setNewTeacher({...newTeacher, maxDaily: parseInt(e.target.value)})} />
                    </div>
                    <div>
                      <Label htmlFor="maxWeekly">Max Lessons/Week</Label>
                      <Input id="maxWeekly" type="number" value={newTeacher.maxWeekly} onChange={(e) => setNewTeacher({...newTeacher, maxWeekly: parseInt(e.target.value)})} />
                    </div>
                    <div>
                      <Label htmlFor="buildings">Buildings</Label>
                      <Input id="buildings" value={newTeacher.buildings} onChange={(e) => setNewTeacher({...newTeacher, buildings: e.target.value})} />
                    </div>
                  </div>
                  <div>
                    <Label>Days Off</Label>
                    <div className="grid grid-cols-3 gap-2 mt-2">
                      {weekDays.map(day => (
                        <div key={day} className="flex items-center space-x-2">
                          <Checkbox id={day} checked={newTeacher.daysOff.includes(day)} onCheckedChange={() => toggleDayOff(day)} />
                          <label htmlFor={day} className="text-sm cursor-pointer">{day}</label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                  <Button onClick={handleAddTeacher}>Add Teacher</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Subjects</TableHead>
                  <TableHead>Max Daily</TableHead>
                  <TableHead>Max Weekly</TableHead>
                  <TableHead>Buildings</TableHead>
                  <TableHead>Days Off</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teachers.map((teacher) => (
                  <TableRow key={teacher.id}>
                    <TableCell className="font-medium">{teacher.name}</TableCell>
                    <TableCell>{teacher.subjects}</TableCell>
                    <TableCell>{teacher.maxDaily}</TableCell>
                    <TableCell>{teacher.maxWeekly}</TableCell>
                    <TableCell>{teacher.buildings}</TableCell>
                    <TableCell>{teacher.daysOff.join(", ") || "None"}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteTeacher(teacher.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Teachers;
