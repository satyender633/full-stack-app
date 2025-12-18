import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { authAPI } from "../services/api";

const currentUser = ref(null);
const isAuthenticated = ref(false);

export function useAuth() {
  const router = useRouter();
  const loading = ref(false);
  const error = ref("");

  // Initialize auth state from localStorage
  const initAuth = () => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (token && storedUser) {
      isAuthenticated.value = true;
      currentUser.value = JSON.parse(storedUser);
    }
  };

  // Login
  const login = async (credentials) => {
    loading.value = true;
    error.value = "";

    try {
      const response = await authAPI.login(credentials);

      if (response.data.success) {
        const { token, user } = response.data.data;

        // Store in localStorage
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));

        // Update state
        currentUser.value = user;
        isAuthenticated.value = true;

        return { success: true };
      }
    } catch (err) {
      error.value = err.response?.data?.message || "Login failed";
      return { success: false, error: error.value };
    } finally {
      loading.value = false;
    }
  };

  // Signup
  const signup = async (userData) => {
    loading.value = true;
    error.value = "";

    try {
      const response = await authAPI.signup(userData);

      if (response.data.success) {
        const { token, user } = response.data.data;

        // Store in localStorage
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));

        // Update state
        currentUser.value = user;
        isAuthenticated.value = true;

        return { success: true };
      }
    } catch (err) {
      error.value = err.response?.data?.message || "Signup failed";
      return { success: false, error: error.value };
    } finally {
      loading.value = false;
    }
  };

  // Logout
  const logout = async () => {
    loading.value = true;

    try {
      await authAPI.logout();
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      // Clear state regardless of API response
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      currentUser.value = null;
      isAuthenticated.value = false;
      loading.value = false;

      router.push({ name: "Auth", query: { mode: "login" } });
    }
  };

  // Fetch current user from API
  const fetchCurrentUser = async () => {
    try {
      const response = await authAPI.getCurrentUser();

      if (response.data.success) {
        currentUser.value = response.data.data.user;
        localStorage.setItem("user", JSON.stringify(currentUser.value));
        return currentUser.value;
      }
    } catch (err) {
      console.error("Failed to fetch user:", err);
      // If fetch fails, logout
      await logout();
    }
  };

  // Check if user is authenticated
  const checkAuth = () => {
    const token = localStorage.getItem("token");
    return !!token;
  };

  return {
    currentUser: computed(() => currentUser.value),
    isAuthenticated: computed(() => isAuthenticated.value),
    loading: computed(() => loading.value),
    error: computed(() => error.value),
    login,
    signup,
    logout,
    initAuth,
    fetchCurrentUser,
    checkAuth,
  };
}

export default useAuth;
