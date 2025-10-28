import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

interface Room {
  id: string;
  name: string;
  building: string;
  capacity: number;
  type: string;
}

const Rooms = () => {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState<Room[]>([
    { id: "1", name: "Room 101", building: "Main Building", capacity: 30, type: "Classroom" },
    { id: "2", name: "Lab A", building: "Science Building", capacity: 24, type: "Laboratory" }
  ]);
  const [isOpen, setIsOpen] = useState(false);
  const [newRoom, setNewRoom] = useState({ name: "", building: "", capacity: 30, type: "" });

  const addRoom = () => {
    if (!newRoom.name || !newRoom.building) {
      toast.error("Please fill in all required fields");
      return;
    }
    setRooms([...rooms, { ...newRoom, id: Date.now().toString() }]);
    setNewRoom({ name: "", building: "", capacity: 30, type: "" });
    setIsOpen(false);
    toast.success("Room added successfully");
  };

  const deleteRoom = (id: string) => {
    setRooms(rooms.filter(r => r.id !== id));
    toast.success("Room removed");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Rooms & Buildings</h1>
            <p className="text-sm text-muted-foreground">Configure classroom locations and capacity</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Rooms List</CardTitle>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="mr-2 h-4 w-4" /> Add Room</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Room</DialogTitle>
                  <DialogDescription>Enter room details and location</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">Room Name *</Label>
                      <Input id="name" placeholder="e.g., Room 101" value={newRoom.name} onChange={(e) => setNewRoom({...newRoom, name: e.target.value})} />
                    </div>
                    <div>
                      <Label htmlFor="building">Building *</Label>
                      <Input id="building" placeholder="e.g., Main Building" value={newRoom.building} onChange={(e) => setNewRoom({...newRoom, building: e.target.value})} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="capacity">Capacity</Label>
                      <Input id="capacity" type="number" value={newRoom.capacity} onChange={(e) => setNewRoom({...newRoom, capacity: parseInt(e.target.value)})} />
                    </div>
                    <div>
                      <Label htmlFor="type">Room Type</Label>
                      <Input id="type" placeholder="e.g., Classroom, Lab" value={newRoom.type} onChange={(e) => setNewRoom({...newRoom, type: e.target.value})} />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                  <Button onClick={addRoom}>Add Room</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Room Name</TableHead>
                  <TableHead>Building</TableHead>
                  <TableHead>Capacity</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rooms.map((room) => (
                  <TableRow key={room.id}>
                    <TableCell className="font-medium">{room.name}</TableCell>
                    <TableCell>{room.building}</TableCell>
                    <TableCell>{room.capacity}</TableCell>
                    <TableCell>{room.type}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" onClick={() => deleteRoom(room.id)}>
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

export default Rooms;
