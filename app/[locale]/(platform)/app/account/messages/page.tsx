"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter
} from "@/components/ui/dialog";
import { MessageSquare, Clock, Send, Store, User } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Reply {
    senderId: string;
    senderName: string;
    role: 'seller' | 'customer';
    content: string;
    createdAt: string;
}

interface Message {
    _id: string;
    productName: string;
    storeId: string;
    content: string;
    read: boolean;
    replied: boolean;
    replies: Reply[];
    createdAt: string;
}

export default function MessagesPage() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
    const [replyContent, setReplyContent] = useState("");
    const [sendingReply, setSendingReply] = useState(false);

    useEffect(() => {
        fetchMessages();
    }, []);

    const fetchMessages = async () => {
        try {
            const response = await fetch("/api/account/messages");
            const data = await response.json();
            if (data.success) {
                setMessages(data.data);
            }
        } catch (error) {
            console.error("Error fetching messages:", error);
            toast.error("Failed to load messages");
        } finally {
            setLoading(false);
        }
    };

    const handleReply = async () => {
        if (!selectedMessage || !replyContent.trim()) return;

        setSendingReply(true);
        try {
            const response = await fetch(`/api/messages/${selectedMessage._id}/reply`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    content: replyContent,
                    role: "customer"
                })
            });

            const data = await response.json();
            if (data.success) {
                // Update local state
                const updatedMessage = data.data;
                setMessages(prev => prev.map(m => m._id === updatedMessage._id ? updatedMessage : m));
                setSelectedMessage(updatedMessage);
                setReplyContent("");
            } else {
                toast.error(data.error || "Failed to send reply");
            }
        } catch (error) {
            console.error("Error sending reply:", error);
        } finally {
            setSendingReply(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Messages</h1>
                <p className="text-muted-foreground mt-1">
                    Your conversations with sellers
                </p>
            </div>

            <div className="grid gap-4">
                {messages.length === 0 ? (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                            <MessageSquare className="w-12 h-12 mb-4" />
                            <p>No messages sent</p>
                        </CardContent>
                    </Card>
                ) : (
                    messages.map((message) => (
                        <Card
                            key={message._id}
                            className="cursor-pointer hover:shadow-md transition-shadow"
                            onClick={() => setSelectedMessage(message)}
                        >
                            <CardContent className="p-6 space-y-4">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-semibold">Inquiry about {message.productName}</h3>
                                        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                                            <Clock className="w-3 h-3" />
                                            {new Date(message.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {message.replied && <Badge variant="default">Replied</Badge>}
                                        <Badge variant={message.read ? "outline" : "secondary"}>
                                            {message.read ? "Seen" : "Sent"}
                                        </Badge>
                                    </div>
                                </div>
                                <p className="text-sm line-clamp-2 text-muted-foreground">
                                    {(message.replies || []).length > 0
                                        ? `Last reply: ${message.replies![message.replies!.length - 1].content}`
                                        : message.content}
                                </p>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>

            {/* Chat Dialog */}
            <Dialog open={!!selectedMessage} onOpenChange={(open) => !open && setSelectedMessage(null)}>
                <DialogContent className="max-w-md md:max-w-lg h-[80vh] flex flex-col">
                    <DialogHeader>
                        <DialogTitle>
                            {selectedMessage?.productName}
                        </DialogTitle>
                    </DialogHeader>

                    <div className="flex-1 p-4 border rounded-md overflow-y-auto">
                        <div className="space-y-4">
                            {/* Original Message */}
                            <div className="flex justify-end">
                                <div className="bg-primary/10 p-3 rounded-lg max-w-[85%]">
                                    <p className="text-sm">{selectedMessage?.content}</p>
                                    <span className="text-xs text-muted-foreground mt-1 block text-right">
                                        {selectedMessage && new Date(selectedMessage.createdAt).toLocaleString()}
                                    </span>
                                </div>
                            </div>

                            {/* Replies */}
                            {(selectedMessage?.replies || []).map((reply, idx) => (
                                <div
                                    key={idx}
                                    className={cn(
                                        "flex",
                                        reply.role === 'customer' ? "justify-end" : "justify-start"
                                    )}
                                >
                                    <div className="flex gap-2 max-w-[85%]">
                                        {reply.role === 'seller' && (
                                            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                                                <Store className="w-4 h-4" />
                                            </div>
                                        )}
                                        <div
                                            className={cn(
                                                "p-3 rounded-lg",
                                                reply.role === 'customer' ? "bg-primary/10" : "bg-muted"
                                            )}
                                        >
                                            <p className="text-sm font-semibold mb-1">
                                                {reply.senderName}
                                            </p>
                                            <p className="text-sm">{reply.content}</p>
                                            <span className="text-xs text-muted-foreground mt-1 block">
                                                {new Date(reply.createdAt).toLocaleString()}
                                            </span>
                                        </div>
                                        {reply.role === 'customer' && (
                                            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                                                <User className="w-4 h-4" />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-2 mt-4">
                        <Input
                            placeholder="Type a reply..."
                            value={replyContent}
                            onChange={(e) => setReplyContent(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleReply()}
                        />
                        <Button size="icon" onClick={handleReply} disabled={sendingReply}>
                            <Send className="w-4 h-4" />
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
