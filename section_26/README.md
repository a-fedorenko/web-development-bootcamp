# Joke Journal

An Express and EJS app with a simple blog-style layout. It fetches safe jokes from [JokeAPI](https://v2.jokeapi.dev/) with Axios. Choose a category and select **Get a joke** to request a random joke.

## Run locally

```sh
npm install
npm start
```

Open [http://localhost:3001](http://localhost:3001). Set the `PORT` environment variable to use another port.

## API

The `GET /joke` route requests `https://v2.jokeapi.dev/joke/:category?safe-mode` and supports both single-line and two-part jokes. No API key is required.
