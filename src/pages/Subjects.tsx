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
import { getSubjects, addSubject, deleteSubject as removeSubject, type Subject } from "@/lib/dataStorage";

interface SubjectForm {
  name: string;
  lessonsPerWeek: number;
  complexity: string;
  easy: boolean;
  autoSplitting: boolean;
}

const Subjects = () => {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [newSubject, setNewSubject] = useState<SubjectForm>({ name: "", lessonsPerWeek: 1, complexity: "1-5", easy: false, autoSplitting: false });

  useEffect(() => {
    // Load subjects from storage when component mounts
    setSubjects(getSubjects());
  }, []);

  const handleAddSubject = () => {
    if (!newSubject.name) {
      toast.error("Please enter subject name");
      return;
    }
    const subject = addSubject({
      name: newSubject.name,
      lessonsPerWeek: newSubject.lessonsPerWeek,
      duration: 45, // default duration
      teachers: [], // empty initially
      complexity: newSubject.complexity,
      limit: newSubject.lessonsPerWeek, // limit equals lessons per week
      easy: newSubject.easy,
      autoSplitting: newSubject.autoSplitting,
      restrictions: "" // empty initially
    });
    setSubjects(getSubjects()); // Refresh from storage
    setNewSubject({ name: "", lessonsPerWeek: 1, complexity: "1-5", easy: false, autoSplitting: false });
    setIsOpen(false);
    toast.success("Subject added successfully");
  };

  const handleDeleteSubject = (id: string) => {
    removeSubject(id);
    setSubjects(getSubjects()); // Refresh from storage
    toast.success("Subject removed");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Subjects</h1>
            <p className="text-sm text-muted-foreground">Define subjects and lesson requirements</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Subjects List</CardTitle>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="mr-2 h-4 w-4" /> Add Subject</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Subject</DialogTitle>
                  <DialogDescription>Enter subject details and scheduling preferences</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div>
                    <Label htmlFor="name">Subject Name *</Label>
                    <Input id="name" placeholder="e.g., Mathematics, Алгебра" value={newSubject.name} onChange={(e) => setNewSubject({...newSubject, name: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="lessons">Lessons per Week (Limit)</Label>
                      <Input id="lessons" type="number" min="1" max="10" value={newSubject.lessonsPerWeek} onChange={(e) => setNewSubject({...newSubject, lessonsPerWeek: parseInt(e.target.value) || 1})} />
                    </div>
                    <div>
                      <Label htmlFor="complexity">Complexity Range</Label>
                      <Input id="complexity" placeholder="e.g., 7-10, 4, 1-3" value={newSubject.complexity} onChange={(e) => setNewSubject({...newSubject, complexity: e.target.value})} />
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="easy" checked={newSubject.easy} onChange={(e) => setNewSubject({...newSubject, easy: e.target.checked})} className="h-4 w-4" />
                      <Label htmlFor="easy">Easy</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="autoSplitting" checked={newSubject.autoSplitting} onChange={(e) => setNewSubject({...newSubject, autoSplitting: e.target.checked})} className="h-4 w-4" />
                      <Label htmlFor="autoSplitting">Auto-splitting</Label>
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                  <Button onClick={handleAddSubject}>Add Subject</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Subjects</TableHead>
                  <TableHead>Limit</TableHead>
                  <TableHead>Complexity</TableHead>
                  <TableHead>Easy</TableHead>
                  <TableHead>Auto-splitting</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subjects.map((subject) => (
                  <TableRow key={subject.id}>
                    <TableCell className="font-medium">{subject.name}</TableCell>
                    <TableCell>{subject.limit || subject.lessonsPerWeek}</TableCell>
                    <TableCell>{subject.complexity || ""}</TableCell>
                    <TableCell>{subject.easy ? "✓" : ""}</TableCell>
                    <TableCell>{subject.autoSplitting ? "✓" : ""}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteSubject(subject.id)}>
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

export default Subjects;
