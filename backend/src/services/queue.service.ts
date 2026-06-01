import { Queue, Worker } from 'bullmq';
import { sendSOSSMS } from './sms.service';
 
// BullMQ connects to Redis (which is already running in Docker)
const connection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379')
};
 
// PRODUCER: your API adds jobs to this queue
export const alertQueue = new Queue('alerts', { connection });
 
// CONSUMER: this worker picks up jobs and processes them in background
// It runs in the SAME Node.js process but asynchronously
const alertWorker = new Worker('alerts', async (job) => {
  console.log(`Processing alert job ${job.id}: ${job.data.emergencyType}`);
 
  const { emergencyType, lat, lng, contactPhone, userName } = job.data;
 
  if (contactPhone) {
    await sendSOSSMS(contactPhone, emergencyType, lat, lng, userName || 'SafeMap User');
  }
 
  console.log(`Alert job ${job.id} completed`);
  return { success: true };
}, { connection });
 
alertWorker.on('completed', (job) => {
  console.log(`Job ${job.id} completed successfully`);
});
 
alertWorker.on('failed', (job, err) => {
  console.error(`Job ${job?.id} failed: ${err.message}`);
});
 
export { alertWorker };
