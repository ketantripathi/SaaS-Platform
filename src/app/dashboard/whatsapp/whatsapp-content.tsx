"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { api } from "@/lib/api";
import { WhatsAppChat } from "@/lib/types";
import { formatTime, cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Megaphone, FileText, Send, Bot } from "lucide-react";
import { useEffect, useState } from "react";

export default function WhatsAppContent() {
  const [chats, setChats] = useState<WhatsAppChat[]>([]);
  const [activeChat, setActiveChat] = useState<WhatsAppChat | null>(null);
  const [message, setMessage] = useState("");
  const [templates, setTemplates] = useState<{ id: string; name: string; content: string }[]>([]);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showBroadcast, setShowBroadcast] = useState(false);
  const [showChatbot, setShowChatbot] = useState(false);
  const [chatbotFlows, setChatbotFlows] = useState<{ id: string; name: string; trigger: string; response: string; enabled: boolean }[]>([]);
  const [whatsappConnected, setWhatsappConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.chats.list(), api.settings.get(), api.chatbot.get()]).then(([chatData, settingsData, botData]) => {
      setChats(chatData.chats);
      setActiveChat(chatData.chats[0] || null);
      setTemplates(settingsData.templates);
      setChatbotFlows(botData.flows);
      setWhatsappConnected(botData.whatsappConfig.connected);
      setLoading(false);
    });
  }, []);

  const selectChat = async (chat: WhatsAppChat) => {
    setActiveChat(chat);
    if (chat.unread > 0) {
      await api.chats.markRead(chat.id);
      setChats(chats.map((c) => (c.id === chat.id ? { ...c, unread: 0 } : c)));
    }
  };

  const sendMessage = async () => {
    if (!message.trim() || !activeChat) return;
    const { chat } = await api.chats.sendMessage(activeChat.id, message);
    setChats(chats.map((c) => (c.id === chat.id ? chat : c)));
    setActiveChat(chat);
    setMessage("");
  };

  const applyTemplate = (content: string) => {
    if (!activeChat) return;
    setMessage(content.replace("{{name}}", activeChat.contactName).replace("{{company}}", "EnvisionStudio"));
    setShowTemplates(false);
  };

  if (loading || !activeChat) {
    return <main className="p-6"><div className="h-[calc(100vh-220px)] rounded-xl shimmer" /></main>;
  }

  return (
    <main className="p-6">
      <div className="flex gap-3 mb-4">
        <Button variant="outline" onClick={() => setShowChatbot(true)}>
          <Bot className="h-4 w-4" /> Chatbot
        </Button>
        <Button variant="outline" onClick={() => setShowBroadcast(true)}>
          <Megaphone className="h-4 w-4" /> New Broadcast
        </Button>
        <Button variant="outline" onClick={() => setShowTemplates(true)}>
          <FileText className="h-4 w-4" /> Templates
        </Button>
      </div>

      <Card className="flex h-[calc(100vh-220px)] overflow-hidden p-0">
        <div className="w-80 shrink-0 border-r border-border overflow-y-auto">
          {chats.map((chat) => (
            <button key={chat.id} onClick={() => selectChat(chat)}
              className={cn("w-full flex items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-secondary/50 border-b border-border/50",
                activeChat.id === chat.id && "bg-primary/10")}>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-green-600 text-xs font-bold text-white">
                {chat.contactName.split(" ").map((n) => n[0]).join("")}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium truncate">{chat.contactName}</p>
                  <span className="text-xs text-muted-foreground shrink-0 ml-2">{formatTime(chat.time)}</span>
                </div>
                <p className="text-xs text-muted-foreground truncate mt-0.5">{chat.lastMessage}</p>
              </div>
              {chat.unread > 0 && (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">{chat.unread}</span>
              )}
            </button>
          ))}
        </div>

        <div className="flex flex-1 flex-col">
          <div className="flex items-center gap-3 border-b border-border px-6 py-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-green-600 text-xs font-bold text-white">
              {activeChat.contactName.split(" ").map((n) => n[0]).join("")}
            </div>
            <div>
              <p className="text-sm font-medium">{activeChat.contactName}</p>
              <p className="text-xs text-muted-foreground">{activeChat.phone}</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-3">
            {activeChat.messages.map((msg) => (
              <motion.div key={msg.id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                className={cn("flex", msg.outgoing ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[70%] rounded-2xl px-4 py-2.5 text-sm",
                  msg.outgoing ? "bg-primary text-primary-foreground rounded-br-md" : "bg-secondary text-foreground rounded-bl-md")}>
                  <p>{msg.text}</p>
                  <p className={cn("text-[10px] mt-1", msg.outgoing ? "text-indigo-200" : "text-muted-foreground")}>{formatTime(msg.time)}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="border-t border-border p-4">
            <div className="flex gap-2">
              <Input placeholder="Type a message..." value={message} onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()} />
              <Button onClick={sendMessage} className="shrink-0"><Send className="h-4 w-4" /></Button>
            </div>
          </div>
        </div>
      </Card>

      <Modal open={showTemplates} onClose={() => setShowTemplates(false)} title="Message Templates" size="lg">
        <div className="space-y-3">
          {templates.map((template) => (
            <button key={template.id} onClick={() => applyTemplate(template.content)}
              className="w-full rounded-lg border border-border p-4 text-left transition-colors hover:bg-secondary/50 hover:border-primary/30">
              <p className="text-sm font-medium">{template.name}</p>
              <p className="text-sm text-muted-foreground mt-1">{template.content}</p>
            </button>
          ))}
        </div>
      </Modal>

      <Modal open={showChatbot} onClose={() => setShowChatbot(false)} title="WhatsApp Chatbot" size="lg">
        <div className="mb-4 flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${whatsappConnected ? "bg-emerald-400" : "bg-amber-400"}`} />
          <span className="text-sm text-muted-foreground">
            WhatsApp API: {whatsappConnected ? "Connected" : "Configure in Settings"}
          </span>
        </div>
        <div className="space-y-3">
          {chatbotFlows.map((flow) => (
            <div key={flow.id} className="rounded-lg border border-border p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="font-medium">{flow.name}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full ${flow.enabled ? "bg-emerald-500/20 text-emerald-400" : "bg-secondary text-muted-foreground"}`}>
                  {flow.enabled ? "Active" : "Inactive"}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">Trigger: &quot;{flow.trigger}&quot;</p>
              <p className="text-sm mt-2">{flow.response}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-4">Tip: Type &quot;hello&quot;, &quot;price&quot;, or &quot;demo&quot; in a chat to test auto-replies.</p>
      </Modal>

      <Modal open={showBroadcast} onClose={() => setShowBroadcast(false)} title="New Broadcast">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Template</label>
            <select className="flex h-10 w-full rounded-lg border border-border bg-background px-3 text-sm">
              {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Recipients</label>
            <Input placeholder="Select contact list or enter numbers" />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowBroadcast(false)}>Cancel</Button>
            <Button onClick={() => setShowBroadcast(false)}>Send Broadcast</Button>
          </div>
        </div>
      </Modal>
    </main>
  );
}
