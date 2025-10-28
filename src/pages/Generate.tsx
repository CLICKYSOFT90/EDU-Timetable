import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Play, RotateCcw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const Generate = () => {
  const navigate = useNavigate();
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");

  const generateTimetable = () => {
    setIsGenerating(true);
    setProgress(0);
    setStatus("Initializing...");
    
    const steps = [
      { progress: 20, status: "Loading data and constraints..." },
      { progress: 40, status: "Allocating teachers to classes..." },
      { progress: 60, status: "Optimizing schedule gaps..." },
      { progress: 80, status: "Balancing workload..." },
      { progress: 100, status: "Finalizing timetable..." }
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < steps.length) {
        setProgress(steps[currentStep].progress);
        setStatus(steps[currentStep].status);
        currentStep++;
      } else {
        clearInterval(interval);
        setIsGenerating(false);
        toast.success("Timetable generated successfully!");
        setTimeout(() => navigate("/timetable"), 1000);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Generate Timetable</h1>
            <p className="text-sm text-muted-foreground">Auto-generate optimal schedule</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>Automatic Timetable Generation</CardTitle>
            <CardDescription>The system will generate an optimized timetable based on your configuration</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-muted rounded-lg">
                <div className="text-sm text-muted-foreground">Teachers</div>
                <div className="text-2xl font-bold">1</div>
              </div>
              <div className="p-4 bg-muted rounded-lg">
                <div className="text-sm text-muted-foreground">Classes</div>
                <div className="text-2xl font-bold">1</div>
              </div>
              <div className="p-4 bg-muted rounded-lg">
                <div className="text-sm text-muted-foreground">Rooms</div>
                <div className="text-2xl font-bold">2</div>
              </div>
              <div className="p-4 bg-muted rounded-lg">
                <div className="text-sm text-muted-foreground">Subjects</div>
                <div className="text-2xl font-bold">2</div>
              </div>
            </div>

            {isGenerating && (
              <div className="space-y-4">
                <Progress value={progress} className="h-2" />
                <p className="text-sm text-center text-muted-foreground">{status}</p>
              </div>
            )}

            <div className="flex gap-2 justify-center">
              <Button size="lg" onClick={generateTimetable} disabled={isGenerating}>
                {isGenerating ? (
                  <>
                    <RotateCcw className="mr-2 h-5 w-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-5 w-5" />
                    Generate Timetable
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Generate;
