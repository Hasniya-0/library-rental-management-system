
import mongoose from "mongoose";
import { GridFSBucket } from "mongodb";

let gridfsBucket;

export const initializeGridFS = () => {
  const database = mongoose.connection.db;

  if (!database) {
    throw new Error("MongoDB connection is not established");
  }

  gridfsBucket = new GridFSBucket(database, {
    bucketName: "bookCovers",
  });

  console.log("GridFS initialized successfully");
};

export const getGridFSBucket = () => {
  if (!gridfsBucket) {
    throw new Error("GridFS is not initialized");
  }

  return gridfsBucket;
};
