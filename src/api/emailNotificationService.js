// emailNotificationService.js - Service for sending email notifications for CRUD operations

// Function to get admin email from Supabase settings
// const getAdminEmail = async (supabase) => {
//   try {
//     const { data: settings, error } = await supabase
//       .from('jmis_settings')
//       .select('adminEmail')
//       .limit(1);

//     if (error) {
//       console.error('Error fetching admin email from settings:', error);
//       return null;
//     }

//     return settings && settings.length > 0 ? settings[0].adminEmail : null;
//   } catch (error) {
//     console.error('Error getting admin email:', error);
//     return null;
//   }
// };

// Function to get admin email from Supabase settings
const getAdminEmail = async (supabase) => {
  try {
    const { data: settings, error } = await supabase
      .from('jmis_settings')
      .select('adminEmail')
      .limit(1);

    if (error) {
      console.error('Error fetching admin email from settings:', error);
      return null;
    }

    return settings && settings.length > 0 ? settings[0].adminEmail : null;
  } catch (error) {
    console.error('Error getting admin email:', error);
    return null;
  }
};

// Function to send email notification
const sendEmailNotification = async (supabase, subject, message, recipients = null) => {
  try {
    // If no recipients provided, ensure admin email is configured
    let adminEmail = null;
    if (!recipients) {
        adminEmail = await getAdminEmail(supabase);
        
        if (!adminEmail) {
          console.warn('Admin email not configured in jmis_settings');
          return { success: false, error: 'Admin email not configured' };
        }
    }

    // Send email via API
    const response = await fetch('/api/send-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        subject: subject,
        message: message,
        recipients: recipients
      })
    });

    const result = await response.json();
    
    if (response.ok) {
      console.log('Email sent successfully to:', recipients ? (Array.isArray(recipients) ? recipients.join(', ') : recipients) : adminEmail);
      console.log('Message ID:', result.messageId);
      return { success: true, messageId: result.messageId };
    } else {
      console.error('Error sending email:', result.error);
      return { success: false, error: result.error };
    }
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendEmailNotification,
  getAdminEmail
};