import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Baby, 
  Calendar, 
  MapPin,
  Shield,
  AlertCircle,
  CheckCircle
} from "lucide-react";
import { format, differenceInMonths, differenceInDays } from "date-fns";
import type { Child } from "@shared/schema";

interface ChildCardProps {
  child: Child;
}

export default function ChildCard({ child }: ChildCardProps) {
  const birthDate = new Date(child.birthDate);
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

  // Mock vaccination status for display - in real app this would come from vaccinations
  const vaccinationStatus = ageInMonths >= 18 ? "up-to-date" : "pending";
  const nextVaccination = ageInMonths < 18 ? "18 months vaccines" : "All caught up!";

  return (
    <Card className="hover:shadow-lg transition-all duration-200 cursor-pointer group" data-testid={`card-child-${child.id}`}>
      <Link href={`/children/${child.id}`}>
        <CardContent className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center">
                <Baby className="w-6 h-6 text-accent-foreground" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground text-lg group-hover:text-primary transition-colors" data-testid={`text-child-name-${child.id}`}>
                  {child.name}
                </h3>
                <p className="text-sm text-muted-foreground capitalize">
                  {child.gender}
                </p>
              </div>
            </div>
            
            <Badge 
              variant={vaccinationStatus === "up-to-date" ? "default" : "secondary"}
              className={
                vaccinationStatus === "up-to-date" 
                  ? "bg-success text-success-foreground" 
                  : "bg-accent text-accent-foreground"
              }
              data-testid={`badge-status-${child.id}`}
            >
              {vaccinationStatus === "up-to-date" ? "Up to Date" : "Pending"}
            </Badge>
          </div>

          {/* Birth Information */}
          <div className="space-y-3 mb-6">
            <div className="flex items-center space-x-2 text-sm">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">Born</span>
              <span className="font-medium text-foreground" data-testid={`text-birth-date-${child.id}`}>
                {format(birthDate, "MMM dd, yyyy")}
              </span>
            </div>
            
            <div className="flex items-center space-x-2 text-sm">
              <Baby className="w-4 h-4 text-muted-foreground" />
              <span className="text-foreground font-medium" data-testid={`text-age-${child.id}`}>
                {getAgeDisplay()}
              </span>
            </div>

            {child.birthWeight && (
              <div className="flex items-center space-x-2 text-sm">
                <Shield className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Birth weight:</span>
                <span className="text-foreground font-medium" data-testid={`text-birth-weight-${child.id}`}>
                  {child.birthWeight} kg
                </span>
              </div>
            )}

            {child.hospitalOfBirth && (
              <div className="flex items-center space-x-2 text-sm">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Born at:</span>
                <span className="text-foreground font-medium" data-testid={`text-hospital-${child.id}`}>
                  {child.hospitalOfBirth}
                </span>
              </div>
            )}
          </div>

          {/* Vaccination Status */}
          <div className="bg-muted/30 rounded-lg p-4 mb-4">
            <div className="flex items-center space-x-2 mb-2">
              {vaccinationStatus === "up-to-date" ? (
                <CheckCircle className="w-5 h-5 text-success" />
              ) : (
                <AlertCircle className="w-5 h-5 text-accent-foreground" />
              )}
              <span className="font-medium text-foreground">Vaccination Status</span>
            </div>
            <p className="text-sm text-muted-foreground" data-testid={`text-next-vaccination-${child.id}`}>
              Next: {nextVaccination}
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex gap-2">
            <Button 
              size="sm" 
              variant="outline" 
              className="flex-1"
              data-testid={`button-view-schedule-${child.id}`}
            >
              <Calendar className="w-4 h-4 mr-2" />
              Schedule
            </Button>
            <Button 
              size="sm" 
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid={`button-view-profile-${child.id}`}
            >
              View Profile
            </Button>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}
