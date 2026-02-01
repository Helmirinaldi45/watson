
import { CustomAgent, UserProfile } from '../types';
import { INITIAL_MARKET_AGENTS } from '../constants';

const STORAGE_KEY_USER = 'usee_user_session';
const STORAGE_KEY_AGENTS = 'usee_custom_agents';

export const authService = {
  loginWithGoogle: async (): Promise<UserProfile> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockUser: UserProfile = {
          id: 'usr_' + Math.random().toString(36).substr(2, 9),
          name: 'Demo User',
          email: 'user@example.com',
          avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${Math.random()}`
        };
        localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(mockUser));
        resolve(mockUser);
      }, 1200);
    });
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEY_USER);
  },

  getCurrentUser: (): UserProfile | null => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_USER);
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      return null;
    }
  }
};

export const dbService = {
  getAgents: async (userId: string): Promise<CustomAgent[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        try {
          const stored = localStorage.getItem(STORAGE_KEY_AGENTS);
          let agents: CustomAgent[] = stored ? JSON.parse(stored) : [];
          
          const initialIds = new Set(INITIAL_MARKET_AGENTS.map(a => a.id));
          const storedAgents = agents.filter(a => !initialIds.has(a.id));
          
          const combined = [...INITIAL_MARKET_AGENTS, ...storedAgents];
          resolve(combined);
        } catch (e) {
          resolve(INITIAL_MARKET_AGENTS);
        }
      }, 500);
    });
  },

  saveAgent: async (agent: CustomAgent): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        try {
          const stored = localStorage.getItem(STORAGE_KEY_AGENTS);
          let agents: CustomAgent[] = stored ? JSON.parse(stored) : [];
          
          const index = agents.findIndex(a => a.id === agent.id);
          if (index >= 0) {
            agents[index] = agent;
          } else {
            agents.push(agent);
          }
          
          localStorage.setItem(STORAGE_KEY_AGENTS, JSON.stringify(agents));
        } catch (e) {
          console.error("Failed to save agent to local DB");
        }
        resolve();
      }, 800);
    });
  }
};
