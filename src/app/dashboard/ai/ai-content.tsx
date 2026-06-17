"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { motion } from "framer-motion";
import { Bot, Send, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

export default function AIContent() {
  const [prompt, setPrompt] = useState("");
  const [interactions, setInteractions] = useState<{ id: string; prompt: string; response: string; time: string }[]>([]);
  const [capabilities, setCapabilities] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [thinking, setThinking] = useState(false);

  useEffect(() => {
    api.ai.get().then((data) => {
      setInteractions(data.interactions);
      setCapabilities(data.capabilities);
      setLoading(false);
    });
  }, []);

  const ask = async () => {
    if (!prompt.trim()) return;
    setThinking(true);
    try {
      const { interaction } = await api.ai.ask(prompt);
      setInteractions([interaction, ...interactions]);
      setPrompt("");
    } finally {
      setThinking(false);
    }
  };

  if (loading) {
    return <main className="p-6"><div className="h-96 rounded-xl shimmer" /></main>;
  }

  return (
    <main className="p-6 space-y-6">
      <Card className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border-primary/20">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">AI Assistant</h2>
            <p className="text-sm text-muted-foreground">Get insights, draft messages, and automate workflows with AI</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {capabilities.map((c) => (
            <span key={c} className="rounded-full bg-primary/10 px-3 py-1 text-xs text-primary">{c}</span>
          ))}
        </div>
      </Card>

      <Card>
        <div className="flex gap-2">
          <Input
            placeholder="Ask AI: e.g. Which leads should I prioritize?"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && ask()}
          />
          <Button onClick={ask} disabled={thinking} className="shrink-0">
            <Send className="h-4 w-4" />
            {thinking ? "Thinking..." : "Ask"}
          </Button>
        </div>
      </Card>

      <div className="space-y-4">
        {interactions.map((item, i) => (
          <motion.div key={item.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card>
              <div className="flex items-start gap-3">
                <Bot className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div className="flex-1 space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">You asked:</p>
                  <p className="text-sm">{item.prompt}</p>
                  <p className="text-sm font-medium text-primary mt-3">AI Response:</p>
                  <p className="text-sm leading-relaxed">{item.response}</p>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </main>
  );
}
