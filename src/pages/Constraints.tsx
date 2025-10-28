import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";

const Constraints = () => {
  const navigate = useNavigate();
  const [config, setConfig] = useState({
    weekDays: "5",
    periodsPerDay: "7",
    minimizeGaps: true,
    balanceWorkload: true,
    sameGradePerDay: true,
    maxSubjectPerDay: "2",
  });

  const saveConstraints = () => {
    toast.success("Constraints saved successfully");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Scheduling Constraints</h1>
            <p className="text-sm text-muted-foreground">Configure rules and optimization preferences</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Time Grid Configuration</CardTitle>
              <CardDescription>Define basic scheduling parameters</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="weekDays">School Week</Label>
                  <Select value={config.weekDays} onValueChange={(v) => setConfig({...config, weekDays: v})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5-Day Week</SelectItem>
                      <SelectItem value="6">6-Day Week</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="periods">Periods per Day</Label>
                  <Select value={config.periodsPerDay} onValueChange={(v) => setConfig({...config, periodsPerDay: v})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="6">6 Periods</SelectItem>
                      <SelectItem value="7">7 Periods</SelectItem>
                      <SelectItem value="8">8 Periods</SelectItem>
                      <SelectItem value="9">9 Periods</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Optimization Rules</CardTitle>
              <CardDescription>Algorithm preferences for automatic scheduling</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="flex items-center space-x-2">
                <Checkbox id="gaps" checked={config.minimizeGaps} onCheckedChange={(checked) => setConfig({...config, minimizeGaps: checked as boolean})} />
                <label htmlFor="gaps" className="text-sm cursor-pointer">Minimize teacher gaps (idle periods)</label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="workload" checked={config.balanceWorkload} onCheckedChange={(checked) => setConfig({...config, balanceWorkload: checked as boolean})} />
                <label htmlFor="workload" className="text-sm cursor-pointer">Balance daily workload across teachers</label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="grade" checked={config.sameGradePerDay} onCheckedChange={(checked) => setConfig({...config, sameGradePerDay: checked as boolean})} />
                <label htmlFor="grade" className="text-sm cursor-pointer">Keep teacher in same grade level per day</label>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Subject Constraints</CardTitle>
              <CardDescription>Rules for subject distribution</CardDescription>
            </CardHeader>
            <CardContent>
              <div>
                <Label htmlFor="maxSubject">Maximum Same Subject per Day</Label>
                <Select value={config.maxSubjectPerDay} onValueChange={(v) => setConfig({...config, maxSubjectPerDay: v})}>
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 Lesson</SelectItem>
                    <SelectItem value="2">2 Lessons</SelectItem>
                    <SelectItem value="3">3 Lessons</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button onClick={saveConstraints} size="lg">Save Constraints</Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Constraints;
