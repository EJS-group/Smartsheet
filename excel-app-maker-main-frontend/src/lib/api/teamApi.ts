// API service for Team management
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export type UserRole = 'admin' | 'user' | 'auditor';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'active' | 'pending' | 'inactive';
  joinedAt: string;
  invitedAt?: string;
  invitedBy?: string;
}

export interface AddTeamMemberRequest {
  email: string;
  name: string;
  role: UserRole;
}

export interface UpdateTeamMemberRequest {
  role: UserRole;
}

export interface TeamMemberResponse {
  success: boolean;
  message?: string;
  member?: TeamMember;
}

export interface TeamListResponse {
  success: boolean;
  members: TeamMember[];
  total: number;
}

export interface RemoveTeamMemberResponse {
  success: boolean;
  message?: string;
}

const getAuthHeader = () => {
  const token = sessionStorage.getItem('sheetsmart_token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
  };
};

export const teamApi = {
  // Get all team members
  async getTeamMembers(): Promise<TeamListResponse> {
    const response = await fetch(`${API_BASE_URL}/api/team`, {
      method: 'GET',
      headers: getAuthHeader(),
    });
    if (!response.ok) throw new Error('Failed to fetch team members');
    return response.json();
  },

  // Get team member details
  async getTeamMember(memberId: string): Promise<TeamMemberResponse> {
    const response = await fetch(`${API_BASE_URL}/api/team/${memberId}`, {
      method: 'GET',
      headers: getAuthHeader(),
    });
    if (!response.ok) throw new Error('Failed to fetch team member');
    return response.json();
  },

  // Add team member
  async addTeamMember(request: AddTeamMemberRequest): Promise<TeamMemberResponse> {
    const response = await fetch(`${API_BASE_URL}/api/team`, {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify(request),
    });
    if (!response.ok) throw new Error('Failed to add team member');
    return response.json();
  },

  // Update team member role
  async updateTeamMember(memberId: string, request: UpdateTeamMemberRequest): Promise<TeamMemberResponse> {
    const response = await fetch(`${API_BASE_URL}/api/team/${memberId}`, {
      method: 'PUT',
      headers: getAuthHeader(),
      body: JSON.stringify(request),
    });
    if (!response.ok) throw new Error('Failed to update team member');
    return response.json();
  },

  // Remove team member
  async removeTeamMember(memberId: string): Promise<RemoveTeamMemberResponse> {
    const response = await fetch(`${API_BASE_URL}/api/team/${memberId}`, {
      method: 'DELETE',
      headers: getAuthHeader(),
    });
    if (!response.ok) throw new Error('Failed to remove team member');
    return response.json();
  },

  // Accept invitation
  async acceptInvite(memberId: string): Promise<TeamMemberResponse> {
    const response = await fetch(`${API_BASE_URL}/api/team/${memberId}/accept-invite`, {
      method: 'POST',
      headers: getAuthHeader(),
    });
    if (!response.ok) throw new Error('Failed to accept invitation');
    return response.json();
  },

  // Resend invitation
  async resendInvite(memberId: string): Promise<TeamMemberResponse> {
    const response = await fetch(`${API_BASE_URL}/api/team/${memberId}/resend-invite`, {
      method: 'POST',
      headers: getAuthHeader(),
    });
    if (!response.ok) throw new Error('Failed to resend invitation');
    return response.json();
  },
};
