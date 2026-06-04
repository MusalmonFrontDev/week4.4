import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../lib/axios';

export interface PostComment {
  id?: string | number;
  text?: string;
  content?: string;
  authorName?: string;
  authorAvatar?: string;
  createdAt?: string;
}

export interface Post {
  id: string;
  content?: string;
  text?: string;
  authorName?: string;
  authorRole?: string;
  authorAvatar?: string;
  createdAt: string;
  likesCount: number;
  repostsCount: number;
  commentsCount: number;
  isLikedByMe?: boolean;
  isRepostedByMe?: boolean;
  authorId?: string;
  imageUrl?: string;
  image?: string;
  photoUrl?: string;
  comments?: PostComment[];
}

interface FeedState {
  posts: Post[];
  isLoading: boolean;
  error: string | null;
}

const initialState: FeedState = {
  posts: [],
  isLoading: false,
  error: null,
};

export const fetchFeed = createAsyncThunk(
  'feed/fetchFeed',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/Post');
      return res.data.data || res.data; // Handle different wrapping
    } catch (err: any) {
      if (err.response && err.response.data) {
        return rejectWithValue(err.response.data.message || 'Failed to fetch feed');
      }
      return rejectWithValue('Network error');
    }
  }
);

export const createPost = createAsyncThunk(
  'feed/createPost',
  async (postData: { content: string; imageUrl?: string | null }, { rejectWithValue }) => {
    try {
      // Trying common property names for base64 images since the exact one is unknown
      const payload = { 
        content: postData.content, 
        text: postData.content,
        imageUrl: postData.imageUrl,
        image: postData.imageUrl,
        photoUrl: postData.imageUrl,
        picture: postData.imageUrl,
        pictureUrl: postData.imageUrl,
        media: postData.imageUrl,
        file: postData.imageUrl,
        attachment: postData.imageUrl
      };
      const res = await api.post('/Post', payload);
      return res.data?.data || res.data;
    } catch (err: any) {
      if (err.response && err.response.data) {
        return rejectWithValue(err.response.data.message || 'Failed to create post');
      }
      return rejectWithValue('Network error');
    }
  }
);

export const toggleLike = createAsyncThunk(
  'feed/toggleLike',
  async (postId: string, { rejectWithValue }) => {
    try {
      const res = await api.post(`/Post/${postId}/like`);
      return { postId, data: res.data?.data || res.data };
    } catch (err: any) {
      return rejectWithValue('Failed to toggle like');
    }
  }
);

export const toggleRepost = createAsyncThunk(
  'feed/toggleRepost',
  async (postId: string, { rejectWithValue }) => {
    try {
      const res = await api.post(`/Post/${postId}/repost`);
      return { postId, data: res.data?.data || res.data };
    } catch (err: any) {
      return rejectWithValue('Failed to toggle repost');
    }
  }
);

export const addComment = createAsyncThunk(
  'feed/addComment',
  async ({ postId, content }: { postId: string; content: string }, { rejectWithValue }) => {
    try {
      const res = await api.post(`/Post/${postId}/comments`, { content, text: content });
      return { postId, data: res.data?.data || res.data || { id: Date.now(), content, text: content, createdAt: new Date().toISOString() } };
    } catch (err: any) {
      if (err.response && err.response.data) {
        return rejectWithValue(err.response.data.message || 'Failed to add comment');
      }
      return rejectWithValue('Network error');
    }
  }
);

export const fetchComments = createAsyncThunk(
  'feed/fetchComments',
  async (postId: string, { rejectWithValue }) => {
    try {
      const res = await api.get(`/Post/${postId}/comments`);
      return { postId, comments: res.data?.data || res.data };
    } catch (err: any) {
      return rejectWithValue('Failed to fetch comments');
    }
  }
);

export const deletePost = createAsyncThunk(
  'feed/deletePost',
  async (postId: string, { rejectWithValue }) => {
    try {
      await api.delete(`/Post/${postId}`);
      return postId;
    } catch (err: any) {
      if (err.response && err.response.data) {
        return rejectWithValue(err.response.data.message || 'Failed to delete post');
      }
      return rejectWithValue('Network error');
    }
  }
);

export const editPost = createAsyncThunk(
  'feed/editPost',
  async ({ postId, content }: { postId: string; content: string }, { rejectWithValue }) => {
    try {
      const res = await api.put(`/Post/${postId}`, { content });
      return { postId, content }; // Just returning content to update local state optimistically
    } catch (err: any) {
      if (err.response && err.response.data) {
        return rejectWithValue(err.response.data.message || 'Failed to edit post');
      }
      return rejectWithValue('Network error');
    }
  }
);


const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchFeed.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(fetchFeed.fulfilled, (state, action) => {
      state.isLoading = false;
      state.posts = Array.isArray(action.payload) ? action.payload : [];
    });
    builder.addCase(fetchFeed.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });

    builder.addCase(createPost.fulfilled, (state, action) => {
      if (action.payload) {
        // Prepend the new post to the top of the feed
        state.posts.unshift(action.payload);
      }
    });

    builder.addCase(toggleLike.fulfilled, (state, action) => {
      const post = state.posts.find((p) => p.id === action.payload.postId || p.id === Number(action.payload.postId) as any);
      if (post) {
        // Optimistically toggling or updating based on response
        post.isLikedByMe = !post.isLikedByMe;
        const delta = post.isLikedByMe ? 1 : -1;
        post.likesCount = (post.likesCount || 0) + delta;
        (post as any).likeCount = ((post as any).likeCount || 0) + delta;
      }
    });

    builder.addCase(toggleRepost.fulfilled, (state, action) => {
      const post = state.posts.find((p) => p.id === action.payload.postId || p.id === Number(action.payload.postId) as any);
      if (post) {
        post.isRepostedByMe = !post.isRepostedByMe;
        const delta = post.isRepostedByMe ? 1 : -1;
        post.repostsCount = (post.repostsCount || 0) + delta;
        (post as any).repostCount = ((post as any).repostCount || 0) + delta;
      }
    });

    builder.addCase(addComment.fulfilled, (state, action) => {
      const post = state.posts.find((p) => p.id === action.payload.postId || p.id === Number(action.payload.postId) as any);
      if (post) {
        post.commentsCount = (post.commentsCount || 0) + 1;
        if (!post.comments) post.comments = [];
        if (action.payload.data) {
          post.comments.push(action.payload.data);
        }
      }
    });

    builder.addCase(fetchComments.fulfilled, (state, action) => {
      const post = state.posts.find((p) => p.id === action.payload.postId || p.id === Number(action.payload.postId) as any);
      if (post) {
        post.comments = Array.isArray(action.payload.comments) ? action.payload.comments : [];
      }
    });

    builder.addCase(deletePost.fulfilled, (state, action) => {
      state.posts = state.posts.filter((p) => p.id !== action.payload && p.id !== Number(action.payload) as any);
    });

    builder.addCase(editPost.fulfilled, (state, action) => {
      const post = state.posts.find((p) => p.id === action.payload.postId || p.id === Number(action.payload.postId) as any);
      if (post) {
        post.content = action.payload.content;
        post.text = action.payload.content;
      }
    });
  },
});

export default feedSlice.reducer;
