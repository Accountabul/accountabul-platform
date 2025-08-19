import { createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import { CategoriesState } from '@/types/category';
import { API_BASE_URL, TENANT_ID } from '@/app/auth/useSupabaseAuth';
import { getApiHeaders } from '@/config/api';


const initialState: CategoriesState = {
    items: [],
    loading: false,
    error: null,
  };
  
  const API_URL = `${API_BASE_URL}/categories/?tenant_id=${TENANT_ID}`;
  
  export const fetchCategories = createAsyncThunk(
    'categories/fetchCategories',
    async (_, { rejectWithValue }) => {
      const headers = await getApiHeaders();
      try {
        const response = await fetch(API_URL, { headers: headers });

        if (!response.ok) {
          throw new Error('Failed to fetch categories');
        }
        
        const data = await response.json();
        return data.data.results;
      } catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'An unknown error occurred');
      }
    }
  );
  
  const categoriesSlice = createSlice({
    name: 'categories',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
      builder
        .addCase(fetchCategories.pending, (state) => {
          state.loading = true;
          state.error = null;
        })
        .addCase(fetchCategories.fulfilled, (state, action) => {
          state.loading = false;
          state.items = action.payload;
        })
        .addCase(fetchCategories.rejected, (state, action) => {
          state.loading = false;
          state.error = action.payload as string;
        });
    },
  });
  
  export default categoriesSlice.reducer;