export interface Category {
    id: string;
    name: string;
    formgroup: number;
  }
  
  export interface CategoriesResponse {
    errors: null | string[];
    data: {
      count: number;
      next: null | string;
      previous: null | string;
      results: Category[];
    };
  }

  export interface CategoriesState {
    items: Category[];
    loading: boolean;
    error: string | null;
  }