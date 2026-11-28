
import mongoose from "mongoose";

let documentBucket = null;

const getDocumentBucket = () => {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    throw new Error("MongoDB is not connected. Document storage is unavailable.");
  }

  if (!documentBucket) {
    documentBucket = new mongoose.mongo.GridFSBucket(
      mongoose.connection.db,
      {
        bucketName: "privateDocuments",
      }
    );
  }

  return documentBucket;
};

export default getDocumentBucket;
