<template>
  <v-app>
    <v-navigation-drawer
      v-model="drawer"
      :rail="rail"
      @click="rail = false"
      permanent
      class="elevation-2"
    >
      <v-list class="pa-2">
        <v-list-item
          v-if="currentUser"
          :prepend-avatar="
            `https://ui-avatars.com/api/?name=${currentUser.firstName}+${currentUser.lastName}&background=667eea&color=fff`
          "
          :title="`${currentUser.firstName} ${currentUser.lastName}`"
          :subtitle="currentUser.email"
          class="mb-2"
        >
          <template v-slot:append>
            <v-btn
              :icon="rail ? 'mdi-chevron-right' : 'mdi-chevron-left'"
              variant="text"
              size="small"
              @click.stop="rail = !rail"
            ></v-btn>
          </template>
        </v-list-item>
      </v-list>

      <v-divider class="my-2"></v-divider>

      <v-list density="compact" nav>
        <v-list-item
          v-for="item in menuItems"
          :key="item.value"
          :prepend-icon="item.icon"
          :title="item.title"
          :value="item.value"
          :active="selectedItem === item.value"
          @click="selectedItem = item.value"
          rounded="xl"
          class="mx-2 mb-1"
        ></v-list-item>
      </v-list>

      <template v-slot:append>
        <div class="pa-2">
          <v-btn
            block
            prepend-icon="mdi-logout"
            variant="tonal"
            color="error"
            @click="handleLogout"
            :loading="logoutLoading"
            class="text-none"
          >
            Logout
          </v-btn>
        </div>
      </template>
    </v-navigation-drawer>

    <v-main class="main-content">
      <v-app-bar elevation="0" class="app-bar">
        <v-app-bar-title class="text-h5 font-weight-bold">
          Hi, {{ currentUser?.firstName }} 👋
        </v-app-bar-title>

        <v-spacer></v-spacer>

        <v-btn icon="mdi-magnify" variant="text" class="mr-2"></v-btn>

        <v-btn icon="mdi-bell-outline" variant="text" class="mr-2">
          <v-badge color="error" content="3" floating>
            <v-icon>mdi-bell-outline</v-icon>
          </v-badge>
        </v-btn>

        <v-btn icon="mdi-dots-vertical" variant="text"></v-btn>
      </v-app-bar>

      <v-container fluid class="content-container">
        <!-- Loading State -->
        <v-row v-if="loading">
          <v-col cols="12" class="text-center py-12">
            <v-progress-circular
              indeterminate
              color="primary"
              size="64"
            ></v-progress-circular>
            <p class="text-h6 mt-4 text-grey-darken-1">Loading dashboard...</p>
          </v-col>
        </v-row>

        <!-- Dashboard Content -->
        <template v-else>
          <v-row>
            <v-col cols="12">
              <v-card class="dashboard-card" elevation="1">
                <v-card-title class="text-h6 font-weight-bold">
                  Dashboard Overview
                </v-card-title>
                <v-card-text class="text-body-1">
                  Welcome to your dashboard! Here you can manage your projects,
                  collaborate with your team, and track your progress. Use the
                  navigation menu on the left to explore different sections of
                  the application.
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>

          <v-row class="mt-4">
            <v-col
              v-for="stat in stats"
              :key="stat.title"
              cols="12"
              sm="6"
              md="4"
            >
              <v-card class="stat-card" elevation="1">
                <v-card-text>
                  <div class="d-flex align-center justify-space-between">
                    <div>
                      <div class="text-caption text-grey-darken-1 mb-1">
                        {{ stat.title }}
                      </div>
                      <div class="text-h4 font-weight-bold">
                        {{ stat.value }}
                      </div>
                      <div class="text-caption mt-1" :class="stat.changeClass">
                        {{ stat.change }}
                      </div>
                    </div>
                    <v-avatar :color="stat.color" size="56">
                      <v-icon size="32" color="white">{{ stat.icon }}</v-icon>
                    </v-avatar>
                  </div>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>

          <!-- Users Section -->
          <v-row class="mt-4" v-if="selectedItem === 'users'">
            <v-col cols="12">
              <v-card class="dashboard-card" elevation="1">
                <v-card-title
                  class="text-h6 font-weight-bold d-flex align-center"
                >
                  <v-icon class="mr-2">mdi-account-group-outline</v-icon>
                  All Users
                </v-card-title>
                <v-card-text>
                  <v-data-table
                    :headers="userHeaders"
                    :items="allUsers"
                    :loading="usersLoading"
                    items-per-page="10"
                    class="elevation-0"
                  >
                    <template v-slot:item.name="{ item }">
                      <div class="d-flex align-center py-2">
                        <v-avatar
                          :image="
                            `https://ui-avatars.com/api/?name=${item.firstName}+${item.lastName}&background=667eea&color=fff`
                          "
                          size="32"
                          class="mr-3"
                        ></v-avatar>
                        <span>{{ item.firstName }} {{ item.lastName }}</span>
                      </div>
                    </template>
                    <template v-slot:item.createdAt="{ item }">
                      {{ formatDate(item.createdAt) }}
                    </template>
                  </v-data-table>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>
        </template>
      </v-container>
    </v-main>

    <!-- Logout Confirmation Dialog -->
    <v-dialog v-model="logoutDialog" max-width="400">
      <v-card>
        <v-card-title class="text-h6 font-weight-bold">
          Confirm Logout
        </v-card-title>
        <v-card-text>
          Are you sure you want to logout?
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="logoutDialog = false" class="text-none">
            Cancel
          </v-btn>
          <v-btn
            color="error"
            variant="flat"
            @click="confirmLogout"
            :loading="logoutLoading"
            class="text-none"
          >
            Logout
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-app>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";

const router = useRouter();
const API_BASE_URL = import.meta.env.VITE_API_URL;

const drawer = ref(true);
const rail = ref(true);
const selectedItem = ref("home");
const loading = ref(true);
const usersLoading = ref(false);
const logoutLoading = ref(false);
const logoutDialog = ref(false);

const currentUser = ref(null);
const allUsers = ref([]);
const dashboardStats = ref(null);

const menuItems = [
  { icon: "mdi-home-city", title: "Home", value: "home" },
  { icon: "mdi-account", title: "My Account", value: "account" },
  { icon: "mdi-account-group-outline", title: "Users", value: "users" },
  { icon: "mdi-chart-line", title: "Analytics", value: "analytics" },
  { icon: "mdi-cog", title: "Settings", value: "settings" },
];

const stats = ref([
  {
    title: "Total Users",
    value: "0",
    change: "Loading...",
    changeClass: "text-grey",
    icon: "mdi-account-multiple",
    color: "primary",
  },
  {
    title: "Active Sessions",
    value: "0",
    change: "Loading...",
    changeClass: "text-grey",
    icon: "mdi-clock-outline",
    color: "success",
  },
  {
    title: "New Users Today",
    value: "0",
    change: "Loading...",
    changeClass: "text-grey",
    icon: "mdi-account-plus",
    color: "info",
  },
]);

const userHeaders = [
  { title: "Name", key: "name", sortable: true },
  { title: "Email", key: "email", sortable: true },
  { title: "Joined", key: "createdAt", sortable: true },
  { title: "ID", key: "id", sortable: true },
];

// Get auth token
const getAuthToken = () => {
  return localStorage.getItem("token");
};

// Create axios instance with auth header
const createAxiosInstance = () => {
  const token = getAuthToken();
  return axios.create({
    baseURL: API_BASE_URL,
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
    },
  });
};

// Fetch current user
const fetchCurrentUser = async () => {
  try {
    const api = createAxiosInstance();
    const response = await api.get("/auth/me");

    if (response.data.success) {
      currentUser.value = response.data.data.user;
      localStorage.setItem("user", JSON.stringify(currentUser.value));
    }
  } catch (error) {
    console.error("Failed to fetch user:", error);
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Token expired or invalid, redirect to login
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      router.push({ name: "Auth", query: { mode: "login" } });
    }
  }
};

// Fetch dashboard stats
const fetchDashboardStats = async () => {
  try {
    const api = createAxiosInstance();
    const response = await api.get("/stats/dashboard");

    if (response.data.success) {
      dashboardStats.value = response.data.data;

      // Update stats
      stats.value[0].value = dashboardStats.value.totalUsers.toString();
      stats.value[0].change = `Total registered users`;
      stats.value[0].changeClass = "text-primary";

      stats.value[1].value = dashboardStats.value.activeSessions.toString();
      stats.value[1].change = `Active sessions`;
      stats.value[1].changeClass = "text-success";

      stats.value[2].value = dashboardStats.value.newUsersToday.toString();
      stats.value[2].change = `Joined today`;
      stats.value[2].changeClass = "text-info";
    }
  } catch (error) {
    console.error("Failed to fetch dashboard stats:", error);
  }
};

// Fetch all users
const fetchUsers = async () => {
  usersLoading.value = true;
  try {
    const api = createAxiosInstance();
    const response = await api.get("/users");

    if (response.data.success) {
      allUsers.value = response.data.data.users;
    }
  } catch (error) {
    console.error("Failed to fetch users:", error);
  } finally {
    usersLoading.value = false;
  }
};

// Handle logout
const handleLogout = () => {
  logoutDialog.value = true;
};

const confirmLogout = async () => {
  logoutLoading.value = true;
  try {
    const api = createAxiosInstance();
    await api.post("/auth/logout");

    // Clear local storage
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    // Redirect to login
    router.push({ name: "Auth", query: { mode: "login" } });
  } catch (error) {
    console.error("Logout error:", error);
    // Even if logout fails on server, clear local data
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push({ name: "Auth", query: { mode: "login" } });
  } finally {
    logoutLoading.value = false;
    logoutDialog.value = false;
  }
};

// Format date
const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

// Initialize dashboard
onMounted(async () => {
  // Check if user is authenticated
  const token = getAuthToken();
  if (!token) {
    router.push({ name: "Auth", query: { mode: "login" } });
    return;
  }

  // Load user from localStorage first for immediate display
  const storedUser = localStorage.getItem("user");
  if (storedUser) {
    currentUser.value = JSON.parse(storedUser);
  }

  // Fetch fresh data
  await Promise.all([fetchCurrentUser(), fetchDashboardStats(), fetchUsers()]);

  loading.value = false;
});

// Watch for selected item changes
import { watch } from "vue";
watch(selectedItem, (newValue) => {
  if (newValue === "users" && allUsers.value.length === 0) {
    fetchUsers();
  }
});
</script>

<style scoped>
.main-content {
  background-color: #f5f5f5;
  min-height: 100vh;
}

.app-bar {
  background-color: white !important;
  border-bottom: 1px solid #e0e0e0;
}

.content-container {
  padding: 24px;
}

.dashboard-card {
  border-radius: 12px;
  transition: transform 0.2s, box-shadow 0.2s;
}

.dashboard-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1) !important;
}

.stat-card {
  border-radius: 12px;
  transition: transform 0.2s, box-shadow 0.2s;
  height: 100%;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1) !important;
}

.v-navigation-drawer {
  border-right: 1px solid #e0e0e0 !important;
}

.v-list-item--active {
  background-color: rgba(var(--v-theme-primary), 0.1) !important;
}
</style>
