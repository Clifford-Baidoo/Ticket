// This is a placeholder for standard email/SMS notifications
// You can uncomment Resend integration once your API key is ready.
// import { Resend } from 'resend'
// const resend = new Resend(process.env.RESEND_API_KEY)

export async function notifyNewTicket(ticketNumber: string, priority: string, title: string) {
  console.log(`[WORKFLOW LOG] New template evaluated for ${ticketNumber}. Priority: ${priority}.`)
  
  if (priority === 'critical') {
    // In-app Logic: Create record in 'notifications' table
    console.log(`[ALERT] Triggering immediate CRITICAL Escalation Email to all agents!`)
    /* 
    try {
      await resend.emails.send({
        from: 'it-helpdesk@umat.edu.gh',
        to: 'it-agents@umat.edu.gh', // broadcast list
        subject: `CRITICAL TICKET ALERT: ${ticketNumber}`,
        html: `<p>A user submitted a critical incident. Please respond immediately.</p>`
      })
    } catch (e) {
      console.error('Failed to send Resend email', e)
    }
    */
  }
}

export async function notifyStatusUpdate(ticketNumber: string, newStatus: string, requesterEmail?: string) {
  console.log(`[WORKFLOW LOG] Sending status update to ${requesterEmail}: Ticket ${ticketNumber} is now ${newStatus}.`)
}

export async function notifyAssignment(ticketNumber: string, agentName: string) {
  console.log(`[WORKFLOW LOG] Assigment notification: Agent ${agentName} has been assigned to ticket ${ticketNumber}.`)
}
