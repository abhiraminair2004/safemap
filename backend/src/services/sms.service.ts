import twilio from 'twilio';
 
// Only create client if Twilio credentials exist in .env
const twilioClient = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN
  ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  : null;
 
export async function sendSOSSMS(
  toPhone: string,
  emergencyType: string,
  lat: number,
  lng: number,
  userName: string
) {
  const mapsLink = `https://maps.google.com/?q=${lat},${lng}`;
  const message = [
    `🚨 SOS ALERT from ${userName}`,
    `Emergency: ${emergencyType.toUpperCase()}`,
    `Live location: ${mapsLink}`,
    `Sent via SafeMap`
  ].join('\n');
 
  if (!twilioClient) {
    // Development mode: just log instead of sending
    console.log('\n--- SMS (dev mode, Twilio not configured) ---');
    console.log('To:', toPhone);
    console.log(message);
    console.log('-------------------------------------------\n');
    return { success: true, dev: true };
  }
 
  await twilioClient.messages.create({
    body: message,
    from: process.env.TWILIO_PHONE!,
    to: toPhone
  });
 
  return { success: true };
}
