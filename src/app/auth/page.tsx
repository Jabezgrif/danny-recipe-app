"use client";
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ToastContainer, toast } from 'react-toastify';
import Parse from '@/lib/parseConfig';
import { useAuth } from '@/app/AuthContext';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  const [signupName, setSignupName] = useState('');
  const [saving, setSaving] = useState(false)
  const [loggingIn, setLoggingIn] = useState(false)
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { setUser } = useAuth();
  useEffect(() => {
    const currentUser = Parse.User.current();
    if (currentUser) {
      router.push('/');
    }
  }, [router]);

  const handleLogin = async () => {
    if (!loginEmail || !loginPassword) {
      toast.error('Please fill in all fields');
      return;
    }
    try {
      setLoggingIn(true)
      const user = await toast.promise(
        Parse.User.logIn(loginEmail, loginPassword),
        {
          pending: 'Logging in...',
          success: 'Logged in successfully!',
          error: 'Login failed. Please check your credentials.',
        });
      setUser(user);
      console.log('Logged in user:', user);
      router.push('/');
    } catch (error) {
      console.error('Error logging in:', error);
      toast.error('Error logging in');
    } finally {
      setLoggingIn(false)
    }
  };
  const handleSignup = async () => {
    if (!signupEmail || !signupPassword || !signupConfirmPassword || !signupName) {
      toast.error('Please fill in all fields');
      return;
    }
    if (signupPassword !== signupConfirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    try {
      setSaving(true)
      const user = await toast.promise(
        Parse.User.signUp(signupEmail, signupPassword, { name: signupName }),
        {
          pending: 'Creating account...',
          success: 'Account created successfully!',
          error: 'Error creating account. Please try again.',
        });
      setUser(user);
      console.log('Signed up user:', user);
      router.push('/');
    } catch (error) {
      console.error('Error signing up:', error);
      toast.error('Error signing up');
    } finally {
      setSaving(false)
    }
  };
  const handleForgotPassword = async () => {
    if (!loginEmail.trim()) {
      toast.error("Please enter your email address.");
      return;
    }

    try {
      await toast.promise(
        Parse.User.requestPasswordReset(loginEmail.trim()),
        {
          pending: "Sending password reset email...",
          success: "Password reset email sent!",
          error: "Failed to send reset email",
        }
      );
    } catch (error: any) {
      toast.error(error.message || "An unexpected error occurred.");
    }
  };
  return (
    <div className="flex min-h-screen items-center justify-center bg-columbia_blue py-10">
      <div className="relative flex flex-col items-center justify-center w-full max-w-md px-6 py-8 bg-white rounded-xl shadow-lg">
        <img
          src="/main_logo.png"
          className="w-20 h-20 mb-4 rounded-md"
          alt="brand-logo"
        />
        <h2 className="text-center text-3xl font-header text-chocolate mb-4">Danny's Delightful Bakes</h2>
        <h3 className="text-center text-xl font-semibold text-chocolate mb-6">
          {isLogin ? "Sign in" : "Create your account"}
        </h3>
        {isLogin ? (
          <form className="w-full space-y-4" onSubmit={async (e) => {
            e.preventDefault()
            await handleLogin()
          }}>
            <div>
              <label htmlFor="loginEmail" className="text-sm text-chocolate block mb-1">
                Email address
              </label>
              <input
                id="loginEmail"
                type="email"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blush"
                placeholder="Enter your email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="loginPassword" className="text-sm text-chocolate block mb-1">
                Password
              </label>
              <input
                id="loginPassword"
                type="password"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blush"
                placeholder="Enter your password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="rememberMe"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                />
                <label htmlFor="rememberMe" className="ml-2 block text-sm text-gray-600">
                  Remember me
                </label>
              </div>
              <button
                type="button"
                className="text-chocolate hover:underline font-medium"
                onClick={handleForgotPassword}
              >
                Forgot Password?
              </button>
            </div>
            <button
              type="submit"
              className="w-full py-2 bg-meat_brown text-white font-semibold rounded-lg hover:bg-meat_brown/50 transition"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
            <p className="text-center text-sm text-gray-600 mt-2">
              New on our platform?{" "}
              <button
                type="button"
                className="text-chocolate hover:underline font-medium"
                onClick={() => setIsLogin(false)}
              >
                Create an account
              </button>
            </p>
          </form>
        ) : (
          <form className="w-full space-y-4" onSubmit={handleSignup}>
            <div>
              <label htmlFor="signupName" className="text-sm text-chocolate block mb-1">
                Name
              </label>
              <input
                id="signupName"
                type="text"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blush"
                placeholder="Your name"
                value={signupName}
                onChange={(e) => setSignupName(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="signupEmail" className="text-sm text-chocolate block mb-1">
                Email address
              </label>
              <input
                id="signupEmail"
                type="email"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blush"
                placeholder="Enter your email"
                value={signupEmail}
                onChange={(e) => setSignupEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="signupPassword" className="text-sm text-chocolate block mb-1">
                Password
              </label>
              <input
                id="signupPassword"
                type="password"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blush"
                placeholder="Create a password"
                value={signupPassword}
                onChange={(e) => setSignupPassword(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="signupConfirmPassword" className="text-sm text-chocolate block mb-1">
                Confirm Password
              </label>
              <input
                id="signupConfirmPassword"
                type="password"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blush"
                placeholder="Confirm your password"
                value={signupConfirmPassword}
                onChange={(e) => setSignupConfirmPassword(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 bg-meat_brown text-white font-semibold rounded-lg hover:bg-meat_brown/50 transition"
              disabled={loading}
            >
              {loading ? "Registering..." : "Sign up"}
            </button>
            <p className="text-center text-sm text-gray-600 mt-2">
              Already have an account?{" "}
              <button
                type="button"
                className="text-chocolate hover:underline font-medium"
                onClick={() => setIsLogin(true)}
              >
                Sign in
              </button>
            </p>
          </form>
        )}
        <div className="w-full flex items-center my-4">
          <div className="flex-grow border-t border-gray-200"></div>
          <span className="mx-2 text-gray-400 text-xs">or</span>
          <div className="flex-grow border-t border-gray-200"></div>
        </div>
        <button
          className="w-full flex items-center justify-center gap-2 py-2 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          type="button"
          onClick={() => toast.info("Google sign-in coming soon!")}
        >
          <img
            src="https://cdn.flyonui.com/fy-assets/blocks/marketing-ui/brand-logo/google-icon.png"
            alt="google icon"
            className="w-5 h-5"
          />
          <span className="text-gray-700 font-medium">Sign in with Google</span>
        </button>
      </div>
    </div>
  );
}