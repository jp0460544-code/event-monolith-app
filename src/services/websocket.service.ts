import { Elysia } from 'elysia'

// Store connected WebSocket clients
const connectedClients = new Set<any>()

export const websocketService = new Elysia()
  .ws('/ws', {
    open(ws) {
      console.log('WebSocket client connected')
      connectedClients.add(ws)
      
      // Send welcome message
      ws.send({
        type: 'connection',
        message: 'Connected to Event Management WebSocket',
        timestamp: new Date().toISOString()
      })
    },
    close(ws) {
      console.log('WebSocket client disconnected')
      connectedClients.delete(ws)
    },
    message(ws, message) {
      console.log('Received message:', message)
      
      // Echo the message back to the client
      ws.send({
        type: 'echo',
        data: message,
        timestamp: new Date().toISOString()
      })
    }
  })

// Broadcast function to send messages to all connected clients
export const broadcastToClients = (data: any) => {
  const message = {
    type: 'broadcast',
    data,
    timestamp: new Date().toISOString()
  }
  
  connectedClients.forEach(client => {
    try {
      client.send(message)
    } catch (error) {
      console.error('Error sending message to client:', error)
      connectedClients.delete(client)
    }
  })
}

// Specific broadcast functions for different events
export const broadcastEventUpdate = (event: any, action: string) => {
  broadcastToClients({
    type: 'event_update',
    action,
    event,
    message: `Event "${event.title}" has been ${action}`
  })
}

export const broadcastRSVPUpdate = (rsvp: any, event: any, action: string) => {
  broadcastToClients({
    type: 'rsvp_update',
    action,
    rsvp,
    event,
    message: `New RSVP for event "${event.title}"`
  })
}

export const broadcastEventApproval = (event: any) => {
  broadcastToClients({
    type: 'event_approval',
    event,
    message: `Event "${event.title}" has been approved`
  })
}
