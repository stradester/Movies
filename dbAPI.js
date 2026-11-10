import {getConnection, sql} from './db.js';
import express from "express";
import bodyParser from "body-parser";
import {MovieModel} from "./models.js";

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

// DB Call: Movies.spMovies_ByMovieID
export async function GetMoviesFromDBByID(movieID = null) {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieID', sql.Int, movieID)
            .execute('Movies.spMovies_ByMovieID');
            console.log('Movies fetched from database:', result.recordset);
        return result.recordset;
    } catch (err) {
        console.error('Error fetching movies from database:', err);
        throw err;
    }
}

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
            req.body.RunningTime
        );
        const result = await AddMovieToDB(movie, req.body.CreatedByUserID);
        res.status(201).json(result);
    } catch (err) {
        console.error('Error adding movie to database:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// DB Call: Movies.spMovies_Add
export async function AddMovieToDB(movie, UserID) {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieTitle', sql.NVarChar(100), movie.Title)
            .input('FileType', sql.NVarChar(100), movie.FileType)
            .input('RatingID', sql.Int, movie.RatingID)
            .input('IMDbURL', sql.NVarChar(sql.MAX), movie.IMDbURL)
            .input('SortName', sql.NVarChar(100), movie.SortName)
            .input('ReleaseDate', sql.Date, movie.ReleaseDate)
            .input('RunningTime', sql.Time, movie.RunningTime)
            .input('UserID', sql.Int, UserID)
            .execute('Movies.spMovies_Add');
        console.log('Movie added to database:', result.recordset);
        return result.recordset[0]?.MovieID;
    } catch (err) {
        console.error('Error adding movie to database:', err);
        throw err;
    }
}

app.listen(port, () => {
  console.log(`Successfully started server on port ${port}.`);
});