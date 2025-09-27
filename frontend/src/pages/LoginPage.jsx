import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Mail, Lock, Eye, EyeOff, Bot } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { login, loading } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    const result = await login(data.email, data.password);
    if (result.success) {
      navigate('/chat');
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 ${
      isDark ? 'bg-[#171717]' : 'bg-[#ffffff]'
    }`}>
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-[#10a37f] rounded-full">
              <Bot className="w-8 h-8 text-white" />
            </div>
          </div>
          <h2 className={`text-3xl font-bold ${
            isDark ? 'text-[#ececf1]' : 'text-[#0d0d0d]'
          }`}>
            Welcome Back
          </h2>
          <p className={`mt-2 ${
            isDark ? 'text-[#c5c5d2]' : 'text-[#4a4a4a]'
          }`}>
            Sign in to your AI Chatbot account
          </p>
        </div>

        {/* Login Form */}
        <div className={`rounded-xl shadow-2xl p-8 space-y-6 ${
          isDark ? 'bg-[#1e1e1e]' : 'bg-[#ffffff]'
        }`}>
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            {/* Email Field */}
            <div>
              <label htmlFor="email" className={`block text-sm font-medium mb-2 ${
                isDark ? 'text-[#ececf1]' : 'text-[#0d0d0d]'
              }`}>
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className={`h-5 w-5 ${
                    isDark ? 'text-[#8e8ea0]' : 'text-[#8e8ea0]'
                  }`} />
                </div>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  className={`block w-full pl-10 pr-3 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10a37f] focus:border-transparent transition-colors ${
                    errors.email 
                      ? 'border-red-500 focus:ring-red-500' 
                      : isDark ? 'border-[#2a2a2a] bg-[#171717] text-[#ececf1]' : 'border-[#e5e5e5] bg-[#ffffff] text-[#0d0d0d]'
                  }`}
                  placeholder="Enter your email"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^\S+@\S+$/i,
                      message: 'Please enter a valid email address',
                    },
                  })}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className={`block text-sm font-medium mb-2 ${
                isDark ? 'text-[#ececf1]' : 'text-[#0d0d0d]'
              }`}>
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className={`h-5 w-5 ${
                    isDark ? 'text-[#8e8ea0]' : 'text-[#8e8ea0]'
                  }`} />
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={`block w-full pl-10 pr-12 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#10a37f] focus:border-transparent transition-colors ${
                    errors.password 
                      ? 'border-red-500 focus:ring-red-500' 
                      : isDark ? 'border-[#2a2a2a] bg-[#171717] text-[#ececf1]' : 'border-[#e5e5e5] bg-[#ffffff] text-[#0d0d0d]'
                  }`}
                  placeholder="Enter your password"
                  {...register('password', {
                    required: 'Password is required',
                  })}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className={`h-5 w-5 ${
                      isDark ? 'text-[#8e8ea0] hover:text-[#c5c5d2]' : 'text-[#8e8ea0] hover:text-[#4a4a4a]'
                    }`} />
                  ) : (
                    <Eye className={`h-5 w-5 ${
                      isDark ? 'text-[#8e8ea0] hover:text-[#c5c5d2]' : 'text-[#8e8ea0] hover:text-[#4a4a4a]'
                    }`} />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || loading}
              className={`group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-[#10a37f] hover:bg-[#0d8f71] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#10a37f] disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 ${
                isDark ? 'focus:ring-offset-[#171717]' : 'focus:ring-offset-[#ffffff]'
              }`}
            >
              {isSubmitting || loading ? (
                <div className="flex items-center">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Signing In...
                </div>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Sign Up Link */}
          <div className="text-center">
            <p className={`text-sm ${
              isDark ? 'text-[#c5c5d2]' : 'text-[#4a4a4a]'
            }`}>
              Don't have an account?{' '}
              <Link
                to="/signup"
                className={`font-medium transition-colors ${
                  isDark ? 'text-[#10a37f] hover:text-[#0d8f71]' : 'text-[#10a37f] hover:text-[#0d8f71]'
                }`}
              >
                Create one here
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center">
          <p className={`text-xs ${
            isDark ? 'text-[#8e8ea0]' : 'text-[#8e8ea0]'
          }`}>
            Powered by AI
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
