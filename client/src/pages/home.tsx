import { useEffect } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navbar from "@/components/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  Baby, 
  Calendar, 
  Bell, 
  Plus,
  Crown,
  Shield,
  Heart
} from "lucide-react";
import type { Child, User } from "@shared/schema";

export default function Home() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();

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

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Welcome back, {typedUser?.firstName || 'Mama'}! 👋
              </h1>
              <p className="text-muted-foreground mt-2">
                Keep your children's health on track with ImmuniTrack
              </p>
            </div>
            {!typedUser?.isPremium && (
              <Link href="/premium">
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-upgrade-premium-header">
                  <Crown className="w-4 h-4 mr-2" />
                  Upgrade to Premium
                </Button>
              </Link>
            )}
          </div>
          
          {typedUser?.isPremium && (
            <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 mb-6">
              <div className="flex items-center space-x-2 text-primary">
                <Crown className="w-5 h-5" />
                <span className="font-semibold">Premium Member</span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Enjoy unlimited children profiles and smart reminders!
              </p>
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Baby className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-children-count">
                    {typedChildren.length}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {typedChildren.length === 1 ? 'Child' : 'Children'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center">
                  <Shield className="w-6 h-6 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-vaccinations-completed">
                    {typedChildren.reduce((total, child) => total + (child as any).completedVaccinations || 0, 0)}
                  </p>
                  <p className="text-sm text-muted-foreground">Completed</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-accent-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-upcoming-vaccines">0</p>
                  <p className="text-sm text-muted-foreground">Upcoming</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-community-active">Active</p>
                  <p className="text-sm text-muted-foreground">Community</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Children Overview */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-foreground">Your Children</h2>
              <Link href="/children">
                <Button variant="outline" data-testid="button-manage-children">
                  <Plus className="w-4 h-4 mr-2" />
                  {typedChildren.length === 0 ? 'Add Child' : 'Manage'}
                </Button>
              </Link>
            </div>

            {childrenLoading ? (
              <div className="space-y-4">
                {[...Array(2)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-4 bg-muted rounded w-1/3 mb-2"></div>
                      <div className="h-3 bg-muted rounded w-1/2"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : typedChildren.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Baby className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">No children added yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Add your first child to start tracking their vaccination schedule
                  </p>
                  <Link href="/children">
                    <Button className="bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-add-first-child">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Your First Child
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {typedChildren.map((child) => (
                  <Link key={child.id} href={`/children/${child.id}`}>
                    <Card className="hover:shadow-md transition-shadow cursor-pointer" data-testid={`card-child-${child.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold text-foreground text-lg" data-testid={`text-child-name-${child.id}`}>
                              {child.name}
                            </h3>
                            <p className="text-muted-foreground" data-testid={`text-child-age-${child.id}`}>
                              Born {new Date(child.birthDate).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="w-12 h-12 bg-success/10 rounded-full flex items-center justify-center">
                              <Baby className="w-6 h-6 text-success" />
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Heart className="w-5 h-5 text-primary" />
                  <span>Quick Actions</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Link href="/community">
                  <Button variant="outline" className="w-full justify-start" data-testid="button-community-quick">
                    <Users className="w-4 h-4 mr-2" />
                    Join Community
                  </Button>
                </Link>
                
                <Link href="/children">
                  <Button variant="outline" className="w-full justify-start" data-testid="button-add-child-quick">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Child
                  </Button>
                </Link>

                {!typedUser?.isPremium && (
                  <Link href="/premium">
                    <Button className="w-full justify-start bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-upgrade-quick">
                      <Crown className="w-4 h-4 mr-2" />
                      Upgrade (50 KES)
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>

            {/* Recent Community Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="w-5 h-5 text-secondary" />
                  <span>Community</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Connect with other mothers in our supportive community
                </p>
                <Link href="/community">
                  <Button variant="outline" className="w-full" data-testid="button-view-community">
                    View Community Posts
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* KEPI Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5 text-success" />
                  <span>KEPI Schedule</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Kenya's official immunization schedule is available for all users
                </p>
                <Button variant="outline" className="w-full" data-testid="button-view-kepi">
                  View Schedule
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
