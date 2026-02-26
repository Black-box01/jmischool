import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { createClient } from '@supabase/supabase-js';

// Create transporter with Gmail SMTP
const createTransporter = () => {
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.GMAIL_USER, // Email from environment variable
      pass: process.env.GMAIL_APP_PASSWORD  // App password from environment variable
    }
  });
};

// GET method to check if the API is working
export async function GET() {
  return NextResponse.json({ message: 'Email API is running' });
}

// Function to get admin email from Supabase settings
async function getAdminEmail() {
  try {
    // Initialize Supabase client
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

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
}

// POST method to send emails
export async function POST(request: Request) {
  try {
    const { subject, message, recipients } = await request.json();

    // Validate input
    if (!subject || !message) {
      return NextResponse.json(
        { error: 'Missing required fields: subject, message' },
        { status: 400 }
      );
    }

    let toAddress: string | string[];

    if (recipients && Array.isArray(recipients) && recipients.length > 0) {
      toAddress = recipients.join(', ');
    } else if (recipients && typeof recipients === 'string') {
      toAddress = recipients;
    } else {
      // Get admin email from Supabase settings
      const adminEmail = await getAdminEmail();
      if (!adminEmail) {
        return NextResponse.json(
          { error: 'Admin email not configured' },
          { status: 500 }
        );
      }
      toAddress = adminEmail;
    }

    // Create transporter
    const transporter = createTransporter();

    // Define email options
    const mailOptions = {
      from: process.env.GMAIL_USER, // Sender address from environment variable
      to: toAddress,                // Recipient address
      subject: subject,             // Subject line
      text: message                 // Plain text body
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);
    
    return NextResponse.json({ 
      message: 'Email sent successfully', 
      messageId: info.messageId 
    });
  } catch (error: any) {
    console.error('Error sending email:', error);
    return NextResponse.json(
      { error: 'Failed to send email', details: error.message },
      { status: 500 }
    );
  }
}