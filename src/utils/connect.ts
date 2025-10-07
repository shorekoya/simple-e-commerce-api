import mongoose from 'mongoose';
import logger from './logger';

async function connect() {
  const dbUri = process.env.DB_URI;

  if (!dbUri) {
    logger.error('DB_URI is not defined in environment variables');
    process.exit(1);
  }

  try {
    await mongoose.connect(dbUri);
    logger.info('Database connected successfully');
  } catch (error) {
    logger.error('Database connection error:');
    process.exit(1);
  }
}

export default connect;
