import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { 
  MessageCircle, 
  Heart, 
  Reply, 
  Shield,
  Baby,
  Stethoscope,
  TrendingUp
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { CommunityPostWithAuthor } from "@shared/schema";

interface CommunityPostProps {
  post: CommunityPostWithAuthor;
}

export default function CommunityPost({ post }: CommunityPostProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyForm, setReplyForm] = useState({
    content: "",
    isAnonymous: false
  });

  const createReplyMutation = useMutation({
    mutationFn: async (replyData: typeof replyForm) => {
      await apiRequest("POST", `/api/community/posts/${post.id}/replies`, replyData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
      setShowReplyForm(false);
      setReplyForm({ content: "", isAnonymous: false });
      toast({
        title: "Success",
        description: "Your reply has been posted!",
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
        description: "Failed to post reply. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleReply = () => {
    if (!replyForm.content.trim()) {
      toast({
        title: "Error",
        description: "Please enter a reply.",
        variant: "destructive",
      });
      return;
    }
    createReplyMutation.mutate(replyForm);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'vaccines': return <Shield className="w-4 h-4" />;
      case 'health': return <Stethoscope className="w-4 h-4" />;
      case 'milestone': return <Baby className="w-4 h-4" />;
      default: return <TrendingUp className="w-4 h-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'vaccines': return 'bg-primary/10 text-primary border-primary/20';
      case 'health': return 'bg-success/10 text-success border-success/20';
      case 'milestone': return 'bg-accent/10 text-accent-foreground border-accent/20';
      default: return 'bg-muted text-muted-foreground border-border';
    }
  };

  const getDisplayName = (author: any, isAnonymous: boolean) => {
    if (isAnonymous) return "Anonymous";
    return `${author.firstName || "Unknown"} ${(author.lastName || "").charAt(0)}.`;
  };

  return (
    <Card className="hover:shadow-md transition-shadow" data-testid={`card-post-${post.id}`}>
      <CardContent className="p-6">
        {/* Post Header */}
        <div className="flex items-start space-x-4 mb-4">
          <Avatar className="h-10 w-10">
            {!post.isAnonymous && post.author.profileImageUrl && (
              <AvatarImage src={post.author.profileImageUrl} />
            )}
            <AvatarFallback className="bg-accent text-accent-foreground">
              {post.isAnonymous ? "A" : (post.author.firstName?.charAt(0) || "U")}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <h4 className="font-semibold text-foreground" data-testid={`text-post-author-${post.id}`}>
                {getDisplayName(post.author, post.isAnonymous)}
              </h4>
              <Badge 
                variant="outline" 
                className={`text-xs ${getCategoryColor(post.category || 'general')}`}
                data-testid={`badge-post-category-${post.id}`}
              >
                {getCategoryIcon(post.category || 'general')}
                <span className="ml-1 capitalize">{post.category || 'general'}</span>
              </Badge>
              <span className="text-xs text-muted-foreground" data-testid={`text-post-time-${post.id}`}>
                {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
              </span>
            </div>
            
            {post.title && (
              <h3 className="font-semibold text-foreground mb-2" data-testid={`text-post-title-${post.id}`}>
                {post.title}
              </h3>
            )}
            
            <p className="text-foreground whitespace-pre-wrap" data-testid={`text-post-content-${post.id}`}>
              {post.content}
            </p>
          </div>
        </div>

        {/* Post Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-muted-foreground hover:text-foreground"
              data-testid={`button-like-post-${post.id}`}
            >
              <Heart className="w-4 h-4 mr-2" />
              Like
            </Button>
            
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-muted-foreground hover:text-foreground"
              onClick={() => setShowReplyForm(!showReplyForm)}
              data-testid={`button-reply-post-${post.id}`}
            >
              <Reply className="w-4 h-4 mr-2" />
              Reply
            </Button>
          </div>
          
          {post.replyCount > 0 && (
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <MessageCircle className="w-4 h-4" />
              <span data-testid={`text-reply-count-${post.id}`}>
                {post.replyCount} {post.replyCount === 1 ? 'reply' : 'replies'}
              </span>
            </div>
          )}
        </div>

        {/* Reply Form */}
        {showReplyForm && isAuthenticated && (
          <div className="mt-4 pt-4 border-t border-border">
            <div className="space-y-4">
              <Textarea
                value={replyForm.content}
                onChange={(e) => setReplyForm(prev => ({ ...prev, content: e.target.value }))}
                placeholder="Share your thoughts or advice..."
                rows={3}
                data-testid={`textarea-reply-${post.id}`}
              />
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={`anonymous-${post.id}`}
                    checked={replyForm.isAnonymous}
                    onCheckedChange={(checked) => setReplyForm(prev => ({ ...prev, isAnonymous: !!checked }))}
                    data-testid={`checkbox-reply-anonymous-${post.id}`}
                  />
                  <Label htmlFor={`anonymous-${post.id}`} className="text-sm">Reply anonymously</Label>
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setShowReplyForm(false)}
                    data-testid={`button-cancel-reply-${post.id}`}
                  >
                    Cancel
                  </Button>
                  <Button 
                    size="sm"
                    disabled={createReplyMutation.isPending}
                    onClick={handleReply}
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                    data-testid={`button-submit-reply-${post.id}`}
                  >
                    {createReplyMutation.isPending ? "Posting..." : "Post Reply"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showReplyForm && !isAuthenticated && (
          <div className="mt-4 pt-4 border-t border-border text-center">
            <p className="text-muted-foreground">
              <Button 
                variant="link" 
                className="text-primary p-0"
                onClick={() => window.location.href = "/api/login"}
                data-testid={`button-login-to-reply-${post.id}`}
              >
                Sign in
              </Button> to reply to this post.
            </p>
          </div>
        )}

        {/* Replies */}
        {post.replies && post.replies.length > 0 && (
          <div className="mt-6 pt-4 border-t border-border space-y-4">
            <h4 className="font-medium text-foreground flex items-center space-x-2">
              <MessageCircle className="w-4 h-4" />
              <span>Replies</span>
            </h4>
            
            {post.replies.map((reply) => (
              <div key={reply.id} className="flex items-start space-x-3 bg-muted/30 rounded-lg p-4" data-testid={`reply-${reply.id}`}>
                <Avatar className="h-8 w-8">
                  {!reply.isAnonymous && reply.author.profileImageUrl && (
                    <AvatarImage src={reply.author.profileImageUrl} />
                  )}
                  <AvatarFallback className="bg-success/20 text-success text-xs">
                    {reply.isAnonymous ? "A" : (reply.author.firstName?.charAt(0) || "U")}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="font-medium text-foreground text-sm" data-testid={`text-reply-author-${reply.id}`}>
                      {getDisplayName(reply.author, reply.isAnonymous)}
                    </span>
                    <span className="text-xs text-muted-foreground" data-testid={`text-reply-time-${reply.id}`}>
                      {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-sm text-foreground whitespace-pre-wrap" data-testid={`text-reply-content-${reply.id}`}>
                    {reply.content}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
