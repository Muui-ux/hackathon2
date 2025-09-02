import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Shield, 
  Calendar as CalendarIcon, 
  MapPin, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Plus,
  Edit,
  Crown
} from "lucide-react";
import { format, differenceInDays, isPast, isFuture } from "date-fns";
import { generateKEPISchedule } from "@/lib/kepi-schedule";
import type { Vaccination, Child, User } from "@shared/schema";

interface VaccinationScheduleProps {
  child: Child;
  vaccinations: Vaccination[];
}

export default function VaccinationSchedule({ child, vaccinations }: VaccinationScheduleProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [editVaccineOpen, setEditVaccineOpen] = useState(false);
  const [addVaccineOpen, setAddVaccineOpen] = useState(false);
  const [selectedVaccination, setSelectedVaccination] = useState<Vaccination | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [vaccineForm, setVaccineForm] = useState({
    vaccineType: "",
    actualDate: "",
    hospital: "",
    notes: "",
    isCompleted: false
  });

  const typedUser = user as User;
  const birthDate = new Date(child.birthDate);
  const kepiSchedule = generateKEPISchedule(birthDate);

  // Create a combined schedule with KEPI and actual vaccinations
  const combinedSchedule = kepiSchedule.map(kepiVaccine => {
    const actualVaccination = vaccinations.find(v => 
      v.vaccineType.toLowerCase() === kepiVaccine.name.toLowerCase() ||
      v.vaccineType.toLowerCase().includes(kepiVaccine.name.toLowerCase()) ||
      kepiVaccine.name.toLowerCase().includes(v.vaccineType.toLowerCase())
    );

    return {
      ...kepiVaccine,
      actualVaccination,
      status: actualVaccination?.isCompleted ? 'completed' 
             : isPast(kepiVaccine.date) ? 'overdue' 
             : 'upcoming'
    };
  });

  const updateVaccinationMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      await apiRequest("PUT", `/api/vaccinations/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/children", child.id] });
      setEditVaccineOpen(false);
      setSelectedVaccination(null);
      toast({
        title: "Success",
        description: "Vaccination record updated successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update vaccination record.",
        variant: "destructive",
      });
    },
  });

  const createVaccinationMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/vaccinations", { ...data, childId: child.id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/children", child.id] });
      setAddVaccineOpen(false);
      setVaccineForm({
        vaccineType: "",
        actualDate: "",
        hospital: "",
        notes: "",
        isCompleted: false
      });
      setSelectedDate(undefined);
      toast({
        title: "Success",
        description: "Vaccination record added successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add vaccination record.",
        variant: "destructive",
      });
    },
  });

  const handleEditVaccination = (vaccination: Vaccination) => {
    setSelectedVaccination(vaccination);
    setVaccineForm({
      vaccineType: vaccination.vaccineType,
      actualDate: vaccination.actualDate || "",
      hospital: vaccination.hospital || "",
      notes: vaccination.notes || "",
      isCompleted: vaccination.isCompleted
    });
    if (vaccination.actualDate) {
      setSelectedDate(new Date(vaccination.actualDate));
    }
    setEditVaccineOpen(true);
  };

  const handleUpdateVaccination = () => {
    if (!selectedVaccination) return;
    
    updateVaccinationMutation.mutate({
      id: selectedVaccination.id,
      data: vaccineForm
    });
  };

  const handleAddVaccination = () => {
    if (!vaccineForm.vaccineType.trim()) {
      toast({
        title: "Error",
        description: "Please enter the vaccine type.",
        variant: "destructive",
      });
      return;
    }
    
    createVaccinationMutation.mutate(vaccineForm);
  };

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    if (date) {
      setVaccineForm(prev => ({ 
        ...prev, 
        actualDate: format(date, "yyyy-MM-dd"),
        isCompleted: true
      }));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-success text-success-foreground';
      case 'overdue': return 'bg-destructive text-destructive-foreground';
      case 'upcoming': return 'bg-accent text-accent-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'overdue': return <AlertCircle className="w-4 h-4" />;
      case 'upcoming': return <Clock className="w-4 h-4" />;
      default: return <Shield className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Vaccination Schedule</h2>
          <p className="text-muted-foreground">Based on Kenya's KEPI guidelines</p>
        </div>
        
        <Dialog open={addVaccineOpen} onOpenChange={setAddVaccineOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-add-vaccination">
              <Plus className="w-4 h-4 mr-2" />
              Add Record
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add Vaccination Record</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="vaccineType">Vaccine Type *</Label>
                <Input
                  id="vaccineType"
                  value={vaccineForm.vaccineType}
                  onChange={(e) => setVaccineForm(prev => ({ ...prev, vaccineType: e.target.value }))}
                  placeholder="e.g. BCG, OPV, Pentavalent"
                  data-testid="input-vaccine-type"
                />
              </div>
              
              <div>
                <Label>Date Administered</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                      data-testid="button-select-vaccine-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {selectedDate ? format(selectedDate, "PPP") : "Select date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={handleDateSelect}
                      disabled={(date) => date > new Date()}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              
              <div>
                <Label htmlFor="hospital">Hospital/Clinic</Label>
                <Input
                  id="hospital"
                  value={vaccineForm.hospital}
                  onChange={(e) => setVaccineForm(prev => ({ ...prev, hospital: e.target.value }))}
                  placeholder="e.g. Kenyatta National Hospital"
                  data-testid="input-vaccine-hospital"
                />
              </div>
              
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={vaccineForm.notes}
                  onChange={(e) => setVaccineForm(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Any additional notes about the vaccination..."
                  rows={3}
                  data-testid="textarea-vaccine-notes"
                />
              </div>
              
              <div className="flex gap-2">
                <Button 
                  onClick={() => setAddVaccineOpen(false)}
                  variant="outline" 
                  className="flex-1"
                  data-testid="button-cancel-vaccine"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleAddVaccination}
                  disabled={createVaccinationMutation.isPending}
                  className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                  data-testid="button-save-vaccine"
                >
                  {createVaccinationMutation.isPending ? "Adding..." : "Add Record"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Premium Upsell for Auto-scheduling */}
      {!typedUser?.isPremium && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-6">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                <Crown className="w-6 h-6 text-primary-foreground" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground mb-2">Get Automatic Scheduling</h3>
                <p className="text-muted-foreground mb-4">
                  Upgrade to premium to automatically generate vaccination schedules based on your child's birth date and get smart reminders.
                </p>
                <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-upgrade-auto-schedule">
                  <Crown className="w-4 h-4 mr-2" />
                  Upgrade for 50 KES
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Schedule Timeline */}
      <div className="space-y-4">
        {combinedSchedule.map((item, index) => (
          <Card key={index} className={`border-l-4 ${
            item.status === 'completed' ? 'border-l-success' :
            item.status === 'overdue' ? 'border-l-destructive' :
            'border-l-accent'
          }`} data-testid={`card-vaccine-${index}`}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getStatusColor(item.status)}`}>
                      {getStatusIcon(item.status)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground text-lg" data-testid={`text-vaccine-name-${index}`}>
                        {item.name}
                      </h3>
                      <p className="text-sm text-muted-foreground" data-testid={`text-vaccine-age-${index}`}>
                        {item.ageDescription}
                      </p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center space-x-2 text-sm">
                      <CalendarIcon className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Scheduled:</span>
                      <span className="font-medium text-foreground" data-testid={`text-scheduled-date-${index}`}>
                        {format(item.date, "MMM dd, yyyy")}
                      </span>
                    </div>

                    {item.actualVaccination?.actualDate && (
                      <div className="flex items-center space-x-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-success" />
                        <span className="text-muted-foreground">Completed:</span>
                        <span className="font-medium text-foreground" data-testid={`text-actual-date-${index}`}>
                          {format(new Date(item.actualVaccination.actualDate), "MMM dd, yyyy")}
                        </span>
                      </div>
                    )}

                    {item.actualVaccination?.hospital && (
                      <div className="flex items-center space-x-2 text-sm">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Hospital:</span>
                        <span className="font-medium text-foreground" data-testid={`text-vaccine-hospital-${index}`}>
                          {item.actualVaccination.hospital}
                        </span>
                      </div>
                    )}
                  </div>

                  {item.actualVaccination?.notes && (
                    <div className="bg-muted/30 rounded-lg p-3 mb-4">
                      <p className="text-sm text-foreground" data-testid={`text-vaccine-notes-${index}`}>
                        {item.actualVaccination.notes}
                      </p>
                    </div>
                  )}

                  <p className="text-sm text-muted-foreground mb-4" data-testid={`text-vaccine-description-${index}`}>
                    {item.description}
                  </p>

                  <Badge 
                    className={`${getStatusColor(item.status)} mb-4`}
                    data-testid={`badge-vaccine-status-${index}`}
                  >
                    {item.status === 'completed' ? 'Completed' :
                     item.status === 'overdue' ? 'Overdue' :
                     'Upcoming'}
                  </Badge>
                </div>

                <div className="flex flex-col gap-2">
                  {item.actualVaccination ? (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleEditVaccination(item.actualVaccination!)}
                      data-testid={`button-edit-vaccine-${index}`}
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                  ) : (
                    <Button 
                      size="sm"
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                      onClick={() => {
                        setVaccineForm({
                          vaccineType: item.name,
                          actualDate: format(item.date, "yyyy-MM-dd"),
                          hospital: "",
                          notes: "",
                          isCompleted: false
                        });
                        setSelectedDate(item.date);
                        setAddVaccineOpen(true);
                      }}
                      data-testid={`button-record-vaccine-${index}`}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Record
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Vaccination Dialog */}
      <Dialog open={editVaccineOpen} onOpenChange={setEditVaccineOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Update Vaccination Record</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="editVaccineType">Vaccine Type</Label>
              <Input
                id="editVaccineType"
                value={vaccineForm.vaccineType}
                onChange={(e) => setVaccineForm(prev => ({ ...prev, vaccineType: e.target.value }))}
                data-testid="input-edit-vaccine-type"
              />
            </div>
            
            <div>
              <Label>Date Administered</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                    data-testid="button-edit-vaccine-date"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {selectedDate ? format(selectedDate, "PPP") : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={handleDateSelect}
                    disabled={(date) => date > new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            
            <div>
              <Label htmlFor="editHospital">Hospital/Clinic</Label>
              <Input
                id="editHospital"
                value={vaccineForm.hospital}
                onChange={(e) => setVaccineForm(prev => ({ ...prev, hospital: e.target.value }))}
                data-testid="input-edit-vaccine-hospital"
              />
            </div>
            
            <div>
              <Label htmlFor="editNotes">Notes</Label>
              <Textarea
                id="editNotes"
                value={vaccineForm.notes}
                onChange={(e) => setVaccineForm(prev => ({ ...prev, notes: e.target.value }))}
                rows={3}
                data-testid="textarea-edit-vaccine-notes"
              />
            </div>
            
            <div className="flex gap-2">
              <Button 
                onClick={() => setEditVaccineOpen(false)}
                variant="outline" 
                className="flex-1"
                data-testid="button-cancel-edit-vaccine"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleUpdateVaccination}
                disabled={updateVaccinationMutation.isPending}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-update-vaccine"
              >
                {updateVaccinationMutation.isPending ? "Updating..." : "Update Record"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
