const mongoose = require("mongoose");

mongoose
  .connect(
    `mongodb://${process.env.SERVEUR_URL}/${process.env.DB_NAME}`
  )
    .then(() => console.log("Connected to MongoDB"))
    .catch((err) => console.log("Failed to connect to MongoDB", err))
;
