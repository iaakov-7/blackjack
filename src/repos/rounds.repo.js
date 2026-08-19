import { ReturnDocument } from "mongodb";
import { db } from "../db/mongodb.db.js";

const collection = db.collection("rounds");

async function create(round) {
  const result = await collection.insertOne(round);
  return result.insertedId;
}

async function findInProgress(playerId) {
  const result = await collection.findOne({
    playerId: playerId,
    status: "in_progress",
  });
  return result;
}

async function appendCardToPlayer(playerId, newCard) {
  const result = await collection.findOneAndUpdate(
    { playerId: playerId, status: "in_progress" },
    {
      $push: { playerCards: newCard },
    },
    { returnDocument: "after" },
  );
  return result;
}

async function appendCardToDealer(playerId, newCard) {
  const result = await collection.findOneAndUpdate(
    { playerId: playerId, status: "in_progress" },
    {
      $push: { dealerCards: newCard },
    },
    { returnDocument: "after" },
  );
  return result;
}

async function updateStatus(playerId, status) {
  const result = await collection.findOneAndUpdate(
    { playerId: playerId, status: "in_progress" },
    { $set: { status: status } },
    { returnDocument: "after" },
  );
  return result;
}

export const roundsReository = {
  create,
  findInProgress,
  appendCardToPlayer,
  updateStatus,
  appendCardToDealer,
};
