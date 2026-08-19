import { test, mock, describe } from "node:test";
import assert from "node:assert";
import { createService } from "../src/services/game.service.js";
import { ObjectId } from "mongodb";

describe("game service tests", () => {
  describe("start round tests", () => {
    test("should start a round", async () => {
      const mockObjectId = new ObjectId();

      const mockGameRepo = {
        findInProgress: mock.fn(() => null),
        create: mock.fn(() => mockObjectId),
      };
      const mockPlayerRepo = { updateChips: mock.fn(() => {}) };
      const service = createService(mockGameRepo, mockPlayerRepo);
      const result = await service.createRound(5, 250, { chips: 1000 });

      assert.deepEqual(result.chips, 750);
      assert.deepEqual(result.roundId, mockObjectId);

      assert.deepEqual(mockGameRepo.findInProgress.mock.calls.length, 1);
      assert.deepEqual(
        mockGameRepo.findInProgress.mock.calls[0].arguments[0],
        5,
      );
      assert.deepEqual(mockGameRepo.create.mock.calls.length, 1);
      assert.deepEqual(mockPlayerRepo.updateChips.mock.calls.length, 1);
      assert.deepEqual(
        mockPlayerRepo.updateChips.mock.calls[0].arguments[0],
        750,
        5,
      );
    });
    test("should reject duplicate", async () => {
      const mockObjectId = new ObjectId();

      const mockGameRepo = {
        findInProgress: mock.fn(() => ({ test: "sumthing" })),
        create: mock.fn(() => mockObjectId),
      };
      const mockPlayerRepo = { updateChips: mock.fn(() => {}) };
      const service = createService(mockGameRepo, mockPlayerRepo);
      await assert.rejects(
        async () => {
          await service.createRound(5, 250, { chips: 1000 });
        },
        { statusCode: 409 },
      );
      assert.deepEqual(mockGameRepo.create.mock.calls.length, 0);
      assert.deepEqual(mockGameRepo.findInProgress.mock.calls.length, 1);
      assert.deepEqual(mockPlayerRepo.updateChips.mock.calls.length, 0);
    });
  });
});
