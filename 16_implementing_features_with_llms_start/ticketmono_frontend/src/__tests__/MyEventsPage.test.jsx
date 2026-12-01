import { describe, it, expect } from 'vitest'
import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'

import MyEventsPage from '../pages/organizer/MyEventsPage'
import { renderWithProviders } from '../test/renderWithProviders'
import { server } from '../test/server'

const MY_EVENTS_URL = 'http://localhost:8000/api/v1/my-events/'

describe('MyEventsPage', () => {
  it('shows a loading spinner while events are loading', () => {
    const { container } = renderWithProviders(<MyEventsPage />)

    expect(container.querySelector('.loading-spinner')).toBeInTheDocument()
  })

  it('lists each event with its sales and shows the totals', async () => {
    renderWithProviders(<MyEventsPage />)

    const row = (await screen.findByText('Indie Rock Night')).closest('tr')
    expect(within(row).getByText('November 14, 2026')).toBeInTheDocument()
    expect(within(row).getByText('The Aurora Room')).toBeInTheDocument()
    expect(within(row).getByText('12')).toBeInTheDocument()
    expect(within(row).getByText('$300.00')).toBeInTheDocument()
    expect(screen.getByText('Jazz Brunch')).toBeInTheDocument()

    expect(screen.getByText('Events').nextElementSibling).toHaveTextContent('2')
    expect(screen.getByText('Tickets sold', { selector: '.stat-title' }).nextElementSibling).toHaveTextContent('15')
    expect(screen.getByText('Revenue', { selector: '.stat-title' }).nextElementSibling).toHaveTextContent('$450.00')
  })

  it('shows an error message if the request fails', async () => {
    server.use(
      http.get(MY_EVENTS_URL, () => {
        return HttpResponse.json({ detail: 'Server error' }, { status: 500 })
      })
    )

    renderWithProviders(<MyEventsPage />)

    expect(
      await screen.findByText('Failed to load your events. Please try again later.')
    ).toBeInTheDocument()
  })

  it('shows a message when the organizer has no events', async () => {
    server.use(
      http.get(MY_EVENTS_URL, () => {
        return HttpResponse.json([])
      })
    )

    renderWithProviders(<MyEventsPage />)

    expect(await screen.findByText("You don't have any events yet.")).toBeInTheDocument()
  })
})
