import { afterEach, describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { Routes, Route } from 'react-router-dom'

import { AuthProvider } from '../contexts/AuthContext'
import { setStoredUser } from '../api/tokenStorage'
import Navbar from '../components/Navbar'
import ProtectedRoute from '../components/auth/ProtectedRoute'
import MyEventsPage from '../pages/organizer/MyEventsPage'
import { renderWithProviders } from '../test/renderWithProviders'

const organizer = { id: 1, username: 'alice_organizer', role: 'event_organizer' }
const regularUser = { id: 2, username: 'sam', role: 'user' }

function renderMyEventsRoute() {
  return renderWithProviders(
    <AuthProvider>
      <Routes>
        <Route path="/" element={<p>Home page</p>} />
        <Route
          path="/my-events"
          element={<ProtectedRoute role="event_organizer"><MyEventsPage /></ProtectedRoute>}
        />
      </Routes>
    </AuthProvider>,
    { initialEntries: ['/my-events'] }
  )
}

afterEach(() => {
  localStorage.clear()
})

describe('Navbar My Events link', () => {
  it('is shown to organizers', () => {
    setStoredUser(organizer)
    renderWithProviders(<AuthProvider><Navbar /></AuthProvider>)

    expect(screen.getByRole('link', { name: 'My Events' })).toBeInTheDocument()
  })

  it('is hidden from regular users', () => {
    setStoredUser(regularUser)
    renderWithProviders(<AuthProvider><Navbar /></AuthProvider>)

    expect(screen.queryByRole('link', { name: 'My Events' })).not.toBeInTheDocument()
  })
})

describe('My Events route', () => {
  it('lets organizers open the page', async () => {
    setStoredUser(organizer)
    renderMyEventsRoute()

    expect(await screen.findByRole('heading', { name: 'My Events' })).toBeInTheDocument()
  })

  it('redirects regular users to the home page', () => {
    setStoredUser(regularUser)
    renderMyEventsRoute()

    expect(screen.getByText('Home page')).toBeInTheDocument()
  })
})
