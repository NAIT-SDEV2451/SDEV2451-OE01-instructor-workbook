import { useMyEvents } from '../../hooks/useMyEvents'

function formatDate(dateTime) {
  return new Date(dateTime).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatMoney(amount) {
  return `$${parseFloat(amount).toFixed(2)}`
}

function MyEventsPage() {
  const { data: events, isLoading, isError } = useMyEvents()

  if (isLoading) {
    return (
      <div className="flex justify-center mt-12">
        <span className="loading loading-spinner loading-lg" />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="alert alert-error">
          <span>Failed to load your events. Please try again later.</span>
        </div>
      </div>
    )
  }

  if (events.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">My Events</h1>
        <p className="text-base-content/60">You don't have any events yet.</p>
      </div>
    )
  }

  const totalTicketsSold = events.reduce((sum, event) => sum + event.tickets_sold, 0)
  const totalRevenue = events.reduce((sum, event) => sum + parseFloat(event.revenue), 0)

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">My Events</h1>

      <div className="stats shadow bg-base-100 w-full mb-6">
        <div className="stat">
          <div className="stat-title">Events</div>
          <div className="stat-value">{events.length}</div>
        </div>
        <div className="stat">
          <div className="stat-title">Tickets sold</div>
          <div className="stat-value">{totalTicketsSold}</div>
        </div>
        <div className="stat">
          <div className="stat-title">Revenue</div>
          <div className="stat-value">{formatMoney(totalRevenue)}</div>
        </div>
      </div>

      <div className="overflow-x-auto bg-base-100 rounded-box shadow">
        <table className="table">
          <thead>
            <tr>
              <th>Event</th>
              <th>Date</th>
              <th>Venue</th>
              <th className="text-right">Tickets sold</th>
              <th className="text-right">Revenue</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event.id}>
                <td className="font-semibold">{event.name}</td>
                <td>{formatDate(event.date_time)}</td>
                <td>{event.venue.name}</td>
                <td className="text-right">{event.tickets_sold}</td>
                <td className="text-right">{formatMoney(event.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default MyEventsPage
