import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Download } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Timetable = () => {
  const navigate = useNavigate();
  const [view, setView] = useState("class");
  const [selectedItem, setSelectedItem] = useState("10A");

  const periods = ["1", "2", "3", "4", "Break", "5", "6", "7"];
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

  const sampleData: Record<string, Record<string, string>> = {
    "Monday": { "1": "Math - J.Smith - R101", "2": "English - M.Jones - R102", "3": "Physics - J.Smith - Lab A", "4": "History - T.Brown - R103", "5": "PE - S.Davis - Gym", "6": "Chemistry - K.Wilson - Lab B", "7": "Art - L.Miller - Studio" },
    "Tuesday": { "1": "English - M.Jones - R102", "2": "Math - J.Smith - R101", "3": "Biology - A.Taylor - Lab C", "4": "Geography - R.White - R104", "5": "Music - D.Clark - Music Room", "6": "Math - J.Smith - R101", "7": "English - M.Jones - R102" },
    "Wednesday": { "1": "Physics - J.Smith - Lab A", "2": "Chemistry - K.Wilson - Lab B", "3": "Math - J.Smith - R101", "4": "English - M.Jones - R102", "5": "History - T.Brown - R103", "6": "PE - S.Davis - Gym", "7": "Art - L.Miller - Studio" },
    "Thursday": { "1": "Math - J.Smith - R101", "2": "Biology - A.Taylor - Lab C", "3": "English - M.Jones - R102", "4": "Physics - J.Smith - Lab A", "5": "Geography - R.White - R104", "6": "Chemistry - K.Wilson - Lab B", "7": "Music - D.Clark - Music Room" },
    "Friday": { "1": "English - M.Jones - R102", "2": "History - T.Brown - R103", "3": "Math - J.Smith - R101", "4": "PE - S.Davis - Gym", "5": "Biology - A.Taylor - Lab C", "6": "Art - L.Miller - Studio", "7": "Physics - J.Smith - Lab A" }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-foreground">View Timetable</h1>
              <p className="text-sm text-muted-foreground">View and manually adjust schedule</p>
            </div>
          </div>
          <Button onClick={() => navigate("/export")}>
            <Download className="mr-2 h-4 w-4" /> Export
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <CardTitle>Timetable View</CardTitle>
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
                  <SelectItem value="10A">Class 10A</SelectItem>
                  <SelectItem value="10B">Class 10B</SelectItem>
                  <SelectItem value="11A">Class 11A</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="border border-border bg-muted p-3 text-left font-medium">Period</th>
                    {days.map(day => (
                      <th key={day} className="border border-border bg-muted p-3 text-left font-medium">{day}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {periods.map((period) => (
                    <tr key={period}>
                      <td className="border border-border p-3 font-medium bg-muted">{period}</td>
                      {period === "Break" ? (
                        <td colSpan={5} className="border border-border p-3 text-center bg-accent/20 font-medium">Break</td>
                      ) : (
                        days.map(day => (
                          <td key={day} className="border border-border p-3 hover:bg-accent/50 cursor-pointer transition-colors">
                            <div className="text-sm">
                              {sampleData[day]?.[period] || "-"}
                            </div>
                          </td>
                        ))
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Timetable;
