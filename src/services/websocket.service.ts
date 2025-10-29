import { Elysia } from 'elysia';
import WebSocket from 'ws';

export interface WebSocketMessage {
  type: 'event_created' | 'event_updated' | 'event_deleted' | 'event_approved' | 'rsvp_created' | 'rsvp_updated' | 'rsvp_deleted';
  data: any;
  timestamp: string;
}

export class WebSocketService {
  private connections: Map<string, WebSocket> = new Map();
  private eventSubscribers: Set<string> = new Set();
  private rsvpSubscribers: Set<string> = new Set();

  /**
   * Add a new WebSocket connection
   */
  addConnection(connectionId: string, ws: WebSocket) {
    this.connections.set(connectionId, ws);
    console.log(`WebSocket connection added: ${connectionId}`);
  }

  /**
   * Remove a WebSocket connection
   */
  removeConnection(connectionId: string) {
    this.connections.delete(connectionId);
    this.eventSubscribers.delete(connectionId);
    this.rsvpSubscribers.delete(connectionId);
    console.log(`WebSocket connection removed: ${connectionId}`);
  }

  /**
   * Subscribe to event updates
   */
  subscribeToEvents(connectionId: string) {
    this.eventSubscribers.add(connectionId);
    console.log(`Connection ${connectionId} subscribed to event updates`);
  }

  /**
   * Subscribe to RSVP updates
   */
  subscribeToRSVPs(connectionId: string) {
    this.rsvpSubscribers.add(connectionId);
    console.log(`Connection ${connectionId} subscribed to RSVP updates`);
  }

  /**
   * Broadcast event updates to all subscribers
   */
  broadcastEventUpdate(type: WebSocketMessage['type'], data: any) {
    const message: WebSocketMessage = {
      type,
      data,
      timestamp: new Date().toISOString()
    };

    this.eventSubscribers.forEach(connectionId => {
      const ws = this.connections.get(connectionId);
      if (ws && ws.readyState === WebSocket.OPEN) {
        try {
          ws.send(JSON.stringify(message));
        } catch (error) {
          console.error(`Failed to send message to ${connectionId}:`, error);
          this.removeConnection(connectionId);
        }
      }
    });

    console.log(`Broadcasted event update: ${type} to ${this.eventSubscribers.size} subscribers`);
  }

  /**
   * Broadcast RSVP updates to all subscribers
   */
  broadcastRSVPUpdate(type: WebSocketMessage['type'], data: any) {
    const message: WebSocketMessage = {
      type,
      data,
      timestamp: new Date().toISOString()
    };

    this.rsvpSubscribers.forEach(connectionId => {
      const ws = this.connections.get(connectionId);
      if (ws && ws.readyState === WebSocket.OPEN) {
        try {
          ws.send(JSON.stringify(message));
        } catch (error) {
          console.error(`Failed to send message to ${connectionId}:`, error);
          this.removeConnection(connectionId);
        }
      }
    });

    console.log(`Broadcasted RSVP update: ${type} to ${this.rsvpSubscribers.size} subscribers`);
  }

  /**
   * Broadcast to all connections
   */
  broadcastToAll(type: WebSocketMessage['type'], data: any) {
    const message: WebSocketMessage = {
      type,
      data,
      timestamp: new Date().toISOString()
    };

    this.connections.forEach((ws, connectionId) => {
      if (ws.readyState === WebSocket.OPEN) {
        try {
          ws.send(JSON.stringify(message));
        } catch (error) {
          console.error(`Failed to send message to ${connectionId}:`, error);
          this.removeConnection(connectionId);
        }
      }
    });

    console.log(`Broadcasted to all: ${type} to ${this.connections.size} connections`);
  }

  /**
   * Get connection statistics
   */
  getStats() {
    return {
      totalConnections: this.connections.size,
      eventSubscribers: this.eventSubscribers.size,
      rsvpSubscribers: this.rsvpSubscribers.size
    };
  }
}

// Global WebSocket service instance
export const wsService = new WebSocketService();
