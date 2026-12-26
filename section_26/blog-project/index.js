import express from "express";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = process.env.PORT ?? 3000;
const projectDirectory = path.dirname(fileURLToPath(import.meta.url));
const posts = [
  {
    id: randomUUID(),
    title: "Making room for quiet",
    content:
      "Lately, I’ve been leaving the first few minutes of the morning free from notifications. A cup of coffee and a little quiet make the day feel less rushed.",
    createdAt: new Date().toISOString(),
  },
  {
    id: randomUUID(),
    title: "A walk without a plan",
    content:
      "The best route is sometimes the one you haven’t planned. Today I noticed warm light in a window, a small bookshop, and the first signs of winter.",
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
];

app.set("view engine", "ejs");
app.set("views", path.join(projectDirectory, "views"));
app.use("/styles", express.static(path.join(projectDirectory, "styles")));
app.use(express.urlencoded({ extended: false, limit: "16kb" }));

function readPost(body) {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";

  if (!title || !content) {
    return { title, content, error: "Please provide both a title and the post text." };
  }
  if (title.length > 120) {
    return { title, content, error: "Titles must be 120 characters or fewer." };
  }
  if (content.length > 10000) {
    return { title, content, error: "Posts must be 10,000 characters or fewer." };
  }

  return { title, content, error: null };
}

function renderPostForm(res, { pageTitle, heading, action, post, error }, status = 200) {
  res.status(status).render("form", {
    pageTitle,
    heading,
    action,
    post,
    error,
  });
}

app.get("/", (req, res) => {
  res.render("index", { posts });
});

app.get("/posts/new", (req, res) => {
  renderPostForm(res, {
    pageTitle: "Write a post",
    heading: "Write a new post",
    action: "/posts",
    post: { title: "", content: "" },
    error: null,
  });
});

app.post("/posts", (req, res) => {
  const { title, content, error } = readPost(req.body);
  if (error) {
    renderPostForm(
      res,
      {
        pageTitle: "Write a post",
        heading: "Write a new post",
        action: "/posts",
        post: { title, content },
        error,
      },
      400,
    );
    return;
  }

  posts.unshift({
    id: randomUUID(),
    title,
    content,
    createdAt: new Date().toISOString(),
  });
  res.redirect(303, "/");
});

app.get("/posts/:id/edit", (req, res) => {
  const post = posts.find((item) => item.id === req.params.id);
  if (!post) {
    res.status(404).send("Post not found.");
    return;
  }

  renderPostForm(res, {
    pageTitle: "Edit post",
    heading: "Edit your post",
    action: `/posts/${post.id}`,
    post,
    error: null,
  });
});

app.post("/posts/:id", (req, res) => {
  const index = posts.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    res.status(404).send("Post not found.");
    return;
  }

  const { title, content, error } = readPost(req.body);
  if (error) {
    renderPostForm(
      res,
      {
        pageTitle: "Edit post",
        heading: "Edit your post",
        action: `/posts/${posts[index].id}`,
        post: { ...posts[index], title, content },
        error,
      },
      400,
    );
    return;
  }

  posts[index] = { ...posts[index], title, content, updatedAt: new Date().toISOString() };
  res.redirect(303, "/");
});

app.post("/posts/:id/delete", (req, res) => {
  const index = posts.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    res.status(404).send("Post not found.");
    return;
  }

  posts.splice(index, 1);
  res.redirect(303, "/");
});

app.listen(port, () => {
  console.log(`Blog server listening on port ${port}`);
});
