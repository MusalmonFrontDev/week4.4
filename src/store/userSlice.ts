import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../lib/axios';

export interface UserProfile {
  id?: string;
  fullName: string;
  email: string;
  role: string;
  avatarUrl?: string;
  headline?: string;
  connectionsCount?: number;
  profileViews?: number;
}

export interface UserSkill {
  id?: string | number;
  name?: string;
  skillName?: string;
  skill?: any;
}

interface UserState {
  profile: UserProfile | null;
  skills: UserSkill[];
  isLoading: boolean;
  error: string | null;
}

const initialState: UserState = {
  profile: null,
  skills: [],
  isLoading: false,
  error: null,
};

export const fetchUserProfile = createAsyncThunk(
  'user/fetchProfile',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/User/me');
      return res.data.data;
    } catch (err: any) {
      if (err.response && err.response.data) {
        return rejectWithValue(err.response.data.message || 'Failed to fetch user profile');
      }
      return rejectWithValue('Network error');
    }
  }
);

export const updateUserProfile = createAsyncThunk(
  'user/updateProfile',
  async ({ id, data }: { id: string | number; data: Partial<UserProfile> }, { rejectWithValue }) => {
    try {
      const res = await api.put(`/User/${id}`, data);
      return res.data.data || res.data;
    } catch (err: any) {
      if (err.response && err.response.data) {
        return rejectWithValue(err.response.data.message || 'Failed to update user profile');
      }
      return rejectWithValue('Network error');
    }
  }
);

export const fetchUserSkills = createAsyncThunk(
  'user/fetchSkills',
  async (userId: string | number, { rejectWithValue }) => {
    try {
      const res = await api.get(`/UserSkill/by-user/${userId}`);
      return res.data.data || res.data;
    } catch (err: any) {
      return rejectWithValue('Failed to fetch skills');
    }
  }
);

export const addUserSkill = createAsyncThunk(
  'user/addSkill',
  async (skillName: string, { rejectWithValue }) => {
    try {
      // 1. Try to create the global skill first so it is not replaced by default ones
      let globalSkillId;
      try {
        const skillRes = await api.post('/Skill', { name: skillName, title: skillName });
        globalSkillId = skillRes.data?.data?.id || skillRes.data?.id;
      } catch (e) {
        // Ignore if /Skill endpoint doesn't exist or fails
      }

      // 2. Add it to the user
      const payload = globalSkillId ? { skillId: globalSkillId } : { name: skillName, skillName, title: skillName };
      const res = await api.post('/UserSkill', payload);
      
      const addedSkill = res.data?.data || res.data;
      if (addedSkill && typeof addedSkill === 'object') {
        return { 
          ...addedSkill, 
          name: skillName, // ALWAYS force it to display what the user typed to prevent "JavaScript" override
          id: addedSkill.id || Date.now()
        };
      }
      return { id: Date.now(), name: skillName };
    } catch (err: any) {
      if (err.response && err.response.data) {
        return rejectWithValue(err.response.data.message || 'Failed to add skill');
      }
      return rejectWithValue('Network error');
    }
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchUserProfile.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(fetchUserProfile.fulfilled, (state, action) => {
      state.isLoading = false;
      state.profile = action.payload;
    });
    builder.addCase(fetchUserProfile.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });

    builder.addCase(updateUserProfile.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(updateUserProfile.fulfilled, (state, action) => {
      state.isLoading = false;
      // Update the profile state with the returned data
      if (state.profile) {
        state.profile = { ...state.profile, ...action.payload };
      } else {
        state.profile = action.payload;
      }
    });
    builder.addCase(updateUserProfile.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });

    builder.addCase(fetchUserSkills.fulfilled, (state, action) => {
      state.skills = Array.isArray(action.payload) ? action.payload : [];
    });
    
    builder.addCase(addUserSkill.fulfilled, (state, action) => {
      if (action.payload) {
        state.skills.push(action.payload);
      }
    });
  },
});

export default userSlice.reducer;
