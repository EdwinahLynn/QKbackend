const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

const connectDB = async () => {
    try {
        // Try connecting to the provided URI first
        await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${mongoose.connection.host}`);
    } catch (error) {
        console.warn(`Could not connect to ${process.env.MONGO_URI}, falling back to Memory Server. Error: ${error.message}`);

        try {
            mongoServer = await MongoMemoryServer.create();
            const mongoUri = mongoServer.getUri();
            await mongoose.connect(mongoUri);
            console.log(`MongoDB (Memory) Connected: ${mongoUri}`);
        } catch (memError) {
            console.error(`Error connecting to Memory Server: ${memError.message}`);
            process.exit(1);
        }
    }
};

module.exports = connectDB;
