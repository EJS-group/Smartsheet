import { useState, useEffect } from "react";
import { 
  Users, 
  Shield, 
  UserPlus, 
  Crown, 
  Eye, 
  FileText,
  Check,
  X,
  Mail,
  MoreVertical,
  Trash2,
  Edit2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserRole } from "@/hooks/useAuth";
import { useTeam } from "@/hooks/useTeam";
import { toast } from "sonner";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'active' | 'pending';
  joinedAt: Date;
}

interface TeamManagementProps {
  canManageTeam: boolean;
  currentUserRole: UserRole;
}

const roleConfig = {
  admin: {
    label: "Admin",
    description: "Full access: upload, edit, approve, manage team",
    icon: Crown,
    color: "bg-primary text-primary-foreground",
    permissions: ["Upload files", "Edit data", "Approve changes", "Manage team", "View history", "Export data"]
  },
  user: {
    label: "User",
    description: "View and download data only",
    icon: Eye,
    color: "bg-secondary text-secondary-foreground",
    permissions: ["View data", "Export data"]
  },
  auditor: {
    label: "Auditor",
    description: "View data and full version history",
    icon: FileText,
    color: "bg-muted text-muted-foreground",
    permissions: ["View data", "View history", "View changes", "Export data"]
  },
};

export const TeamManagement = ({ canManageTeam, currentUserRole }: TeamManagementProps) => {
  const { members, isLoading, addMember, updateMember, removeMember, resendInvite, loadTeamMembers } = useTeam();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteRole, setInviteRole] = useState<UserRole>("user");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load team members on mount
  useEffect(() => {
    loadTeamMembers();
  }, [loadTeamMembers]);

  const handleInvite = async () => {
    if (!inviteEmail) {
      toast.error("Please enter an email address");
      return;
    }
    
    if (!inviteName) {
      toast.error("Please enter a name");
      return;
    }

    setIsSubmitting(true);
    const success = await addMember({
      email: inviteEmail,
      name: inviteName,
      role: inviteRole,
    });

    if (success) {
      setInviteEmail("");
      setInviteName("");
      setInviteRole("user");
      setInviteOpen(false);
    }
    setIsSubmitting(false);
  };

  const handleRemoveMember = async (memberId: string) => {
    const member = members.find(m => m.id === memberId);
    if (member && member.role === 'admin') {
      toast.error("Cannot remove admin user");
      return;
    }
    await removeMember(memberId);
  };

  const handleChangeRole = async (memberId: string, newRole: UserRole) => {
    if (newRole === 'admin') {
      toast.error("Cannot change role to admin from here");
      return;
    }
    await updateMember(memberId, { role: newRole });
  };

  const handleResendInvite = async (memberId: string) => {
    await resendInvite(memberId);
  };

  return (
    <div className="space-y-6">
      {/* Role Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Object.entries(roleConfig).map(([role, config]) => {
          const Icon = config.icon;
          const count = members.filter(m => m.role === role).length;
          
          return (
            <Card key={role} className="border-border/50">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-lg ${config.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <CardTitle className="text-base">{config.label}</CardTitle>
                  </div>
                  <Badge variant="secondary">{count}</Badge>
                </div>
                <CardDescription className="text-xs">
                  {config.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-1">
                  {config.permissions.map(perm => (
                    <div key={perm} className="flex items-center gap-2 text-xs">
                      <Check className="w-3 h-3 text-success" />
                      <span className="text-muted-foreground">{perm}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Team Members List */}
      <Card className="border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              <CardTitle>Team Members</CardTitle>
            </div>
            {canManageTeam && (
              <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-2">
                    <UserPlus className="w-4 h-4" />
                    Invite Member
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Invite Team Member</DialogTitle>
                    <DialogDescription>
                      Send an invitation to join your team with a specific role.
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="invite-name">Name</Label>
                      <Input
                        id="invite-name"
                        type="text"
                        placeholder="John Doe"
                        value={inviteName}
                        onChange={(e) => setInviteName(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="invite-email">Email Address</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="invite-email"
                          type="email"
                          placeholder="colleague@company.com"
                          value={inviteEmail}
                          onChange={(e) => setInviteEmail(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="invite-role">Role</Label>
                      <Select value={inviteRole} onValueChange={(v) => setInviteRole(v as UserRole)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">
                            <div className="flex items-center gap-2">
                              <Crown className="w-4 h-4" />
                              Admin - Full access
                            </div>
                          </SelectItem>
                          <SelectItem value="user">
                            <div className="flex items-center gap-2">
                              <Eye className="w-4 h-4" />
                              User - View & download
                            </div>
                          </SelectItem>
                          <SelectItem value="auditor">
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4" />
                              Auditor - History access
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setInviteOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleInvite} disabled={isSubmitting}>
                      <Mail className="w-4 h-4 mr-2" />
                      {isSubmitting ? 'Sending...' : 'Send Invitation'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {members.map((member) => {
              const config = roleConfig[member.role];
              const Icon = config.icon;
              
              return (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-border/50 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-sm font-semibold text-primary">
                        {member.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground">{member.name}</span>
                        {member.status === 'pending' && (
                          <Badge variant="outline" className="text-xs">Pending</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{member.email}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Badge className={config.color}>
                      <Icon className="w-3 h-3 mr-1" />
                      {config.label}
                    </Badge>
                    
                    {canManageTeam && member.role !== 'admin' && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {member.status === 'pending' && (
                            <DropdownMenuItem onClick={() => handleResendInvite(member.id)}>
                              <Mail className="w-4 h-4 mr-2" />
                              Resend Invite
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem onClick={() => handleChangeRole(member.id, 'user')}>
                            <Eye className="w-4 h-4 mr-2" />
                            Set as User
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleChangeRole(member.id, 'auditor')}>
                            <FileText className="w-4 h-4 mr-2" />
                            Set as Auditor
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => handleRemoveMember(member.id)}
                            className="text-destructive focus:text-destructive"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Remove
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Access Control Info */}
      {!canManageTeam && (
        <Card className="border-warning/50 bg-warning/5">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-warning" />
              <div>
                <p className="font-medium text-foreground">Limited Access</p>
                <p className="text-sm text-muted-foreground">
                  Only administrators can invite or manage team members.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
