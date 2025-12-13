"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    MessageCircle,
    Mail,
    Package,
    Clock,
    Send,
    Loader2,
    CheckCircle,
    User,
    ArrowLeft
} from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

interface Reply {
    senderId: string;
    senderName: string;
    role: "seller" | "customer";
    content: string;
    createdAt: string;
}

interface Message {
    _id: string;
    storeId: string;
    productId: string;
    productName: string;
    customerName: string;
    customerEmail: string;
    content: string;
    read: boolean;
    replied: boolean;
    replies: Reply[];
    createdAt: string;
    updatedAt: string;
}

export default function StoreMessagesPage() {
    const params = useParams();
    const router = useRouter();
    const storeId = params.storeId as string;

    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
    const [replyContent, setReplyContent] = useState("");
    const [sending, setSending] = useState(false);
    const [lastPollTimestamp, setLastPollTimestamp] = useState<string | null>(null);

    const fetchMessages = useCallback(async (isPolling = false) => {
        try {
            let url = `/api/messages?storeId=${storeId}`;
            if (isPolling && lastPollTimestamp) {
                url += `&since=${encodeURIComponent(lastPollTimestamp)}`;
            }

            const response = await fetch(url);
            const data = await response.json();

            if (data.success) {
                if (isPolling && data.data.length > 0) {
                    // Merge new messages with existing
                    setMessages(prev => {
                        const newMessages = data.data.filter(
                            (m: Message) => !prev.find(p => p._id === m._id)
                        );
                        const updatedMessages = prev.map(p => {
                            const updated = data.data.find((m: Message) => m._id === p._id);
                            return updated || p;
                        });
                        return [...newMessages, ...updatedMessages].sort(
                            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                        );
                    });
                } else if (!isPolling) {
                    setMessages(data.data);
                }
                setLastPollTimestamp(data.timestamp);
            }
        } catch (error) {
            console.error("Error fetching messages:", error);
            if (!isPolling) {
                toast.error("Failed to load messages");
            }
        } finally {
            if (!isPolling) {
                setLoading(false);
            }
        }
    }, [storeId, lastPollTimestamp]);

    // Initial fetch
    useEffect(() => {
        fetchMessages();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Polling every 30 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            fetchMessages(true);
        }, 30000);

        return () => clearInterval(interval);
    }, [fetchMessages]);

    const handleMarkAsRead = async (messageId: string) => {
        try {
            await fetch(`/api/messages/${messageId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "read" }),
            });

            setMessages(prev =>
                prev.map(m => (m._id === messageId ? { ...m, read: true } : m))
            );
        } catch (error) {
            console.error("Error marking as read:", error);
        }
    };

    const handleReply = async () => {
        if (!selectedMessage || !replyContent.trim()) return;

        setSending(true);
        try {
            const response = await fetch(`/api/messages/${selectedMessage._id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: "reply",
                    content: replyContent.trim()
                }),
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Reply sent!");

                // Update local state
                setMessages(prev =>
                    prev.map(m =>
                        m._id === selectedMessage._id
                            ? {
                                ...m,
                                replied: true,
                                read: true,
                                replies: [...m.replies, data.data]
                            }
                            : m
                    )
                );

                // Update selected message
                setSelectedMessage(prev =>
                    prev ? {
                        ...prev,
                        replied: true,
                        read: true,
                        replies: [...prev.replies, data.data]
                    } : null
                );

                setReplyContent("");
            } else {
                toast.error("Failed to send reply");
            }
        } catch (error) {
            console.error("Error sending reply:", error);
            toast.error("Failed to send reply");
        } finally {
            setSending(false);
        }
    };

    const openMessage = (message: Message) => {
        setSelectedMessage(message);
        if (!message.read) {
            handleMarkAsRead(message._id);
        }
    };

    const unreadCount = messages.filter(m => !m.read).length;

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <Button
                    variant="ghost"
                    onClick={() => router.push(`/app/stores/${storeId}`)}
                    className="mb-4"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Store
                </Button>
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Messages</h1>
                        <p className="text-muted-foreground mt-1">
                            Customer inquiries about your products
                        </p>
                    </div>
                    {unreadCount > 0 && (
                        <Badge variant="destructive" className="text-lg px-3 py-1">
                            {unreadCount} unread
                        </Badge>
                    )}
                </div>
            </div>

            {/* Messages List */}
            {messages.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <MessageCircle className="w-16 h-16 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground text-center">
                            No messages yet. Customer inquiries will appear here.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4">
                    {messages.map((message) => (
                        <Card
                            key={message._id}
                            className={`cursor-pointer transition-all hover:shadow-md ${!message.read ? "border-primary bg-primary/5" : ""
                                }`}
                            onClick={() => openMessage(message)}
                        >
                            <CardContent className="p-4">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <User className="w-4 h-4 text-muted-foreground" />
                                            <span className="font-medium">{message.customerName}</span>
                                            {!message.read && (
                                                <Badge variant="default" className="text-xs">New</Badge>
                                            )}
                                            {message.replied && (
                                                <Badge variant="secondary" className="text-xs gap-1">
                                                    <CheckCircle className="w-3 h-3" />
                                                    Replied
                                                </Badge>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                                            <Package className="w-4 h-4" />
                                            <span>{message.productName}</span>
                                        </div>
                                        <p className="text-sm line-clamp-2">{message.content}</p>
                                    </div>
                                    <div className="text-right text-xs text-muted-foreground">
                                        <div className="flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {new Date(message.createdAt).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Message Detail Dialog */}
            <Dialog
                open={!!selectedMessage}
                onOpenChange={(open) => !open && setSelectedMessage(null)}
            >
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    {selectedMessage && (
                        <>
                            <DialogHeader>
                                <DialogTitle className="flex items-center gap-2">
                                    <MessageCircle className="w-5 h-5" />
                                    Message from {selectedMessage.customerName}
                                </DialogTitle>
                                <DialogDescription>
                                    About: {selectedMessage.productName}
                                </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-4 mt-4">
                                {/* Customer Info */}
                                <div className="flex items-center gap-2 text-sm">
                                    <Mail className="w-4 h-4 text-muted-foreground" />
                                    <span>{selectedMessage.customerEmail}</span>
                                </div>

                                {/* Original Message */}
                                <div className="p-4 bg-muted rounded-lg">
                                    <p className="text-sm font-medium mb-1">Customer Message:</p>
                                    <p className="text-sm">{selectedMessage.content}</p>
                                    <p className="text-xs text-muted-foreground mt-2">
                                        {new Date(selectedMessage.createdAt).toLocaleString()}
                                    </p>
                                </div>

                                {/* Replies */}
                                {selectedMessage.replies.length > 0 && (
                                    <div className="space-y-3">
                                        <p className="text-sm font-medium">Conversation:</p>
                                        {selectedMessage.replies.map((reply, index) => (
                                            <div
                                                key={index}
                                                className={`p-3 rounded-lg ${reply.role === "seller"
                                                    ? "bg-primary/10 ml-8"
                                                    : "bg-muted mr-8"
                                                    }`}
                                            >
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-xs font-medium">
                                                        {reply.role === "seller" ? "You" : reply.senderName}
                                                    </span>
                                                    <span className="text-xs text-muted-foreground">
                                                        {new Date(reply.createdAt).toLocaleString()}
                                                    </span>
                                                </div>
                                                <p className="text-sm">{reply.content}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Reply Input */}
                                <div className="space-y-2 pt-4 border-t">
                                    <Textarea
                                        placeholder="Type your reply..."
                                        value={replyContent}
                                        onChange={(e) => setReplyContent(e.target.value)}
                                        rows={3}
                                    />
                                    <div className="flex justify-end">
                                        <Button
                                            onClick={handleReply}
                                            disabled={!replyContent.trim() || sending}
                                        >
                                            {sending ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                    Sending...
                                                </>
                                            ) : (
                                                <>
                                                    <Send className="w-4 h-4 mr-2" />
                                                    Send Reply
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
