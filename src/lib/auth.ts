// Simple local authentication system
export interface User {
  id: string;
  email: string;
  fullName: string;
  subscription?: {
    packageType: string;
    status: string;
    endDate: string;
  };
}

export interface Session {
  user: User;
  token: string;
}

const STORAGE_KEY = 'edu_timetable_auth';
const USERS_KEY = 'edu_timetable_users';

// Get stored users
const getStoredUsers = (): User[] => {
  try {
    const stored = localStorage.getItem(USERS_KEY);
    const users = stored ? JSON.parse(stored) : [];
    
    // Add a default test user if no users exist
    if (users.length === 0) {
      const defaultUser: User = {
        id: 'test_user_1',
        email: 'test@example.com',
        fullName: 'Test User'
      };
      users.push(defaultUser);
      saveUsers(users);
    }
    
    return users;
  } catch {
    return [];
  }
};

// Save users to storage
const saveUsers = (users: User[]) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

// Get current session
export const getSession = (): Session | null => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

// Sign in user
export const signIn = async (email: string, password: string): Promise<{ session?: Session; error?: string }> => {
  // Simple validation - in real app, this would be more secure
  const users = getStoredUsers();
  const user = users.find(u => u.email === email);
  
  if (!user) {
    return { error: 'User not found' };
  }
  
  // For demo purposes, accept any password for existing users
  const session: Session = {
    user,
    token: `token_${Date.now()}`
  };
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  triggerAuthStateChange(); // Trigger auth state change event
  return { session };
};

// Sign up user
export const signUp = async (email: string, password: string, fullName: string): Promise<{ session?: Session; error?: string }> => {
  const users = getStoredUsers();
  
  if (users.find(u => u.email === email)) {
    return { error: 'User already exists' };
  }
  
  const newUser: User = {
    id: `user_${Date.now()}`,
    email,
    fullName
  };
  
  users.push(newUser);
  saveUsers(users);
  
  const session: Session = {
    user: newUser,
    token: `token_${Date.now()}`
  };
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  triggerAuthStateChange(); // Trigger auth state change event
  return { session };
};

// Sign out
export const signOut = () => {
  localStorage.removeItem(STORAGE_KEY);
  triggerAuthStateChange(); // Trigger auth state change event
};

// Update user subscription
export const updateSubscription = (packageType: string) => {
  const session = getSession();
  if (!session) return;
  
  const months = parseInt(packageType.split('_')[0]);
  const endDate = new Date();
  endDate.setMonth(endDate.getMonth() + months);
  
  session.user.subscription = {
    packageType,
    status: 'active',
    endDate: endDate.toISOString()
  };
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  
  // Also update in users storage
  const users = getStoredUsers();
  const userIndex = users.findIndex(u => u.id === session.user.id);
  if (userIndex !== -1) {
    users[userIndex] = session.user;
    saveUsers(users);
  }
};

// Auth state listener (simplified)
export const onAuthStateChange = (callback: (session: Session | null) => void) => {
  // Listen for storage changes from other tabs
  const handleStorageChange = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      const session = getSession();
      callback(session);
    }
  };
  
  // Listen for custom auth events (for same-tab changes)
  const handleAuthChange = () => {
    const session = getSession();
    callback(session);
  };
  
  window.addEventListener('storage', handleStorageChange);
  window.addEventListener('authStateChange', handleAuthChange);
  
  return {
    unsubscribe: () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('authStateChange', handleAuthChange);
    }
  };
};

// Helper function to trigger auth state change events
const triggerAuthStateChange = () => {
  window.dispatchEvent(new Event('authStateChange'));
};