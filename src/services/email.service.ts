import nodemailer from 'nodemailer'

// Ethereal configuration
const transporter = nodemailer.createTransporter({
  host: 'smtp.ethereal.email',
  port: 587,
  secure: false,
  auth: {
    user: process.env.ETHEREAL_USERNAME || 'ethereal.user@ethereal.email',
    pass: process.env.ETHEREAL_PASSWORD || 'ethereal.password'
  }
})

export const emailService = {
  async sendWelcomeEmail(email: string) {
    try {
      const info = await transporter.sendMail({
        from: '"Event Management App" <noreply@eventapp.com>',
        to: email,
        subject: 'Welcome to Event Management App!',
        html: `
          <h2>Welcome to Event Management App!</h2>
          <p>Thank you for signing up. You can now:</p>
          <ul>
            <li>Create and manage events (if you're an organizer)</li>
            <li>RSVP to events</li>
            <li>Receive real-time updates</li>
          </ul>
          <p>Happy event planning!</p>
        `,
        text: `
          Welcome to Event Management App!
          
          Thank you for signing up. You can now:
          - Create and manage events (if you're an organizer)
          - RSVP to events
          - Receive real-time updates
          
          Happy event planning!
        `
      })

      console.log('Welcome email sent:', info.messageId)
      console.log('Preview URL:', nodemailer.getTestMessageUrl(info))
      
      return {
        success: true,
        messageId: info.messageId,
        previewUrl: nodemailer.getTestMessageUrl(info)
      }
    } catch (error) {
      console.error('Failed to send welcome email:', error)
      throw error
    }
  },

  async sendEventNotification(email: string, eventTitle: string, action: string) {
    try {
      const info = await transporter.sendMail({
        from: '"Event Management App" <noreply@eventapp.com>',
        to: email,
        subject: `Event Update: ${eventTitle}`,
        html: `
          <h2>Event Update</h2>
          <p>The event "${eventTitle}" has been ${action}.</p>
          <p>Check the app for more details!</p>
        `,
        text: `
          Event Update
          
          The event "${eventTitle}" has been ${action}.
          Check the app for more details!
        `
      })

      console.log('Event notification sent:', info.messageId)
      return {
        success: true,
        messageId: info.messageId
      }
    } catch (error) {
      console.error('Failed to send event notification:', error)
      throw error
    }
  }
}
