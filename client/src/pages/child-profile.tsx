import { useEffect } from "react";
import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navbar from "@/components/navbar";
import VaccinationSchedule from "@/components/vaccination-schedule";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Baby, 
  Calendar, 
  MapPin, 
  ArrowLeft, 
  Shield, 
  Edit,
  Phone,
  Crown
} from "lucide-react";
import { format, differenceInMonths, differenceInDays } from "date-fns";
import type { ChildWithVaccinations, User } from "@shared/schema";

export default function ChildProfile() {
  const params = useParams();
  const childId = params.id as string;
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  const { data: child, isLoading: childLoading, error } = useQuery({
    queryKey: ["/api/children", childId],
    enabled: isAuthenticated && !!childId,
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

  if (isLoading || !isAuthenticated || childLoading) {
    return <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-muted-foreground">Loading child profile...</p>
      </div>
    </div>;
  }

  if (error || !child) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="p-8 text-center">
              <Baby className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Child Not Found</h3>
              <p className="text-muted-foreground mb-4">
                The child profile you're looking for doesn't exist or you don't have access to it.
              </p>
              <Link href="/children">
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Children
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const typedChild = child as ChildWithVaccinations;
  const typedUser = user as User;
  const birthDate = new Date(typedChild.birthDate);
  const now = new Date();
  const ageInMonths = differenceInMonths(now, birthDate);
  const ageInDays = differenceInDays(now, birthDate);
  
  const getAgeDisplay = () => {
    if (ageInDays < 30) {
      return `${ageInDays} days old`;
    } else if (ageInMonths < 12) {
      return `${ageInMonths} months old`;
    } else {
      const years = Math.floor(ageInMonths / 12);
      const remainingMonths = ageInMonths % 12;
      return remainingMonths > 0 
        ? `${years} year${years > 1 ? 's' : ''}, ${remainingMonths} month${remainingMonths > 1 ? 's' : ''}`
        : `${years} year${years > 1 ? 's' : ''} old`;
    }
  };

  const completedVaccinations = typedChild.vaccinations.filter(v => v.isCompleted).length;
  const totalVaccinations = typedChild.vaccinations.length;
  const completionPercentage = totalVaccinations > 0 ? Math.round((completedVaccinations / totalVaccinations) * 100) : 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm mb-6">
          <Link href="/children">
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground" data-testid="button-back-children">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Children
            </Button>
          </Link>
          <span className="text-muted-foreground">/</span>
          <span className="text-foreground font-medium" data-testid="text-child-breadcrumb">{typedChild.name}</span>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Child Information Sidebar */}
          <div className="space-y-6">
            {/* Basic Info Card */}
            <Card>
              <CardHeader className="text-center">
                <div className="w-20 h-20 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Baby className="w-10 h-10 text-accent-foreground" />
                </div>
                <CardTitle className="text-2xl text-foreground" data-testid="text-child-profile-name">
                  {typedChild.name}
                </CardTitle>
                <p className="text-muted-foreground capitalize" data-testid="text-child-profile-gender">
                  {typedChild.gender}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Age</p>
                  <p className="font-semibold text-foreground" data-testid="text-child-profile-age">
                    {getAgeDisplay()}
                  </p>
                </div>

                <div className="flex items-center space-x-2 text-sm">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Born:</span>
                  <span className="font-medium text-foreground" data-testid="text-child-profile-birth-date">
                    {format(birthDate, "MMM dd, yyyy")}
                  </span>
                </div>

                {typedChild.birthWeight && (
                  <div className="flex items-center space-x-2 text-sm">
                    <Shield className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Birth weight:</span>
                    <span className="font-medium text-foreground" data-testid="text-child-profile-birth-weight">
                      {typedChild.birthWeight} kg
                    </span>
                  </div>
                )}

                {typedChild.hospitalOfBirth && (
                  <div className="flex items-center space-x-2 text-sm">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Born at:</span>
                    <span className="font-medium text-foreground text-center" data-testid="text-child-profile-hospital">
                      {typedChild.hospitalOfBirth}
                    </span>
                  </div>
                )}

                <Button variant="outline" className="w-full" data-testid="button-edit-child-profile">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
              </CardContent>
            </Card>

            {/* Vaccination Progress */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="w-5 h-5 text-success" />
                  <span>Vaccination Progress</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center mb-4">
                  <div className="text-3xl font-bold text-foreground mb-2" data-testid="text-completion-percentage">
                    {completionPercentage}%
                  </div>
                  <div className="w-full bg-muted rounded-full h-3 mb-4">
                    <div 
                      className="bg-success h-3 rounded-full transition-all duration-300"
                      style={{ width: `${completionPercentage}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-muted-foreground" data-testid="text-vaccination-count">
                    {completedVaccinations} of {totalVaccinations} vaccinations completed
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">On Track:</span>
                    <Badge className="bg-success text-success-foreground">
                      {completionPercentage >= 80 ? "Yes" : "Needs Attention"}
                    </Badge>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Next Due:</span>
                    <span className="font-medium text-foreground">
                      {typedChild.vaccinations.find(v => !v.isCompleted)?.vaccineType || "All caught up!"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Premium Features Upsell */}
            {!typedUser?.isPremium && (
              <Card className="border-primary/20 bg-primary/5">
                <CardContent className="p-6">
                  <div className="text-center mb-4">
                    <Crown className="w-12 h-12 text-primary mx-auto mb-3" />
                    <h3 className="font-semibold text-foreground mb-2">Want Automatic Reminders?</h3>
                    <p className="text-sm text-muted-foreground">
                      Get SMS notifications 3 days before each vaccination is due
                    </p>
                  </div>
                  <Link href="/premium">
                    <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-upgrade-reminders">
                      <Crown className="w-4 h-4 mr-2" />
                      Upgrade for 50 KES
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}

            {/* Emergency Contacts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Phone className="w-5 h-5 text-primary" />
                  <span>Quick Contacts</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Pediatrician:</span>
                  <Button variant="link" size="sm" className="text-primary p-0" data-testid="button-call-pediatrician">
                    Call Doctor
                  </Button>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Hospital:</span>
                  <Button variant="link" size="sm" className="text-primary p-0" data-testid="button-call-hospital">
                    Call Hospital
                  </Button>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Emergency:</span>
                  <Button variant="link" size="sm" className="text-destructive p-0" data-testid="button-call-emergency">
                    Call 999
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content - Vaccination Schedule */}
          <div className="lg:col-span-2">
            <VaccinationSchedule 
              child={typedChild} 
              vaccinations={typedChild.vaccinations} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}
