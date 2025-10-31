"use client";

import { useState } from 'react';
import { useLanguage } from '@/hooks/use-language';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Heart, MessageSquare, PlusCircle } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

type Post = {
  id: number;
  author: string;
  avatar: string;
  time: string;
  content: string;
  likes: number;
  comments: number;
};

const initialPosts: Post[] = [
  {
    id: 1,
    author: 'Rajesh Kumar',
    avatar: 'RK',
    time: '2 hours ago',
    content: 'The monsoon forecast looks good this year in Maharashtra. Expecting a great harvest for my cotton crop. How is everyone else preparing?',
    likes: 15,
    comments: 4,
  },
  {
    id: 2,
    author: 'Priya Sharma',
    avatar: 'PS',
    time: '5 hours ago',
    content: 'Has anyone tried the new organic pesticide from AgriLife? Seeing some good results on my tomato plants against aphids.',
    likes: 22,
    comments: 8,
  },
  {
    id: 3,
    author: 'Amit Singh',
    avatar: 'AS',
    time: '1 day ago',
    content: 'Warning to farmers in Punjab: there are reports of locust swarms moving north. Please take necessary precautions.',
    likes: 45,
    comments: 12,
  },
];


export default function CommunityHubPage() {
  const { t } = useLanguage();
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [newPost, setNewPost] = useState('');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-headline">{t('sidebar.communityHub')}</h1>
        <p className="text-muted-foreground">{t('communityHub.description')}</p>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>{t('communityHub.createPost')}</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="grid w-full gap-2">
                <Textarea 
                    placeholder={t('communityHub.postPlaceholder')}
                    value={newPost}
                    onChange={(e) => setNewPost(e.target.value)}
                />
                <Button disabled={!newPost}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    {t('communityHub.submitPost')}
                </Button>
            </div>
        </CardContent>
      </Card>
      
      <div className="space-y-4">
        {posts.map((post) => (
            <Card key={post.id}>
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <Avatar>
                            <AvatarFallback>{post.avatar}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold">{post.author}</p>
                            <p className="text-sm text-muted-foreground">{post.time}</p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">{post.content}</p>
                </CardContent>
                <CardFooter className="flex gap-4">
                     <Button variant="ghost" size="sm" className="flex items-center gap-1">
                        <Heart className="h-4 w-4" />
                        <span>{post.likes}</span>
                    </Button>
                     <Button variant="ghost" size="sm" className="flex items-center gap-1">
                        <MessageSquare className="h-4 w-4" />
                        <span>{post.comments}</span>
                    </Button>
                </CardFooter>
            </Card>
        ))}
      </div>

    </div>
  );
}
