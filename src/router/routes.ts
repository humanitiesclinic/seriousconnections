import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  // Landing
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/IndexPage.vue') }],
  },

  // Auth routes
  {
    path: '/auth',
    component: () => import('layouts/AuthLayout.vue'),
    children: [
      { path: 'login', component: () => import('pages/LoginPage.vue') },
      { path: 'signup', component: () => import('pages/SignupPage.vue') },
      { path: 'forgot-password', component: () => import('pages/ForgotPasswordPage.vue') },
      { path: 'signup-wizard', component: () => import('pages/SignupWizardPage.vue') },
    ],
  },

  // App routes (authenticated)
  {
    path: '/dashboard',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/DashboardPage.vue') }],
    meta: { requiresAuth: true },
  },
  {
    path: '/discover',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/DiscoverPage.vue') }],
    meta: { requiresAuth: true },
  },
  {
    path: '/matches',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/MatchesPage.vue') }],
    meta: { requiresAuth: true },
  },
  {
    path: '/messages',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/MessagesPage.vue') }],
    meta: { requiresAuth: true },
  },
  {
    path: '/chat',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/ChatPage.vue') }],
    meta: { requiresAuth: true },
  },
  {
    path: '/messages/:conversationId',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/ChatPage.vue') }],
    meta: { requiresAuth: true },
  },
  {
    path: '/profile',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      { path: 'view/:userId', component: () => import('pages/ProfileViewPage.vue') },
      { path: 'edit', component: () => import('pages/ProfileEditPage.vue'), meta: { requiresAuth: true } },
    ],
  },

  // Settings routes
  {
    path: '/settings',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      { path: 'account', component: () => import('pages/SettingsAccountPage.vue'), meta: { requiresAuth: true } },
      { path: 'billing', component: () => import('pages/SettingsBillingPage.vue'), meta: { requiresAuth: true } },
      { path: 'preferences', component: () => import('pages/SettingsPreferencesPage.vue'), meta: { requiresAuth: true } },
      { path: 'privacy', component: () => import('pages/SettingsPrivacyPage.vue'), meta: { requiresAuth: true } },
    ],
  },

  // Always leave this as last one
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
  },
];

export default routes;
