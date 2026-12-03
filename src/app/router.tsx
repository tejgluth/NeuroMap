import { createBrowserRouter } from 'react-router-dom'

import RootLayout from '../components/layout/RootLayout'
import RouteFallback from '../components/layout/RouteFallback'
import ErrorPage from '../pages/ErrorPage'
import HomePage from '../pages/HomePage'
import NotFoundPage from '../pages/NotFoundPage'
import type { RouteSeoHandle } from '../components/seo/RouteSeo'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    hydrateFallbackElement: <RouteFallback />,
    children: [
      { index: true, element: <HomePage />, handle: { seo: {} } satisfies RouteSeoHandle },
      {
        path: 'map',
        handle: { seo: { title: 'Map of Sensory-Friendly and Autism-Friendly Places', description: 'Search a map of places across the US rated by parents of autistic kids for noise, crowds, lighting, staff and parking. Find a calm place for your next outing.' } } satisfies RouteSeoHandle,
        lazy: async () => ({ Component: (await import('../pages/MapPage')).default }),
      },
      {
        path: 'places/:slug',
        lazy: async () => ({ Component: (await import('../pages/PlacePage')).default }),
      },
      {
        path: 'add-review',
        handle: { seo: { title: 'Add a Sensory Review', noindex: true } } satisfies RouteSeoHandle,
        lazy: async () => ({ Component: (await import('../pages/AddReviewPage')).default }),
      },
      {
        path: 'about',
        handle: { seo: { title: 'About NeuroMaps', description: 'What NeuroMaps is and why it exists: specific, honest sensory reviews of real places instead of a generic autism-friendly label.' } } satisfies RouteSeoHandle,
        lazy: async () => ({ Component: (await import('../pages/AboutPage')).default }),
      },
      {
        path: 'sign-in',
        handle: { seo: { title: 'Sign In', noindex: true } } satisfies RouteSeoHandle,
        lazy: async () => ({ Component: (await import('../pages/auth/SignInPage')).default }),
      },
      {
        path: 'sign-up',
        handle: { seo: { title: 'Create an Account', noindex: true } } satisfies RouteSeoHandle,
        lazy: async () => ({ Component: (await import('../pages/auth/SignUpPage')).default }),
      },
      {
        path: 'auth/confirm',
        handle: { seo: { title: 'Confirm Your Email', noindex: true } } satisfies RouteSeoHandle,
        lazy: async () => ({ Component: (await import('../pages/auth/ConfirmEmailPage')).default }),
      },
      {
        path: 'account',
        handle: { seo: { title: 'My Account', noindex: true } } satisfies RouteSeoHandle,
        lazy: async () => ({ Component: (await import('../pages/account/AccountPage')).default }),
      },
      {
        path: 'forgot-password',
        handle: { seo: { title: 'Forgot Password', noindex: true } } satisfies RouteSeoHandle,
        lazy: async () => ({ Component: (await import('../pages/auth/ForgotPasswordPage')).default }),
      },
      {
        path: 'reset-password',
        handle: { seo: { title: 'Reset Password', noindex: true } } satisfies RouteSeoHandle,
        lazy: async () => ({ Component: (await import('../pages/auth/ResetPasswordPage')).default }),
      },
      {
        path: 'terms',
        handle: { seo: { title: 'Terms of Service', description: 'The terms for using NeuroMaps, a parent-powered site for sensory-friendly place reviews.' } } satisfies RouteSeoHandle,
        lazy: async () => ({ Component: (await import('../pages/legal/TermsPage')).default }),
      },
      {
        path: 'privacy',
        handle: { seo: { title: 'Privacy Policy', description: 'How NeuroMaps collects, uses and protects the information you share with us.' } } satisfies RouteSeoHandle,
        lazy: async () => ({ Component: (await import('../pages/legal/PrivacyPage')).default }),
      },
      {
        path: 'contact',
        handle: { seo: { title: 'Contact Us', description: 'Get in touch with the NeuroMaps team with questions, corrections or partnership ideas.' } } satisfies RouteSeoHandle,
        lazy: async () => ({ Component: (await import('../pages/ContactPage')).default }),
      },
      {
        path: 'feedback',
        handle: { seo: { title: 'Share Feedback', description: 'Tell the NeuroMaps team what would make the site more useful for your family.' } } satisfies RouteSeoHandle,
        lazy: async () => ({ Component: (await import('../pages/FeedbackPage')).default }),
      },
      {
        path: 'places',
        lazy: async () => ({ Component: (await import('../pages/PlacesDirectoryPage')).default }),
      },
      {
        path: 'states/:state',
        lazy: async () => ({ Component: (await import('../pages/StatePage')).default }),
      },
      {
        path: '*',
        element: <NotFoundPage />,
        handle: { seo: { title: 'Page not found', noindex: true } } satisfies RouteSeoHandle,
      },
    ],
  },
])
