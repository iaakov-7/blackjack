import express from "express";
import cors from "cors";
import "dotenv/config";
import { router } from "./routes.js";
import { errorHandler } from "./middlewares.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(router);
app.use(errorHandler);
app.listen(process.env.PORT, () =>
  console.log(`server is listening on port ${process.env.PORT}`),
);
