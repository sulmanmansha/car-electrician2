import mongoose from 'mongoose';

let connectionPromise;

export async function connectToDatabase() {
  if (mongoose.connection.readyState === 1) return mongoose;

  if (!connectionPromise) {
    const uri = process.env.MONGODB_URI?.trim();

    if (!uri) {
      throw new Error('MONGODB_URI must be configured.');
    }

    connectionPromise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 10000,
      })
      .catch((error) => {
        connectionPromise = undefined;
        throw error;
      });
  }

  return connectionPromise;
}

export async function ensureDatabase(req, res, next) {
  try {
    await connectToDatabase();
    next();
  } catch (error) {
    console.error('Database connection error:', error);
    res.status(503).json({
      success: false,
      message: 'Database is temporarily unavailable. Please try again.',
    });
  }
}
