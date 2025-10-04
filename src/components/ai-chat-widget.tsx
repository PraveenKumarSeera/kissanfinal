"use client";

import { useState, useRef, useEffect } from 'react';
import { getChatResponse } from '@/ai/flows/get-chat-response';
import { useLanguage } from '@/hooks/use-language';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ReadAloudButton } from '@/components/read-aloud-button';
import { Bot, Loader2, Mic, Send, User, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Icons } from './icons';

type Message = {
    role: 'user' | 'assistant';
    content: string;
};

export function AI_ChatWidget() {
    const { t, language } = useLanguage();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const { isListening, transcript, startListening, stopListening, hasRecognitionSupport } = useSpeechRecognition();

    useEffect(() => {
        if (transcript) {
            setInput(transcript);
        }
    }, [transcript]);

     useEffect(() => {
        if (scrollAreaRef.current) {
            scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() && !isListening) return;

        if (isListening) {
            stopListening();
        }

        const userMessage: Message = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await getChatResponse({ text: input, language: language });
            const assistantMessage: Message = { role: 'assistant', content: response.response };
            setMessages(prev => [...prev, assistantMessage]);
        } catch (error) {
            console.error("Chat error:", error);
            const errorMessage: Message = { role: 'assistant', content: "Sorry, I couldn't get a response. Please try again." };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="sm:max-w-[425px] grid-rows-[auto_1fr_auto] p-0 max-h-[90vh]">
                    <DialogHeader className="p-6 pb-2">
                        <DialogTitle className="flex items-center gap-2 font-headline">
                            <Bot /> {t('chat.title')}
                        </DialogTitle>
                    </DialogHeader>
                    <ScrollArea className="h-[50vh] px-6" ref={scrollAreaRef}>
                        <div className="space-y-4">
                            {messages.map((message, index) => (
                                <div key={index} className={cn("flex items-start gap-3", message.role === 'user' ? 'justify-end' : '')}>
                                    {message.role === 'assistant' && <div className="p-2 bg-primary rounded-full text-primary-foreground"><Bot className="w-5 h-5" /></div>}
                                    <div className={cn("p-3 rounded-lg max-w-xs relative group", message.role === 'user' ? 'bg-primary/90 text-primary-foreground' : 'bg-muted')}>
                                        {message.content}
                                        {message.role === 'assistant' && (
                                            <ReadAloudButton text={message.content} className="absolute -bottom-4 -right-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                                        )}
                                    </div>
                                    {message.role === 'user' && <div className="p-2 bg-muted rounded-full"><User className="w-5 h-5" /></div>}
                                </div>
                            ))}
                             {isLoading && (
                                <div className="flex items-start gap-3">
                                    <div className="p-2 bg-primary rounded-full text-primary-foreground"><Bot className="w-5 h-5" /></div>
                                    <div className="p-3 rounded-lg bg-muted flex items-center">
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                    </div>
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                    <div className="p-6 pt-2">
                        <div className="flex items-center gap-2">
                            <Input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                placeholder={isListening ? t('chat.listening') : t('chat.placeholder')}
                                disabled={isLoading}
                            />
                            {hasRecognitionSupport && (
                                <Button type="button" size="icon" variant={isListening ? 'destructive' : 'outline'} onClick={isListening ? stopListening : startListening} disabled={isLoading}>
                                    <Mic className="h-4 w-4" />
                                </Button>
                            )}
                            <Button type="button" size="icon" onClick={handleSend} disabled={isLoading}>
                                <Send className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            <Button
                size="icon"
                className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg"
                onClick={() => setIsOpen(!isOpen)}
            >
                {isOpen ? <X className="h-8 w-8" /> : <Icons.logo className="h-8 w-8" />}
            </Button>
        </>
    );
}
