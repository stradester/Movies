import {getConnection, sql} from './db.js';

// DB Call: Movies.spMovies_ByMovieID
export async function GetMoviesFromDBByMovieID(movieID = null) {
  try {
    const pool = await getConnection();
    const result = await pool.request()
      .input('MovieID', sql.Int, movieID)
      .execute('Movies.spMovies_ByMovieID');

    const movies = result.recordset;

    if (movieID === null) {
    //   console.log('Movies fetched from database:', movies);
      return movies;
    } else {
        // The stored procedure may return one movie or all movies.
        return await Promise.all(movies.map(async movie => {
            const id = movie.MovieID;
            const [cast, topics, viewings, locations] = await Promise.all([
                GetMovieCastFromDBByMovieID(id),
                GetMovieTopicsFromDBByMovieID(id),
                GetViewingsFromDBByMovieID(id),
                GetLocationsFromDBByMovieID(id)
            ]);
            return { ...movie, Cast: cast, Topics: topics, Viewings: viewings, Locations: locations };
        }));
    }
  } catch (err) {
    console.error('Error fetching movies from database:', err);
    throw err;
  }
}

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
            .input('RunningTime', sql.Int, movie.RunningTime)
            .input('UserID', sql.Int, UserID)
            .execute('Movies.spMovies_Add');
        console.log('Movie added to database:', result.recordset);
        return { MovieID: result.recordset[0]?.MovieID };
    } catch (err) {
        console.error('Error adding movie to database:', err);
        throw err;
    }
}

// DB Call: Movies.spMovies_Update
export async function UpdateMovieInDB(movie, UserID) {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieID', sql.Int, movie.MovieID)
            .input('MovieTitle', sql.NVarChar(100), movie.Title)
            .input('FileType', sql.NVarChar(100), movie.FileType)
            .input('RatingID', sql.Int, movie.RatingID)
            .input('IMDbURL', sql.NVarChar(sql.MAX), movie.IMDbURL)
            .input('SortName', sql.NVarChar(100), movie.SortName)
            .input('ReleaseDate', sql.Date, movie.ReleaseDate)
            .input('RunningTime', sql.Int, movie.RunningTime)
            .input('UserID', sql.Int, UserID)
            .execute('Movies.spMovies_Update');
        console.log('Movie updated in database:', result.recordset);
        return result.recordset?.[0] ?? {
            MovieID: movie.MovieID,
            message: 'Movie updated successfully'
        };
    } catch (err) {
        console.error('Error updating movie in database:', err);
        throw err;
    }
}

// DB Call: Delete a movie from the database (soft delete)
export async function DeleteMovieFromDB(movieID, UserID) {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieID', sql.Int, movieID)
            .input('UserID', sql.Int, UserID)
            .execute('Movies.spMovies_Delete');
        console.log('Movie deleted from database:', result.recordset);
        return result.recordset?.[0] ?? {
            MovieID: movieID,
            message: 'Movie deleted successfully'
        };
    } catch (err) {
        console.error('Error deleting movie from database:', err);
        throw err;
    }
}

// DB Call: Movies.spMovieCast_ByMovieID
export async function GetMovieCastFromDBByMovieID(movieID) {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieID', sql.Int, movieID)
            .execute('Movies.spMovieCast_ByMovieID');
        //   console.log('Movie cast fetched from database:', result.recordset);
        return result.recordset;
    } catch (err) {
        console.error('Error fetching movie cast from database:', err);
        throw err;
    }
}

// DB Call: Movies.spMovieTopics_ByMovieID
export async function GetMovieTopicsFromDBByMovieID(movieID) {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieID', sql.Int, movieID)
            .execute('Movies.spMovieTopics_ByMovieID');
        // console.log('Movie topics fetched from database:', result.recordset);
        return result.recordset;
    } catch (err) {
        console.error('Error fetching movie topics from database:', err);
        throw err;
    }
}

// DB Call: Movies.spViewings_ByMovieID
export async function GetViewingsFromDBByMovieID(movieID) {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieID', sql.Int, movieID)
            .execute('Movies.spViewings_ByMovieID');
        const viewers = await GetViewersFromDBByMovieID(movieID);
        result.recordset.forEach(viewing => {
            viewing.Viewers = viewers.filter(viewer => viewer.ViewingID === viewing.ViewingID);
        });
        // // The stored procedure may return one movie or all movies.
        // return await Promise.all(movies.map(async movie => {
        //     const id = movie.MovieID;
        //     const [cast, topics, viewings, locations] = await Promise.all([
        //         GetMovieCastFromDBByMovieID(id),
        //         GetMovieTopicsFromDBByMovieID(id),
        //         GetViewingsFromDBByMovieID(id),
        //         GetLocationsFromDBByMovieID(id)
        //     ]);
        //     return { ...movie, Cast: cast, Topics: topics, Viewings: viewings, Locations: locations };
        // }));
        //   console.log('Viewings fetched from database:', result.recordset);
        // return result.recordset;
        // const viewings = result.recordset;
        // return { ...viewings, Viewers: viewers };
        return result.recordset;
    } catch (err) {
        console.error('Error fetching viewings from database:', err);
        throw err;
    }
}

// DB Call: Movies.spMoviesViewers_ByMovieIDByViewingID
export async function GetViewersFromDBByMovieID(movieID) {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieID', sql.Int, movieID)
            .execute('Movies.spViewers_ByMovieID');
        //   console.log('Viewers fetched from database:', result.recordset);
        return result.recordset;
    } catch (err) {
        console.error('Error fetching viewers from database:', err);
        throw err;
    }
}

// DB Call: Movies.spLocations_ByMovieID
export async function GetLocationsFromDBByMovieID(movieID) {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieID', sql.Int, movieID)
            .execute('Movies.spLocations_ByMovieID');
        //   console.log('Locations fetched from database:', result.recordset);
        return result.recordset;
    } catch (err) {
        console.error('Error fetching locations from database:', err);
        throw err;
    }
}