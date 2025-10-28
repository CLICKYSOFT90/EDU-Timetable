import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { 
  getTeachingWorkload, 
  addTeachingWorkload, 
  deleteTeachingWorkload, 
  updateTeachingWorkload,
  getClasses,
  type TeachingWorkload 
} from "@/lib/dataStorage";

interface WorkloadForm {
  teacherName: string;
  subjectAssignments: { [classId: string]: boolean };
}

const TeachingWorkloadPage = () => {
  const navigate = useNavigate();
  const [workload, setWorkload] = useState<TeachingWorkload[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [newWorkload, setNewWorkload] = useState<WorkloadForm>({ 
    teacherName: "", 
    subjectAssignments: {} 
  });

  useEffect(() => {
    // Load data from storage when component mounts
    setWorkload(getTeachingWorkload());
    const classData = getClasses();
    setClasses(classData);
    
    // Initialize assignments for new workload
    const initialAssignments: { [classId: string]: boolean } = {};
    classData.forEach(cls => {
      initialAssignments[cls.id] = false;
    });
    setNewWorkload(prev => ({ ...prev, subjectAssignments: initialAssignments }));
  }, []);

  const handleAddWorkload = () => {
    if (!newWorkload.teacherName) {
      toast.error("Please enter teacher name");
      return;
    }
    
    const totalLessons = Object.values(newWorkload.subjectAssignments).filter(Boolean).length;
    
    const workloadData = addTeachingWorkload({
      teacherName: newWorkload.teacherName,
      subjectAssignments: newWorkload.subjectAssignments,
      totalLessons,
      daysOff: 0
    });
    
    setWorkload(getTeachingWorkload()); // Refresh from storage
    
    // Reset form
    const resetAssignments: { [classId: string]: boolean } = {};
    classes.forEach(cls => {
      resetAssignments[cls.id] = false;
    });
    setNewWorkload({ teacherName: "", subjectAssignments: resetAssignments });
    setIsOpen(false);
    toast.success("Teaching workload added successfully");
  };

  const handleDeleteWorkload = (id: string) => {
    deleteTeachingWorkload(id);
    setWorkload(getTeachingWorkload()); // Refresh from storage
    toast.success("Teaching workload removed");
  };

  const toggleAssignment = (workloadId: string, classId: string) => {
    const workloadItem = workload.find(w => w.id === workloadId);
    if (!workloadItem) return;

    const newAssignments = {
      ...workloadItem.subjectAssignments,
      [classId]: !workloadItem.subjectAssignments[classId]
    };

    const totalLessons = Object.values(newAssignments).filter(Boolean).length;

    updateTeachingWorkload(workloadId, {
      subjectAssignments: newAssignments,
      totalLessons
    });

    setWorkload(getTeachingWorkload()); // Refresh from storage
  };

  const handleNewWorkloadAssignmentChange = (classId: string) => {
    setNewWorkload(prev => ({
      ...prev,
      subjectAssignments: {
        ...prev.subjectAssignments,
        [classId]: !prev.subjectAssignments[classId]
      }
    }));
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Teaching Workload</h1>
            <p className="text-sm text-muted-foreground">Manage subject assignments across classes</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Teaching Workload Matrix</CardTitle>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="mr-2 h-4 w-4" /> Add Teacher</Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl">
                <DialogHeader>
                  <DialogTitle>Add New Teacher Workload</DialogTitle>
                  <DialogDescription>Assign classes to teacher</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div>
                    <Label htmlFor="teacherName">Teacher Name *</Label>
                    <Input 
                      id="teacherName" 
                      placeholder="Enter teacher name" 
                      value={newWorkload.teacherName} 
                      onChange={(e) => setNewWorkload({...newWorkload, teacherName: e.target.value})} 
                    />
                  </div>
                  <div>
                    <Label>Class Assignments</Label>
                    <div className="grid grid-cols-4 gap-4 mt-2">
                      {classes.map((cls) => (
                        <div key={cls.id} className="flex items-center space-x-2">
                          <Checkbox 
                            id={`class-${cls.id}`}
                            checked={newWorkload.subjectAssignments[cls.id] || false}
                            onCheckedChange={() => handleNewWorkloadAssignmentChange(cls.id)}
                          />
                          <label htmlFor={`class-${cls.id}`} className="text-sm cursor-pointer">
                            {cls.name}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                  <Button onClick={handleAddWorkload}>Add Teacher</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-32">Teacher Name</TableHead>
                    <TableHead className="text-center">Subject</TableHead>
                    {classes.map((cls) => (
                      <TableHead key={cls.id} className="text-center min-w-12">
                        {cls.name}
                      </TableHead>
                    ))}
                    <TableHead className="text-center">Total</TableHead>
                    <TableHead className="text-center">Days off</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {workload.map((teacher) => (
                    <TableRow key={teacher.id}>
                      <TableCell className="font-medium">{teacher.teacherName}</TableCell>
                      <TableCell className="text-center">-</TableCell>
                      {classes.map((cls) => (
                        <TableCell key={cls.id} className="text-center">
                          <Checkbox
                            checked={teacher.subjectAssignments[cls.id] || false}
                            onCheckedChange={() => toggleAssignment(teacher.id, cls.id)}
                          />
                        </TableCell>
                      ))}
                      <TableCell className="text-center font-medium">
                        {teacher.totalLessons}
                      </TableCell>
                      <TableCell className="text-center">
                        {teacher.daysOff}
                      </TableCell>
                      <TableCell>
                        {teacher.teacherName !== "Total" && (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleDeleteWorkload(teacher.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default TeachingWorkloadPage;