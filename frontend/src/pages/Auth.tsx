import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import AuthSectionOne from '@/components/ui/auth-section-1'

export default function Auth() {
  const { loginMock, loading } = useAuthStore()
  const navigate = useNavigate()

  const handleRoleLogin = async (role: 'user' | 'technician' | 'admin') => {
    await loginMock(role)
    if (role === 'admin') navigate('/admin')
    else if (role === 'technician') navigate('/pro-dashboard')
    else navigate('/dashboard')
  }

  const handleEmailLogin = async (_email: string, _password: string) => {
    // For sandbox, email login defaults to user role
    await handleRoleLogin('user')
  }

  return (
    <AuthSectionOne
      onEmailLogin={handleEmailLogin}
      onGoogleLogin={() => handleRoleLogin('user')}
      onAppleLogin={() => handleRoleLogin('user')}
      onSandboxLogin={handleRoleLogin}
      loading={loading}
      brandName="FIXIT"
      tagline="AI-Powered Home Maintenance"
      heroTitle={
        <>
          Fix fast,
          <br />
          Live better
        </>
      }
      heroCtaLabel="Explore our services"
      heroCtaHref="/"
    />
  )
}
