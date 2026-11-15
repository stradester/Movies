import express from "express";
import bodyParser from "body-parser";
import {MovieModel} from "./models.js";
import {GetMoviesFromDBByID, AddMovieToDB} from "./dbCalls.js";

const app = express();
const port = 3001;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());
app.use(bodyParser.json());

//// Movies
// Get movie titles from the database
// GET route: /api/movies
app.get('/api/movies', async (req, res) => {
    try {
        const movies = await GetMoviesFromDBByID();
        res.json(movies);
    } catch (err) {
        console.error('Error fetching movies from database:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// GET route: /api/movies/:id
app.get('/api/movies/:id', async (req, res) => {
    try {
        const movieID = Number(req.params.id);

        if (!Number.isInteger(movieID) || movieID <= 0) {
            return res.status(400).json({ error: 'Invalid MovieID' });
        }

        const movies = await GetMoviesFromDBByID(movieID);

        if (movies.length === 0) {
            return res.status(404).json({ error: 'Movie not found' });
        }

        res.json(movies);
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
            req.body.IMDbURL,
            req.body.SortName,
            req.body.ReleaseDate,
            req.body.RunningTime,
            req.body.Cast,
            req.body.Topics,
            req.body.Viewings,
            req.body.Locations
        );
        const result = await AddMovieToDB(movie, req.body.CreatedByUserID);
        res.status(201).json(result);
    } catch (err) {
        console.error('Error adding movie to database:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.listen(port, () => {
  console.log(`Successfully started server on port ${port}.`);
});