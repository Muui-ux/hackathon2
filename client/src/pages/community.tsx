import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navbar from "@/components/navbar";
import CommunityPost from "@/components/community-post";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Users, 
  Plus, 
  MessageCircle, 
  Heart,
  TrendingUp,
  Baby,
  Shield,
  Stethoscope
} from "lucide-react";
import type { CommunityPostWithAuthor } from "@shared/schema";

export default function Community() {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [newPostOpen, setNewPostOpen] = useState(false);
  const [postForm, setPostForm] = useState({
    title: "",
    content: "",
    category: "general",
    isAnonymous: false
  });

  const { data: posts, isLoading, error } = useQuery({
    queryKey: ["/api/community/posts"],
  });

  const createPostMutation = useMutation({
    mutationFn: async (postData: typeof postForm) => {
      await apiRequest("POST", "/api/community/posts", postData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
      setNewPostOpen(false);
      setPostForm({ title: "", content: "", category: "general", isAnonymous: false });
      toast({
        title: "Success",
        description: "Your post has been shared with the community!",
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
      toast({
        title: "Error",
        description: "Failed to create post. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleCreatePost = () => {
    if (!postForm.content.trim()) {
      toast({
        title: "Error",
        description: "Please enter some content for your post.",
        variant: "destructive",
      });
      return;
    }
    createPostMutation.mutate(postForm);
  };

  const typedPosts = posts as CommunityPostWithAuthor[] || [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
            Community of <span className="text-primary">Caring Mothers</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Connect, share experiences, and support each other on this beautiful journey of motherhood. 
            Ask questions, share tips, and celebrate milestones together.
          </p>
        </div>

        {/* Community Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="text-center">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <p className="text-2xl font-bold text-foreground">500+</p>
              <p className="text-sm text-muted-foreground">Active Mothers</p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <MessageCircle className="w-6 h-6 text-success" />
              </div>
              <p className="text-2xl font-bold text-foreground">1,200+</p>
              <p className="text-sm text-muted-foreground">Helpful Posts</p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <Heart className="w-6 h-6 text-accent-foreground" />
              </div>
              <p className="text-2xl font-bold text-foreground">98%</p>
              <p className="text-sm text-muted-foreground">Support Rate</p>
            </CardContent>
          </Card>
        </div>

        {/* New Post Section */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center space-x-2">
                <MessageCircle className="w-5 h-5 text-primary" />
                <span>Share with the Community</span>
              </CardTitle>
              {isAuthenticated && (
                <Dialog open={newPostOpen} onOpenChange={setNewPostOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-new-post">
                      <Plus className="w-4 h-4 mr-2" />
                      New Post
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Share Your Experience</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="title">Title (Optional)</Label>
                        <Input
                          id="title"
                          value={postForm.title}
                          onChange={(e) => setPostForm(prev => ({ ...prev, title: e.target.value }))}
                          placeholder="Give your post a title..."
                          data-testid="input-post-title"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="category">Category</Label>
                        <Select value={postForm.category} onValueChange={(value) => setPostForm(prev => ({ ...prev, category: value }))}>
                          <SelectTrigger data-testid="select-post-category">
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="general">General Discussion</SelectItem>
                            <SelectItem value="vaccines">Vaccinations</SelectItem>
                            <SelectItem value="health">Health & Development</SelectItem>
                            <SelectItem value="milestone">Milestones</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label htmlFor="content">Your Message</Label>
                        <Textarea
                          id="content"
                          value={postForm.content}
                          onChange={(e) => setPostForm(prev => ({ ...prev, content: e.target.value }))}
                          placeholder="Share your thoughts, questions, or experiences..."
                          rows={4}
                          data-testid="textarea-post-content"
                        />
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="anonymous"
                          checked={postForm.isAnonymous}
                          onCheckedChange={(checked) => setPostForm(prev => ({ ...prev, isAnonymous: !!checked }))}
                          data-testid="checkbox-anonymous"
                        />
                        <Label htmlFor="anonymous" className="text-sm">Post anonymously</Label>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          onClick={() => setNewPostOpen(false)}
                          variant="outline" 
                          className="flex-1"
                          data-testid="button-cancel-post"
                        >
                          Cancel
                        </Button>
                        <Button 
                          onClick={handleCreatePost}
                          disabled={createPostMutation.isPending}
                          className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                          data-testid="button-submit-post"
                        >
                          {createPostMutation.isPending ? "Posting..." : "Share Post"}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </CardHeader>
          {!isAuthenticated && (
            <CardContent>
              <p className="text-muted-foreground text-center">
                <Button 
                  onClick={() => window.location.href = "/api/login"}
                  variant="link" 
                  className="text-primary p-0"
                  data-testid="button-login-to-post"
                >
                  Sign in
                </Button> to join the conversation and share your experiences with other mothers.
              </p>
            </CardContent>
          )}
        </Card>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 mb-8">
          <Button variant="secondary" size="sm" className="bg-secondary text-secondary-foreground">
            <TrendingUp className="w-4 h-4 mr-2" />
            All Posts
          </Button>
          <Button variant="outline" size="sm">
            <Shield className="w-4 h-4 mr-2" />
            Vaccinations
          </Button>
          <Button variant="outline" size="sm">
            <Stethoscope className="w-4 h-4 mr-2" />
            Health
          </Button>
          <Button variant="outline" size="sm">
            <Baby className="w-4 h-4 mr-2" />
            Milestones
          </Button>
        </div>

        {/* Posts Feed */}
        {isLoading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-10 h-10 bg-muted rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-muted rounded w-1/4 mb-2"></div>
                      <div className="h-3 bg-muted rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-muted rounded w-1/2"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : error ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">Unable to load community posts. Please try again later.</p>
            </CardContent>
          </Card>
        ) : typedPosts.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No posts yet</h3>
              <p className="text-muted-foreground">
                Be the first to start a conversation in our community!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {typedPosts.map((post) => (
              <CommunityPost key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
