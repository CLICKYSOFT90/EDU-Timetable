import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getClasses, addClass, deleteClass as removeClass, type Class } from "@/lib/dataStorage";

interface ClassForm {
  name: string;
  students: number;
  allowedStartPeriod: number;
}

const Classes = () => {
  const navigate = useNavigate();
  const [classes, setClasses] = useState<Class[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [newClass, setNewClass] = useState<ClassForm>({ name: "", students: 0, allowedStartPeriod: 1 });

  useEffect(() => {
    // Load classes from storage when component mounts
    setClasses(getClasses());
  }, []);

  const handleAddClass = () => {
    if (!newClass.name) {
      toast.error("Please fill in class name");
      return;
    }
    const classData = addClass({
      name: newClass.name,
      students: newClass.students,
      subjects: [], // empty initially
      allowedStartPeriod: newClass.allowedStartPeriod
    });
    setClasses(getClasses()); // Refresh from storage
    setNewClass({ name: "", students: 0, allowedStartPeriod: 1 });
    setIsOpen(false);
    toast.success("Class added successfully");
  };

  const handleDeleteClass = (id: string) => {
    removeClass(id);
    setClasses(getClasses()); // Refresh from storage
    toast.success("Class removed");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Classes & Groups</h1>
            <p className="text-sm text-muted-foreground">Define classes and group configurations</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Classes List</CardTitle>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="mr-2 h-4 w-4" /> Add Class</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Class</DialogTitle>
                  <DialogDescription>Enter class details and group split configuration</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">Class Name *</Label>
                      <Input id="name" placeholder="e.g., 5a, 10A" value={newClass.name} onChange={(e) => setNewClass({...newClass, name: e.target.value})} />
                    </div>
                    <div>
                      <Label htmlFor="students">Number of Students</Label>
                      <Input id="students" type="number" value={newClass.students} onChange={(e) => setNewClass({...newClass, students: parseInt(e.target.value) || 0})} />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="allowedStart">Allowed Start Period</Label>
                    <Select value={newClass.allowedStartPeriod.toString()} onValueChange={(v) => setNewClass({...newClass, allowedStartPeriod: parseInt(v)})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">Period 1</SelectItem>
                        <SelectItem value="2">Period 2</SelectItem>
                        <SelectItem value="3">Period 3</SelectItem>
                        <SelectItem value="4">Period 4</SelectItem>
                        <SelectItem value="5">Period 5</SelectItem>
                        <SelectItem value="6">Period 6</SelectItem>
                        <SelectItem value="7">Period 7</SelectItem>
                        <SelectItem value="8">Period 8</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                  <Button onClick={handleAddClass}>Add Class</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name of Class</TableHead>
                  <TableHead>Number of Students</TableHead>
                  <TableHead>Allowed Start Period</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {classes.map((cls) => (
                  <TableRow key={cls.id}>
                    <TableCell className="font-medium">{cls.name}</TableCell>
                    <TableCell>{cls.students}</TableCell>
                    <TableCell>{cls.allowedStartPeriod || 1}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteClass(cls.id)}>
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

export default Classes;
