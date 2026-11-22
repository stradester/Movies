import {getConnection, sql} from './db.js';

// DB Call: Movies.spMovies_ByMovieID
export async function GetMoviesFromDBByMovieID(movieID = null) {
  try {

    // Get a connection from the pool and execute the stored procedure
    const pool = await getConnection();
    const result = await pool.request()
      .input('MovieID', sql.Int, movieID)
      .execute('Movies.spMovies_ByMovieID');

      // Get the movies from the result set
    const movies = result.recordset;

    // If movieID is null, return all movies
    if (movieID === null) {
    //   console.log('Movies fetched from database:', movies);
      return movies;
    } else {
        // If movieID is provided, return the movie with the specified ID along with its related data (cast, topics, viewings, locations)
        return await Promise.all(movies.map(async movie => {
            const id = movie.MovieID;
            const [cast, topics, viewings, locations] = await Promise.all([
                GetMovieCastFromDBByMovieID(id),
                GetMovieTopicsFromDBByMovieID(id),
                GetViewingsFromDBByMovieID(id),
                GetLocationsFromDBByMovieID(id)
            ]);

            // Return the movie object with its related data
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
        // Get a connection from the pool and execute the stored procedure to add a new movie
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

        // Return the newly added movie's ID
        return { MovieID: result.recordset[0]?.MovieID };
    } catch (err) {
        console.error('Error adding movie to database:', err);
        throw err;
    }
}

// DB Call: Movies.spMovies_Update
export async function UpdateMovieInDB(movie, UserID) {
    try {
        // Get a connection from the pool and execute the stored procedure to update an existing movie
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

        // Return the updated movie data or a success message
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
        // Get a connection from the pool and execute the stored procedure to delete (soft delete) a movie
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieID', sql.Int, movieID)
            .input('UserID', sql.Int, UserID)
            .execute('Movies.spMovies_Delete');

        // Return the deleted movie data or a success message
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
        // Get a connection from the pool and execute the stored procedure to fetch the cast for a specific movie
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieID', sql.Int, movieID)
            .execute('Movies.spMovieCast_ByMovieID');
        
        // Return the cast data for the specified movie
        return result.recordset;
    } catch (err) {
        console.error('Error fetching movie cast from database:', err);
        throw err;
    }
}

// DB Call: Movies.spMovieTopics_ByMovieID
export async function GetMovieTopicsFromDBByMovieID(movieID) {
    try {
        // Get a connection from the pool and execute the stored procedure to fetch the topics for a specific movie
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieID', sql.Int, movieID)
            .execute('Movies.spMovieTopics_ByMovieID');

        // Return the topics data for the specified movie
        return result.recordset;
    } catch (err) {
        console.error('Error fetching movie topics from database:', err);
        throw err;
    }
}

// DB Call: Movies.spViewings_ByMovieID
export async function GetViewingsFromDBByMovieID(movieID) {
    try {
        // Get a connection from the pool and execute the stored procedure to fetch the viewings for a specific movie
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieID', sql.Int, movieID)
            .execute('Movies.spViewings_ByMovieID');

        // Fetch viewers for each viewing and associate them with the corresponding viewing
        const viewers = await GetViewersFromDBByMovieID(movieID);

        // Associate viewers with their corresponding viewings based on ViewingID
        result.recordset.forEach(viewing => {
            viewing.Viewers = viewers.filter(viewer => viewer.ViewingID === viewing.ViewingID);
        });
        
        // Return the viewings data for the specified movie, including associated viewers
        return result.recordset;
    } catch (err) {
        console.error('Error fetching viewings from database:', err);
        throw err;
    }
}

// DB Call: Movies.spMoviesViewers_ByMovieIDByViewingID
export async function GetViewersFromDBByMovieID(movieID) {
    try {
        // Get a connection from the pool and execute the stored procedure to fetch the viewers for a specific movie
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieID', sql.Int, movieID)
            .execute('Movies.spViewers_ByMovieID');
            
        // Return the viewers data for the specified movie
        return result.recordset;
    } catch (err) {
        console.error('Error fetching viewers from database:', err);
        throw err;
    }
}

// DB Call: Movies.spLocations_ByMovieID
export async function GetLocationsFromDBByMovieID(movieID) {
    try {
        // Get a connection from the pool and execute the stored procedure to fetch the locations for a specific movie
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieID', sql.Int, movieID)
            .execute('Movies.spLocations_ByMovieID');

        // Return the locations data for the specified movie
        return result.recordset;
    } catch (err) {
        console.error('Error fetching locations from database:', err);
        throw err;
    }
}