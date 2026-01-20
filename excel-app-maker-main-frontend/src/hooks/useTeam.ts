import { useState, useCallback, useEffect } from 'react';
import { teamApi, TeamMember, AddTeamMemberRequest, UpdateTeamMemberRequest } from '@/lib/api/teamApi';
import { toast } from 'sonner';

export interface TeamStore {
  members: TeamMember[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  loadTeamMembers: () => Promise<void>;
  addMember: (request: AddTeamMemberRequest) => Promise<boolean>;
  updateMember: (memberId: string, request: UpdateTeamMemberRequest) => Promise<boolean>;
  removeMember: (memberId: string) => Promise<boolean>;
  resendInvite: (memberId: string) => Promise<boolean>;
}

export function useTeam(): TeamStore {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load team members
  const loadTeamMembers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await teamApi.getTeamMembers();
      if (response.success) {
        setMembers(response.members);
      } else {
        setError('Failed to load team members');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load team members';
      setError(message);
      toast.error('Error', { description: message });
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Add team member
  const addMember = useCallback(async (request: AddTeamMemberRequest): Promise<boolean> => {
    try {
      const response = await teamApi.addTeamMember(request);
      if (response.success && response.member) {
        setMembers(prev => [...prev, response.member!]);
        toast.success('Member added', { description: `Invitation sent to ${request.email}` });
        return true;
      } else {
        toast.error('Error', { description: response.message || 'Failed to add member' });
        return false;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add member';
      toast.error('Error', { description: message });
      return false;
    }
  }, []);

  // Update team member
  const updateMember = useCallback(async (memberId: string, request: UpdateTeamMemberRequest): Promise<boolean> => {
    try {
      const response = await teamApi.updateTeamMember(memberId, request);
      if (response.success && response.member) {
        setMembers(prev => prev.map(m => m.id === memberId ? response.member! : m));
        toast.success('Member updated', { description: 'Role updated successfully' });
        return true;
      } else {
        toast.error('Error', { description: response.message || 'Failed to update member' });
        return false;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update member';
      toast.error('Error', { description: message });
      return false;
    }
  }, []);

  // Remove team member
  const removeMember = useCallback(async (memberId: string): Promise<boolean> => {
    try {
      const response = await teamApi.removeTeamMember(memberId);
      if (response.success) {
        setMembers(prev => prev.filter(m => m.id !== memberId));
        toast.success('Member removed', { description: 'Team member has been removed' });
        return true;
      } else {
        toast.error('Error', { description: response.message || 'Failed to remove member' });
        return false;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to remove member';
      toast.error('Error', { description: message });
      return false;
    }
  }, []);

  // Resend invitation
  const resendInvite = useCallback(async (memberId: string): Promise<boolean> => {
    try {
      const response = await teamApi.resendInvite(memberId);
      if (response.success) {
        toast.success('Invitation resent', { description: 'Invitation has been sent again' });
        return true;
      } else {
        toast.error('Error', { description: response.message || 'Failed to resend invitation' });
        return false;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to resend invitation';
      toast.error('Error', { description: message });
      return false;
    }
  }, []);

  return {
    members,
    isLoading,
    error,
    loadTeamMembers,
    addMember,
    updateMember,
    removeMember,
    resendInvite,
  };
}
