import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, FileSpreadsheet, Globe, Monitor } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const Export = () => {
  const navigate = useNavigate();

  const exportToExcel = () => {
    toast.success("Timetable exported to Excel successfully!");
  };

  const publishToWeb = () => {
    toast.success("Timetable published to web portal!");
  };

  const displayOnKiosk = () => {
    toast.success("Timetable configured for kiosk display!");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Export & Publish</h1>
            <p className="text-sm text-muted-foreground">Share your timetable</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <FileSpreadsheet className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <CardTitle>Export to Excel</CardTitle>
                  <CardDescription>Download timetable as Excel spreadsheet</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Generate Excel files for classes, teachers, and rooms. Compatible with Microsoft Excel and OpenOffice Calc.</p>
                <Button onClick={exportToExcel}>
                  <FileSpreadsheet className="mr-2 h-4 w-4" />
                  Export to Excel
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Globe className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <CardTitle>Publish to Web</CardTitle>
                  <CardDescription>Make timetable accessible online</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Publish to web portal for students, teachers, and parents to access from any device.</p>
                <Button onClick={publishToWeb}>
                  <Globe className="mr-2 h-4 w-4" />
                  Publish to Web
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Monitor className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <CardTitle>Display on Kiosk/LCD</CardTitle>
                  <CardDescription>Show timetable on digital displays</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Configure display for lobby terminals, building displays, and information kiosks.</p>
                <Button onClick={displayOnKiosk}>
                  <Monitor className="mr-2 h-4 w-4" />
                  Configure Display
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Export;
