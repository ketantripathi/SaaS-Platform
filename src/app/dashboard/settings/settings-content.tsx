"use client";

import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api";
import { OrgSettings } from "@/lib/types";
import { Upload, Key, Palette } from "lucide-react";
import { useEffect, useState } from "react";

export default function SettingsContent() {
  const [settings, setSettings] = useState<OrgSettings | null>(null);
  const [brandColor, setBrandColor] = useState("#6366f1");
  const [companyName, setCompanyName] = useState("");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [whatsappBusinessId, setWhatsappBusinessId] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.settings.get().then((data) => {
      setSettings(data.settings);
      setBrandColor(data.settings.brandColor);
      setCompanyName(data.settings.companyName);
      setTimezone(data.settings.timezone);
      setWebhookUrl(data.settings.webhookUrl || "");
      setWhatsappBusinessId(data.settings.whatsappBusinessId || "");
      setLoading(false);
    });
  }, []);

  const handleSave = async () => {
    const { settings: updated } = await api.settings.update({
      companyName,
      timezone,
      brandColor,
      webhookUrl,
      whatsappBusinessId,
    });
    setSettings(updated);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (loading) {
    return <main className="p-6 max-w-3xl space-y-6">{[1, 2, 3].map((i) => <div key={i} className="h-48 rounded-xl shimmer" />)}</main>;
  }

  return (
    <main className="p-6 space-y-6 max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle>General Settings</CardTitle>
          <CardDescription>Basic company and platform configuration</CardDescription>
        </CardHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="company">Company Name</Label>
            <Input id="company" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="timezone">Timezone</Label>
            <Select id="timezone" value={timezone} onChange={(e) => setTimezone(e.target.value)}>
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="America/New_York">America/New_York (EST)</option>
              <option value="Europe/London">Europe/London (GMT)</option>
              <option value="Asia/Dubai">Asia/Dubai (GST)</option>
            </Select>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-primary" />
            <CardTitle>White-Label Branding</CardTitle>
          </div>
          <CardDescription>Customize the look and feel for your clients</CardDescription>
        </CardHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Logo Upload</Label>
            <div className="flex items-center justify-center rounded-lg border-2 border-dashed border-border bg-secondary/20 p-8 transition-colors hover:border-primary/50 cursor-pointer">
              <div className="text-center">
                <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Drag & drop your logo here, or click to browse</p>
                <p className="text-xs text-muted-foreground mt-1">PNG, SVG up to 2MB</p>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="brand-color">Brand Color</Label>
            <div className="flex items-center gap-3">
              <input type="color" id="brand-color" value={brandColor} onChange={(e) => setBrandColor(e.target.value)}
                className="h-10 w-14 cursor-pointer rounded-lg border border-border bg-transparent" />
              <Input value={brandColor} onChange={(e) => setBrandColor(e.target.value)} className="w-32" />
              <div className="h-10 flex-1 rounded-lg" style={{ background: `linear-gradient(135deg, ${brandColor}, ${brandColor}88)` }} />
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Key className="h-5 w-5 text-primary" />
            <CardTitle>API Settings</CardTitle>
          </div>
          <CardDescription>Manage API keys and webhook integrations</CardDescription>
        </CardHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="api-key">API Key</Label>
            <Input id="api-key" defaultValue={settings?.apiKey || ""} readOnly />
          </div>
          <div className="space-y-2">
            <Label htmlFor="whatsapp-id">WhatsApp Business ID</Label>
            <Input id="whatsapp-id" value={whatsappBusinessId} onChange={(e) => setWhatsappBusinessId(e.target.value)}
              placeholder="Meta Business Phone Number ID" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="webhook">Webhook URL</Label>
            <Input id="webhook" value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)}
              placeholder="https://your-app.com/webhooks/envisionstudio" />
          </div>
          <Button variant="outline" size="sm">Regenerate API Key</Button>
        </div>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave}>{saved ? "Saved!" : "Save Changes"}</Button>
      </div>
    </main>
  );
}
