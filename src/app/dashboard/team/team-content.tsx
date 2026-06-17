"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api";
import { TeamMember, UserRole } from "@/lib/types";
import { Check, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";

export default function TeamContent() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [permissions, setPermissions] = useState<{ feature: string; admin: boolean; manager: boolean; agent: boolean }[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.team.list().then((data) => {
      setMembers(data.members);
      setPermissions(data.permissions);
      setLoading(false);
    });
  }, []);

  const handleAddUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const { member } = await api.team.create({
      name: form.get("name") as string,
      email: form.get("email") as string,
      role: form.get("role") as string,
    });
    setMembers([...members, member]);
    setShowAddModal(false);
  };

  const roleBadge = (role: UserRole) => {
    const variants: Record<UserRole, "default" | "success" | "warning"> = {
      Admin: "warning", Manager: "success", Agent: "default",
    };
    return <Badge variant={variants[role]}>{role}</Badge>;
  };

  if (loading) {
    return <main className="p-6 space-y-6"><div className="h-64 rounded-xl shimmer" /><div className="h-96 rounded-xl shimmer" /></main>;
  }

  return (
    <main className="p-6 space-y-6">
      <div className="flex justify-end">
        <Button onClick={() => setShowAddModal(true)}><Plus className="h-4 w-4" /> Add User</Button>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Member</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Email</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Role</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.id} className="border-b border-border/50 transition-colors hover:bg-secondary/30 even:bg-secondary/10">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-xs font-bold text-white">{member.avatar}</div>
                      <span className="font-medium">{member.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{member.email}</td>
                  <td className="px-4 py-3">{roleBadge(member.role)}</td>
                  <td className="px-4 py-3"><Badge variant={member.status === "Active" ? "success" : "default"}>{member.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold mb-4">Permission Matrix</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Feature</th>
                <th className="px-4 py-3 text-center font-medium text-muted-foreground">Admin</th>
                <th className="px-4 py-3 text-center font-medium text-muted-foreground">Manager</th>
                <th className="px-4 py-3 text-center font-medium text-muted-foreground">Agent</th>
              </tr>
            </thead>
            <tbody>
              {permissions.map((perm) => (
                <tr key={perm.feature} className="border-b border-border/50 even:bg-secondary/10">
                  <td className="px-4 py-3">{perm.feature}</td>
                  <td className="px-4 py-3 text-center">{perm.admin ? <Check className="h-4 w-4 text-emerald-400 mx-auto" /> : <X className="h-4 w-4 text-muted-foreground/40 mx-auto" />}</td>
                  <td className="px-4 py-3 text-center">{perm.manager ? <Check className="h-4 w-4 text-emerald-400 mx-auto" /> : <X className="h-4 w-4 text-muted-foreground/40 mx-auto" />}</td>
                  <td className="px-4 py-3 text-center">{perm.agent ? <Check className="h-4 w-4 text-emerald-400 mx-auto" /> : <X className="h-4 w-4 text-muted-foreground/40 mx-auto" />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={showAddModal} onClose={() => setShowAddModal(false)} title="Add Team Member">
        <form onSubmit={handleAddUser} className="space-y-4">
          <div className="space-y-2"><Label htmlFor="name">Full Name</Label><Input id="name" name="name" required /></div>
          <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" required /></div>
          <div className="space-y-2">
            <Label htmlFor="role">Role</Label>
            <Select id="role" name="role" defaultValue="Agent">
              <option value="Admin">Admin</option><option value="Manager">Manager</option><option value="Agent">Agent</option>
            </Select>
          </div>
          <p className="text-xs text-muted-foreground">Default password: password123</p>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button type="submit">Add User</Button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
