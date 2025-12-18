<template>
  <v-app>
    <v-main class="auth-main">
      <v-container fluid class="fill-height pa-0">
        <v-row class="fill-height ma-0">
          <!-- Left Side - Branding -->
          <v-col cols="12" md="6" class="auth-brand-section d-none d-md-flex">
            <div class="brand-content">
              <v-icon size="64" color="white" class="mb-6">
                mdi-shield-check
              </v-icon>
              <h1 class="text-h3 font-weight-bold text-white mb-4">
                Welcome to Our Platform
              </h1>
              <p class="text-h6 text-white mb-8" style="opacity: 0.9;">
                Manage your projects, collaborate with your team, and achieve
                more together.
              </p>
              <div class="features-list">
                <div
                  v-for="feature in features"
                  :key="feature"
                  class="feature-item mb-4"
                >
                  <v-icon color="white" class="mr-3">mdi-check-circle</v-icon>
                  <span class="text-white">{{ feature }}</span>
                </div>
              </div>
            </div>
          </v-col>

          <!-- Right Side - Auth Forms -->
          <v-col cols="12" md="6" class="auth-form-section">
            <div class="form-container">
              <!-- Login Form -->
              <v-card v-if="isLogin" class="auth-card" elevation="0">
                <v-card-text class="pa-8">
                  <div class="text-center mb-8">
                    <h2 class="text-h4 font-weight-bold mb-2">
                      Sign In
                    </h2>
                    <p class="text-body-1 text-grey-darken-1">
                      Enter your credentials to access your account
                    </p>
                  </div>

                  <!-- Error Alert -->
                  <v-alert
                    v-if="error"
                    type="error"
                    variant="tonal"
                    closable
                    class="mb-4"
                    @click:close="error = ''"
                  >
                    {{ error }}
                  </v-alert>

                  <v-form ref="loginForm" @submit.prevent="handleLogin">
                    <v-text-field
                      v-model="loginData.email"
                      label="Email Address"
                      type="email"
                      prepend-inner-icon="mdi-email-outline"
                      variant="outlined"
                      density="comfortable"
                      :rules="[rules.required, rules.email]"
                      :disabled="loading"
                      class="mb-3"
                    ></v-text-field>

                    <v-text-field
                      v-model="loginData.password"
                      label="Password"
                      :type="showPassword ? 'text' : 'password'"
                      prepend-inner-icon="mdi-lock-outline"
                      :append-inner-icon="
                        showPassword ? 'mdi-eye-off' : 'mdi-eye'
                      "
                      @click:append-inner="showPassword = !showPassword"
                      variant="outlined"
                      density="comfortable"
                      :rules="[rules.required]"
                      :disabled="loading"
                      class="mb-2"
                    ></v-text-field>

                    <div class="d-flex justify-space-between align-center mb-6">
                      <v-checkbox
                        v-model="loginData.remember"
                        label="Remember me"
                        density="compact"
                        :disabled="loading"
                        hide-details
                      ></v-checkbox>
                      <a href="#" class="text-primary text-decoration-none">
                        Forgot password?
                      </a>
                    </div>

                    <v-btn
                      type="submit"
                      color="primary"
                      size="large"
                      block
                      :loading="loading"
                      :disabled="loading"
                      class="mb-4 text-none"
                      elevation="0"
                    >
                      Sign In
                    </v-btn>

                    <v-divider class="my-6">
                      <span class="text-grey px-4">OR</span>
                    </v-divider>

                    <v-btn
                      variant="outlined"
                      size="large"
                      block
                      :disabled="loading"
                      class="mb-3 text-none"
                      prepend-icon="mdi-google"
                    >
                      Continue with Google
                    </v-btn>

                    <v-btn
                      variant="outlined"
                      size="large"
                      block
                      :disabled="loading"
                      class="mb-6 text-none"
                      prepend-icon="mdi-github"
                    >
                      Continue with GitHub
                    </v-btn>

                    <div class="text-center">
                      <span class="text-grey-darken-1"
                        >Don't have an account?
                      </span>
                      <router-link
                        :to="{ name: 'Auth', query: { mode: 'signup' } }"
                        class="text-primary text-decoration-none font-weight-bold"
                      >
                        Sign Up
                      </router-link>
                    </div>
                  </v-form>
                </v-card-text>
              </v-card>

              <!-- Signup Form -->
              <v-card v-else class="auth-card" elevation="0">
                <v-card-text class="pa-8">
                  <div class="text-center mb-8">
                    <h2 class="text-h4 font-weight-bold mb-2">
                      Create Account
                    </h2>
                    <p class="text-body-1 text-grey-darken-1">
                      Sign up to get started with our platform
                    </p>
                  </div>

                  <!-- Error Alert -->
                  <v-alert
                    v-if="error"
                    type="error"
                    variant="tonal"
                    closable
                    class="mb-4"
                    @click:close="error = ''"
                  >
                    {{ error }}
                  </v-alert>

                  <v-form ref="signupForm" @submit.prevent="handleSignup">
                    <v-row>
                      <v-col cols="12" sm="6" class="py-0 pb-3">
                        <v-text-field
                          v-model="signupData.firstName"
                          label="First Name"
                          prepend-inner-icon="mdi-account-outline"
                          variant="outlined"
                          density="comfortable"
                          :rules="[rules.required]"
                          :disabled="loading"
                        ></v-text-field>
                      </v-col>
                      <v-col cols="12" sm="6" class="py-0 pb-3">
                        <v-text-field
                          v-model="signupData.lastName"
                          label="Last Name"
                          variant="outlined"
                          density="comfortable"
                          :rules="[rules.required]"
                          :disabled="loading"
                        ></v-text-field>
                      </v-col>
                    </v-row>

                    <v-text-field
                      v-model="signupData.email"
                      label="Email Address"
                      type="email"
                      prepend-inner-icon="mdi-email-outline"
                      variant="outlined"
                      density="comfortable"
                      :rules="[rules.required, rules.email]"
                      :disabled="loading"
                      class="mb-3"
                    ></v-text-field>

                    <v-text-field
                      v-model="signupData.password"
                      label="Password"
                      :type="showPassword ? 'text' : 'password'"
                      prepend-inner-icon="mdi-lock-outline"
                      :append-inner-icon="
                        showPassword ? 'mdi-eye-off' : 'mdi-eye'
                      "
                      @click:append-inner="showPassword = !showPassword"
                      variant="outlined"
                      density="comfortable"
                      :rules="[rules.required, rules.minLength]"
                      :disabled="loading"
                      class="mb-3"
                    ></v-text-field>

                    <v-text-field
                      v-model="signupData.confirmPassword"
                      label="Confirm Password"
                      :type="showConfirmPassword ? 'text' : 'password'"
                      prepend-inner-icon="mdi-lock-outline"
                      :append-inner-icon="
                        showConfirmPassword ? 'mdi-eye-off' : 'mdi-eye'
                      "
                      @click:append-inner="
                        showConfirmPassword = !showConfirmPassword
                      "
                      variant="outlined"
                      density="comfortable"
                      :rules="[rules.required, rules.passwordMatch]"
                      :disabled="loading"
                      class="mb-4"
                    ></v-text-field>

                    <v-checkbox
                      v-model="signupData.terms"
                      :rules="[rules.required]"
                      density="compact"
                      :disabled="loading"
                      class="mb-4"
                    >
                      <template v-slot:label>
                        <span class="text-body-2">
                          I agree to the
                          <a href="#" class="text-primary text-decoration-none"
                            >Terms of Service</a
                          >
                          and
                          <a href="#" class="text-primary text-decoration-none"
                            >Privacy Policy</a
                          >
                        </span>
                      </template>
                    </v-checkbox>

                    <v-btn
                      type="submit"
                      color="primary"
                      size="large"
                      block
                      :loading="loading"
                      :disabled="loading"
                      class="mb-4 text-none"
                      elevation="0"
                    >
                      Create Account
                    </v-btn>

                    <v-divider class="my-6">
                      <span class="text-grey px-4">OR</span>
                    </v-divider>

                    <v-btn
                      variant="outlined"
                      size="large"
                      block
                      :disabled="loading"
                      class="mb-3 text-none"
                      prepend-icon="mdi-google"
                    >
                      Sign up with Google
                    </v-btn>

                    <v-btn
                      variant="outlined"
                      size="large"
                      block
                      :disabled="loading"
                      class="mb-6 text-none"
                      prepend-icon="mdi-github"
                    >
                      Sign up with GitHub
                    </v-btn>

                    <div class="text-center">
                      <span class="text-grey-darken-1"
                        >Already have an account?
                      </span>
                      <router-link
                        :to="{ name: 'Auth', query: { mode: 'login' } }"
                        class="text-primary text-decoration-none font-weight-bold"
                      >
                        Sign In
                      </router-link>
                    </div>
                  </v-form>
                </v-card-text>
              </v-card>
            </div>
          </v-col>
        </v-row>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import axios from "axios";

const route = useRoute();
const router = useRouter();

const API_BASE_URL = import.meta.env.VITE_API_URL;

const showPassword = ref(false);
const showConfirmPassword = ref(false);
const loading = ref(false);
const error = ref("");

// Determine if login or signup based on query parameter
const isLogin = computed(() => {
  return route.query.mode !== "signup";
});

const loginData = ref({
  email: "",
  password: "",
  remember: false,
});

const signupData = ref({
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
  terms: false,
});

const features = [
  "Secure and encrypted data",
  "Real-time collaboration",
  "Advanced analytics dashboard",
  "24/7 customer support",
];

const rules = {
  required: (value) => !!value || "This field is required",
  email: (value) => {
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return pattern.test(value) || "Invalid email address";
  },
  minLength: (value) =>
    value.length >= 8 || "Password must be at least 8 characters",
  passwordMatch: (value) =>
    value === signupData.value.password || "Passwords do not match",
};

const handleLogin = async () => {
  error.value = "";
  loading.value = true;

  try {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: loginData.value.email,
      password: loginData.value.password,
      remember: loginData.value.remember,
    });

    if (response.data.success) {
      // Store token in localStorage
      localStorage.setItem("token", response.data.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.data.user));

      console.log("Login successful:", response.data);

      // Redirect to dashboard
      router.push({ name: "Dashboard" });
    }
  } catch (err) {
    console.error("Login error:", err);
    error.value =
      err.response?.data?.message || "Login failed. Please try again.";
  } finally {
    loading.value = false;
  }
};

const handleSignup = async () => {
  error.value = "";
  loading.value = true;

  try {
    const response = await axios.post(`${API_BASE_URL}/auth/signup`, {
      firstName: signupData.value.firstName,
      lastName: signupData.value.lastName,
      email: signupData.value.email,
      password: signupData.value.password,
    });

    if (response.data.success) {
      // Store token in localStorage
      localStorage.setItem("token", response.data.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.data.user));

      console.log("Signup successful:", response.data);

      // Redirect to dashboard
      router.push({ name: "Dashboard" });
    }
  } catch (err) {
    console.error("Signup error:", err);
    error.value =
      err.response?.data?.message || "Signup failed. Please try again.";
  } finally {
    loading.value = false;
  }
};

// Watch for query changes and reset forms
watch(
  () => route.query.mode,
  () => {
    // Reset forms when switching between login/signup
    loginData.value = { email: "", password: "", remember: false };
    signupData.value = {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
      terms: false,
    };
    showPassword.value = false;
    showConfirmPassword.value = false;
    error.value = "";
  }
);
</script>

<style scoped>
.auth-main {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.auth-brand-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px;
  position: relative;
  overflow: hidden;
}

.auth-brand-section::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('data:image/svg+xml,<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="2" fill="white" opacity="0.1"/></svg>');
  background-size: 50px 50px;
}

.brand-content {
  max-width: 500px;
  position: relative;
  z-index: 1;
}

.feature-item {
  display: flex;
  align-items: center;
  font-size: 1.1rem;
}

.auth-form-section {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.form-container {
  width: 100%;
  max-width: 480px;
}

.auth-card {
  background-color: white;
  border-radius: 16px;
}

.v-text-field {
  border-radius: 8px;
}

.v-btn {
  border-radius: 8px;
  text-transform: none;
  font-weight: 600;
}

.v-btn--variant-outlined {
  border-width: 2px;
}

@media (max-width: 960px) {
  .auth-form-section {
    padding: 16px;
  }

  .form-container {
    max-width: 100%;
  }
}
</style>
