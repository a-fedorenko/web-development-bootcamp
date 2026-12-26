import axios from "axios";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = process.env.PORT || 3001;
const projectDirectory = path.dirname(fileURLToPath(import.meta.url));
// Keep the category input within the options supported by JokeAPI.
const categories = ["Any", "Programming", "Misc", "Dark", "Pun", "Spooky", "Christmas"];

app.set("view engine", "ejs");
app.set("views", path.join(projectDirectory, "views"));
app.use(express.static(path.join(projectDirectory, "public")));

app.get("/", (req, res) => {
  res.render("index", {
    categories,
    selectedCategory: "Any",
    joke: null,
    error: null,
  });
});

app.get("/joke", async (req, res) => {
  const requestedCategory = req.query.category ?? "Any";
  const category = typeof requestedCategory === "string" ? requestedCategory : "";

  if (!categories.includes(category)) {
    res.status(400).render("index", {
      categories,
      selectedCategory: "Any",
      joke: null,
      error: "Please choose one of the available categories.",
    });
    return;
  }

  let joke;
  try {
    // The safe-mode flag filters out jokes marked as unsafe by the API.
    const response = await axios.get(
      `https://v2.jokeapi.dev/joke/${encodeURIComponent(category)}?safe-mode`,
      { timeout: 8000 },
    );
    const data = response.data;

    if (data.error) {
      throw new Error(data.message || "JokeAPI returned an error.");
    }

    // JokeAPI returns either a single line or a setup and delivery.
    if (data.type === "single" && typeof data.joke === "string") {
      joke = { category: data.category, type: "single", text: data.joke };
    } else if (
      data.type === "twopart" &&
      typeof data.setup === "string" &&
      typeof data.delivery === "string"
    ) {
      joke = {
        category: data.category,
        type: "twopart",
        setup: data.setup,
        delivery: data.delivery,
      };
    } else {
      throw new Error("JokeAPI returned an unexpected response.");
    }
  } catch (error) {
    console.error(`JokeAPI request failed for "${category}":`, error.message);
    res.status(502).render("index", {
      categories,
      selectedCategory: category,
      joke: null,
      error: "We couldn't get a joke right now. Please try again.",
    });
    return;
  }

  res.render("index", {
    categories,
    selectedCategory: category,
    joke,
    error: null,
  });
});

app.listen(port, () => {
  console.log(`Joke Break is running on port ${port}`);
});
