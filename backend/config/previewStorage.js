
import mongoose from "mongoose";

let previewBucket = null;

const getPreviewBucket = () => {
  if (
    mongoose.connection.readyState !== 1 ||
    !mongoose.connection.db
  ) {
    throw new Error(
      "MongoDB is not connected. Preview storage is unavailable."
    );
  }

  if (!previewBucket) {
    previewBucket = new mongoose.mongo.GridFSBucket(
      mongoose.connection.db,
      {
        bucketName: "publicDocumentPreviews",
      }
    );
  }

  return previewBucket;
};

export default getPreviewBucket;
