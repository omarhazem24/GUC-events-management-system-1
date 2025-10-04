import { ConnectDB } from "../config/db.js";
import app from "./app.js";

async function bootstrap() {
  await ConnectDB();
  app.listen(5000, () => {
    console.log("API Listening on localhost:5000/");
  });
}
bootstrap();
