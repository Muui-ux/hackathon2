import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navbar from "@/components/navbar";
import ChildCard from "@/components/child-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  Baby, 
  Plus, 
  Crown,
  Calendar as CalendarIcon,
  AlertCircle
} from "lucide-react";
import { format } from "date-fns";
import type { Child, User } from "@shared/schema";

export default function Children() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [newChildOpen, setNewChildOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [childForm, setChildForm] = useState({
    name: "",
    birthDate: "",
    gender: "",
    birthWeight: "",
    hospitalOfBirth: ""
  });

  const { data: children, isLoading: childrenLoading } = useQuery({
    queryKey: ["/api/children"],
    enabled: isAuthenticated,
  });

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const createChildMutation = useMutation({
    mutationFn: async (childData: typeof childForm) => {
      await apiRequest("POST", "/api/children", childData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/children"] });
      setNewChildOpen(false);
      setChildForm({ name: "", birthDate: "", gender: "", birthWeight: "", hospitalOfBirth: "" });
      setSelectedDate(undefined);
      toast({
        title: "Success",
        description: "Child profile created successfully!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      
      if (error.message.includes("Free users can only have one child")) {
        toast({
          title: "Upgrade Required",
          description: "Free users can only have one child. Upgrade to premium for multiple children.",
          variant: "destructive",
        });
        return;
      }
      
      toast({
        title: "Error",
        description: "Failed to create child profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleCreateChild = () => {
    if (!childForm.name.trim() || !childForm.birthDate || !childForm.gender) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }
    createChildMutation.mutate(childForm);
  };

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    if (date) {
      setChildForm(prev => ({ 
        ...prev, 
        birthDate: format(date, "yyyy-MM-dd")
      }));
    }
  };

  if (isLoading || !isAuthenticated) {
    return <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-muted-foreground">Loading...</p>
      </div>
    </div>;
  }

  const typedUser = user as User;
  const typedChildren = children as Child[] || [];
  const canAddMoreChildren = typedUser?.isPremium || typedChildren.length === 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Your Children</h1>
            <p className="text-muted-foreground mt-2">
              Manage vaccination schedules and health records
            </p>
          </div>
          
          {canAddMoreChildren ? (
            <Dialog open={newChildOpen} onOpenChange={setNewChildOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-add-child">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Child
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Add New Child</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">Child's Name *</Label>
                    <Input
                      id="name"
                      value={childForm.name}
                      onChange={(e) => setChildForm(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter child's full name"
                      data-testid="input-child-name"
                    />
                  </div>
                  
                  <div>
                    <Label>Birth Date *</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-start text-left font-normal"
                          data-testid="button-birth-date"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {selectedDate ? format(selectedDate, "PPP") : "Select birth date"}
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
                    <Label htmlFor="gender">Gender *</Label>
                    <Select value={childForm.gender} onValueChange={(value) => setChildForm(prev => ({ ...prev, gender: value }))}>
                      <SelectTrigger data-testid="select-child-gender">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="birthWeight">Birth Weight (kg)</Label>
                    <Input
                      id="birthWeight"
                      value={childForm.birthWeight}
                      onChange={(e) => setChildForm(prev => ({ ...prev, birthWeight: e.target.value }))}
                      placeholder="e.g. 3.2"
                      type="number"
                      step="0.1"
                      data-testid="input-birth-weight"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="hospital">Hospital of Birth</Label>
                    <Input
                      id="hospital"
                      value={childForm.hospitalOfBirth}
                      onChange={(e) => setChildForm(prev => ({ ...prev, hospitalOfBirth: e.target.value }))}
                      placeholder="e.g. Kenyatta National Hospital"
                      data-testid="input-hospital-birth"
                    />
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => setNewChildOpen(false)}
                      variant="outline" 
                      className="flex-1"
                      data-testid="button-cancel-child"
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleCreateChild}
                      disabled={createChildMutation.isPending}
                      className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                      data-testid="button-save-child"
                    >
                      {createChildMutation.isPending ? "Creating..." : "Create Profile"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          ) : (
            <div className="text-center">
              <Button variant="outline" disabled className="mb-2" data-testid="button-add-child-disabled">
                <Plus className="w-4 h-4 mr-2" />
                Add Child
              </Button>
              <p className="text-xs text-muted-foreground">
                Upgrade to premium for multiple children
              </p>
            </div>
          )}
        </div>

        {/* Premium Upsell for Free Users */}
        {!typedUser?.isPremium && typedChildren.length === 1 && (
          <Card className="mb-8 border-primary/20 bg-primary/5">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                  <Crown className="w-6 h-6 text-primary-foreground" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground mb-2">Ready for More Children?</h3>
                  <p className="text-muted-foreground mb-4">
                    Upgrade to premium to track multiple children, get automatic reminders, and enjoy auto-generated vaccination schedules.
                  </p>
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-upgrade-multiple-children">
                    <Crown className="w-4 h-4 mr-2" />
                    Upgrade for 50 KES
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Children Grid */}
        {childrenLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-4 bg-muted rounded w-1/2 mb-4"></div>
                  <div className="h-3 bg-muted rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : typedChildren.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Baby className="w-20 h-20 text-muted-foreground mx-auto mb-6" />
              <h3 className="text-2xl font-semibold text-foreground mb-4">No children added yet</h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                Start by adding your child's profile to begin tracking their vaccination schedule according to Kenya's KEPI guidelines.
              </p>
              <div className="flex justify-center">
                <img 
                  src="https://images.unsplash.com/photo-1476703993599-0035a21b17a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400" 
                  alt="Mother with newborn baby" 
                  className="rounded-xl shadow-lg max-w-md w-full object-cover mb-6"
                  data-testid="img-no-children"
                />
              </div>
              {canAddMoreChildren && (
                <Button 
                  onClick={() => setNewChildOpen(true)}
                  size="lg"
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  data-testid="button-add-first-child-main"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Add Your First Child
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {typedChildren.map((child) => (
              <ChildCard key={child.id} child={child} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
