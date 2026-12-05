import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import DOMPurify from 'isomorphic-dompurify';

const resend = new Resend(process.env.RESEND_API_KEY);

const LIMITS = {
  name: 100,
  email: 254,
  message: 5000,
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Simple in-memory fixed-window rate limiter (per server instance).
const RATE_LIMIT = { windowMs: 60_000, max: 5 };
const rateMap = new Map();

function isRateLimited(key) {
  const now = Date.now();
  const entry = rateMap.get(key);
  if (!entry || now - entry.windowStart >= RATE_LIMIT.windowMs) {
    rateMap.set(key, { windowStart: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT.max;
}

// Periodically drop expired entries to bound memory.
function cleanupRateMap() {
  const now = Date.now();
  for (const [key, entry] of rateMap) {
    if (now - entry.windowStart >= RATE_LIMIT.windowMs) {
      rateMap.delete(key);
    }
  }
}

// Helper function to sanitize HTML
function sanitizeInput(input) {
  // Convert to string in case input is not a string
  const str = String(input || '');
  // Sanitize and return
  return DOMPurify.sanitize(str);
}

export async function POST(request) {
  try {
    // Rate limit by client IP
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      'unknown';
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { message: 'Too many requests. Please try again later.' },
        { status: 429, headers: { 'Retry-After': '60' } }
      );
    }
    // Opportunistic cleanup (cheap, bounded)
    if (rateMap.size > 1000) cleanupRateMap();

    // Reject non-JSON bodies
    if (!request.headers.get('content-type')?.includes('application/json')) {
      return NextResponse.json(
        { message: 'Unsupported content type' },
        { status: 415 }
      );
    }

    const { name, email, message } = await request.json();

    // Validate presence
    if (!name || !email || !message) {
      return NextResponse.json(
        { message: 'All fields are required' },
        { status: 400 }
      );
    }

    // Enforce length caps
    if (
      String(name).length > LIMITS.name ||
      String(email).length > LIMITS.email ||
      String(message).length > LIMITS.message
    ) {
      return NextResponse.json(
        { message: 'One or more fields exceed the maximum length' },
        { status: 400 }
      );
    }

    // Validate email format
    if (!EMAIL_RE.test(String(email))) {
      return NextResponse.json(
        { message: 'Invalid email address' },
        { status: 400 }
      );
    }

    // Sanitize all inputs
    const sanitizedName = sanitizeInput(name);
    const sanitizedEmail = sanitizeInput(email);
    const sanitizedMessage = sanitizeInput(message);

    // Send email using Resend
    const { data, error } = await resend.emails.send({
      from: 'Portfolio Contact <onboarding@resend.dev>',
      to: 'jan.peiro@protonmail.com',
      reply_to: sanitizedEmail,
      subject: `New Contact Form Submission from ${sanitizedName}`,
      text: `
        You've received a new message from your portfolio contact form.
        
        Name: ${sanitizedName}
        Email: ${sanitizedEmail}
        
        Message:
        ${sanitizedMessage}
      `,
      html: `
        <h2>New Contact Form Submission</h2>
        <p>You've received a new message from your portfolio contact form.</p>
        <p><strong>Name:</strong> ${sanitizedName}</p>
        <p><strong>Email:</strong> ${sanitizedEmail}</p>
        <p><strong>Message:</strong></p>
        <p>${sanitizedMessage.replace(/\n/g, '<br>')}</p>
      `,
    });

    if (error) {
      console.error('Resend error:', error);
      return NextResponse.json(
        { message: 'Failed to send email' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: 'Message sent successfully!', data },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('Server error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
