import express from "express";
import bodyParser from "body-parser";
import {MovieModel} from "./models.js";
import {GetMoviesFromDBByMovieID, AddMovieToDB, UpdateMovieInDB, DeleteMovieFromDB} from "./dbCalls.js";

const app = express();
const port = 3001;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());
// app.use(bodyParser.json());

//// Movies
// Get movie titles from the database
// GET route
app.get('/api/movies', async (req, res) => {
    try {
        const movies = await GetMoviesFromDBByMovieID();
        res.json(movies);
    } catch (err) {
        console.error('Error fetching movies from database:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// GET route by MovieID
app.get('/api/movies/:id', async (req, res) => {
    try {
        const movieID = Number(req.params.id);

        if (!Number.isInteger(movieID) || movieID <= 0) {
            return res.status(400).json({ error: 'Invalid MovieID' });
        }

        const movies = await GetMoviesFromDBByMovieID(movieID);

        if (movies.length === 0) {
            return res.status(404).json({ error: 'Movie not found' });
        }

        res.json(movies[0]);
    } catch (err) {
        console.error('Error fetching movie:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Add a new movie to the database
// POST route: /api/movies
app.post('/api/movies', async (req, res) => {
    try {
        const movie = new MovieModel(
            null,
            req.body.Title,
            req.body.FileType,
            req.body.RatingID,
            null, // Rating will be fetched from the database based on RatingID
            req.body.IMDbURL,
            req.body.SortName,
            req.body.ReleaseDate,
            req.body.RunningTime,
            null, // Cast will be fetched from the database based on MovieID
            null, // Topics will be fetched from the database based on MovieID
            null, // Viewings will be fetched from the database based on MovieID
            null  // Locations will be fetched from the database based on MovieID
        );
        const result = await AddMovieToDB(movie, req.body.CreatedByUserID);
        res.status(201).json(result);
    } catch (err) {
        console.error('Error adding movie to database:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Update a movie in the database with a PUT request
// PUT route: /api/movies/:id
app.put('/api/movies/:id', async (req, res) => {
    try {
        const movieID = Number(req.params.id);
        const movie = new MovieModel(
            movieID,
            req.body.Title,
            req.body.FileType,
            req.body.RatingID,
            null, // Rating will be fetched from the database based on RatingID
            req.body.IMDbURL,
            req.body.SortName,
            req.body.ReleaseDate,
            req.body.RunningTime,
            null, // Cast will be fetched from the database based on MovieID
            null, // Topics will be fetched from the database based on MovieID
            null, // Viewings will be fetched from the database based on MovieID
            null  // Locations will be fetched from the database based on MovieID
        );
        const result = await UpdateMovieInDB(movie, req.body.UpdatedByUserID);
        res.status(200).json(result);
    } catch (err) {
        console.error('Error updating movie in database:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Delete a movie from the database with a DELETE request
// DELETE route: /api/movies/:id
app.delete('/api/movies/:id', async (req, res) => {
    try {
        const movieID = Number(req.params.id);
        const result = await DeleteMovieFromDB(movieID, req.body.DeletedByUserID);
        res.status(200).json(result);
    } catch (err) {
        console.error('Error deleting movie from database:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.listen(port, () => {
  console.log(`Successfully started server on port ${port}.`);
});