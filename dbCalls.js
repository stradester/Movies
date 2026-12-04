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
                GetMovieCastByMovieID(id),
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
export async function AddMovieToDB(movie, userID) {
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
            .input('UserID', sql.Int, userID)
            .execute('Movies.spMovies_Add');

        // Return the newly added movie's ID
        return { MovieID: result.recordset[0]?.MovieID };
    } catch (err) {
        console.error('Error adding movie to database:', err);
        throw err;
    }
}

// DB Call: Movies.spMovies_Update
export async function UpdateMovieInDB(movie, userID) {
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
            .input('UserID', sql.Int, userID)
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
export async function DeleteMovieFromDB(movieID, userID) {
    try {
        // Get a connection from the pool and execute the stored procedure to delete (soft delete) a movie
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieID', sql.Int, movieID)
            .input('UserID', sql.Int, userID)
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
            .execute('Movies.spMoviesLocations_ByMovieID');

        // Return the locations data for the specified movie
        return result.recordset;
    } catch (err) {
        console.error('Error fetching locations from database:', err);
        throw err;
    }
}

// DB Call: People.spPeople_ByPersonID
export async function GetPersonFromDB(personID) {
    try {
        // Get a connection from the pool and execute the stored procedure to fetch a person by their ID
        const pool = await getConnection();
        const result = await pool.request()
            .input('PersonID', sql.Int, personID)
            .execute('Movies.spPeople_ByID');
            
        // Return the person data for the specified ID
        return result.recordset[0];
    } catch (err) {
        console.error('Error fetching person from database:', err);
        throw err;
    }
}

// DB Call: People.spPeople_Add
export async function AddPersonToDB(person, userID) {
    try {
        // Get a connection from the pool and execute the stored procedure to add a new person
        const pool = await getConnection();
        const result = await pool.request()
            .input('Surname', sql.NVarChar(20), person.Surname)
            .input('GivenNames', sql.NVarChar(50), person.GivenNames)
            .input('BirthDate', sql.Date, person.BirthDate)
            .input('DeathDate', sql.Date, person.DeathDate)
            .input('BirthPlace', sql.NVarChar(100), person.BirthPlace)
            .input('IMDbURL', sql.NVarChar(sql.MAX), person.IMDbURL)
            .input('UserID', sql.Int, userID)
            .execute('Movies.spPeople_Add');
            
        // Return the result of the operation
        return result.recordset[0];
    } catch (err) {
        console.error('Error adding person to database:', err);
        throw err;
    }
}

// DB Call: People.spPeople_Update
export async function UpdatePersonInDB(person, userID) {
    try {
        // Get a connection from the pool and execute the stored procedure to update an existing person
        const pool = await getConnection();
        const result = await pool.request()
            .input('PersonID', sql.Int, person.PersonID)
            .input('Surname', sql.NVarChar(20), person.Surname)
            .input('GivenNames', sql.NVarChar(50), person.GivenNames)
            .input('BirthDate', sql.Date, person.BirthDate)
            .input('DeathDate', sql.Date, person.DeathDate)
            .input('BirthPlace', sql.NVarChar(100), person.BirthPlace)
            .input('IMDbURL', sql.NVarChar(sql.MAX), person.IMDbURL)
            .input('UserID', sql.Int, userID)
            .execute('Movies.spPeople_Update');
            
        // Return the result of the operation
        return result.recordset[0];
    } catch (err) {
        console.error('Error updating person in database:', err);
        throw err;
    }
}

// DB Call: People.spPeople_Delete
export async function DeletePersonFromDB(personID, userID) {
    try {
        // Get a connection from the pool and execute the stored procedure to delete a person
        const pool = await getConnection();
        const result = await pool.request()
            .input('PersonID', sql.Int, personID)
            .input('UserID', sql.Int, userID)
            .execute('Movies.spPeople_Delete');

        // Return the result of the operation
        return result.recordset[0];
    } catch (err) {
        console.error('Error deleting person from database:', err);
        throw err;
    }
}

// DB Call: EXEC Movies.spMovieCast_ByMovieID @MovieID = 96
export async function GetMovieCastByMovieID(movieID) {
    try {
        // Validate MovieID before executing the stored procedure
        if (!Number.isInteger(movieID) || movieID <= 0) {
            throw new Error('Invalid MovieID. It must be a positive integer.');
        }

        // Get a connection from the pool and execute the stored procedure to retrieve cast members for a movie
        const pool = await getConnection();
        
        // Execute the stored procedure to get the cast members for the specified movie
        const result = await pool.request()
            .input('MovieID', sql.Int, movieID)
            .execute('Movies.spMovieCast_ByMovieID');

        // Return the result of the operation
        return result.recordset ?? [];
    } catch (err) {
        console.error('Error retrieving movie cast from database:', err);
        throw err;
    }
}

// DB Call: EXEC Movies.spMovieCast_Add @MovieID = 1, @PersonID = 1, @RoleID, @UserID
export async function AddMovieCastToDB(castMember, userID) {
    try {
        // Get a connection from the pool and execute the stored procedure to add a cast member to a movie
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieID', sql.Int, castMember.MovieID)
            .input('PersonID', sql.Int, castMember.PersonID)
            .input('RoleID', sql.Int, castMember.RoleID)
            .input('UserID', sql.Int, userID)
            .execute('Movies.spMovieCast_Add');
        // Return the result of the operation
        return result.recordset?.[0] ?? null;
    } catch (err) {
        console.error('Error adding movie cast to database:', err);
        throw err;
    }
}

// DB Call: EXEC Movies.spMovieCast_Update @CastID = 1, @MovieID = 1, @PersonID = 1, @RoleID, @UserID = 1
export async function UpdateMovieCastInDB(castMember, userID) {
    try {
        // Get a connection from the pool and execute the stored procedure to update a cast member for a movie
        const pool = await getConnection();
        const result = await pool.request()
            .input('CastID', sql.Int, castMember.CastID)
            .input('MovieID', sql.Int, castMember.MovieID)
            .input('PersonID', sql.Int, castMember.PersonID)
            .input('RoleID', sql.Int, castMember.RoleID)
            .input('UserID', sql.Int, userID)
            .execute('Movies.spMovieCast_Update');
        // Return the result of the operation
        return result.recordset?.[0] ?? null;
    } catch (err) {
        console.error('Error updating movie cast in database:', err);
        throw err;
    }
}

// DB Call: EXEC Movies.spMovieCast_Delete @CastID = 1, @UserID = 1
export async function DeleteMovieCastFromDB(movieID, castID, userID) {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieID', sql.Int, movieID)
            .input('CastID', sql.Int, castID)
            .input('UserID', sql.Int, userID)
            .execute('Movies.spMovieCast_Delete');
        // Return the result of the operation
        return result.recordset?.[0] ?? null;
    } catch (err) {
        console.error('Error deleting movie cast from database:', err);
        throw err;
    }
}

// TODO: Implement DB calls for Topics, Viewings, Viewers, Locations, and Roles as needed.
// DB Call: Movies.spTopics_ByID
export async function GetTopicFromDB(topicID = null) {
    try {
        // Get a connection from the pool
        const pool = await getConnection();

        // Execute the stored procedure to fetch a topic by its ID
        // If topicID is null, it will return all topics
        const result = await pool.request()
            .input('TopicID', sql.Int, topicID)
            .execute('Movies.spTopics_ByID');
        
        // Return the topic data or an empty array if no topic is found
        return result.recordset ?? [];
    } catch (err) {
        console.error('Error fetching topic from database:', err);
        throw err;
    }
}

// DB Call: Movies.spTopics_Add
export async function AddTopicToDB(topic, userID) {
    try {
        // Get a connection from the pool
        const pool = await getConnection();
        // Execute the stored procedure to add a new topic
        const result = await pool.request()
            .input('Topic', sql.NVarChar(30), topic.Topic)
            .input('UserID', sql.Int, userID)
            .execute('Movies.spTopics_Add');
        // Return the result of the operation
        return result.recordset?.[0] ?? null;
    } catch (err) {
        console.error('Error adding topic to database:', err);
        throw err;
    }
}

// DB Call: Movies.spTopics_Update
export async function UpdateTopicInDB(topic, userID) {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('TopicID', sql.Int, topic.TopicID)
            .input('Topic', sql.NVarChar(30), topic.Topic)
            .input('UserID', sql.Int, userID)
            .execute('Movies.spTopics_Update');
        return result.recordset?.[0] ?? null;
    } catch (err) {
        console.error('Error updating topic in database:', err);
        throw err;
    }
}

// DB Call: Movies.spTopics_Delete
export async function DeleteTopicFromDB(TopicID, userID) {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('TopicID', sql.Int, TopicID)
            .input('UserID', sql.Int, userID)
            .execute('Movies.spTopics_Delete');
        return result.recordset?.[0] ?? null;
    } catch (err) {
        console.error('Error deleting movie topic from database:', err);
        throw err;
    }
}

// DB Call: Movies.spMovieTopics_ByMovieID
export async function GetMovieTopicsFromDBByMovieID(movieID) {
    try {
        // Get a connection from the pool
        const pool = await getConnection();

        // Execute the stored procedure to fetch topics for the specified movie
        const result = await pool.request()
            .input('MovieID', sql.Int, movieID)
            .execute('Movies.spMovieTopics_ByMovieID');
            
        // Return the topics data for the specified movie or an empty array if no topics are found
        return result.recordset ?? [];
    } catch (err) {
        console.error('Error fetching movie topics from database:', err);
        throw err;
    }
}

// DB Call: Movies.spMovieTopics_Add
export async function AddMovieTopicToDB(movieTopic, userID) {
    try {
        // Get a connection from the pool
        const pool = await getConnection();

        // Execute the stored procedure to add a new movie topic to the database
        const result = await pool.request()
            .input('MovieID', sql.Int, movieTopic.MovieID)
            .input('TopicID', sql.Int, movieTopic.TopicID)
            .input('UserID', sql.Int, userID)
            .execute('Movies.spMovieTopics_Add');

        // Return the result of the add operation, or null if no result is returned
        return result.recordset?.[0] ?? null;
    } catch (err) {
        console.error('Error adding movie topic to database:', err);
        throw err;
    }
}

// DB Call: Movies.spMovieTopics_Update
export async function UpdateMovieTopicInDB(movieTopic, userID) {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieTopicID', sql.Int, movieTopic.MovieTopicID)
            .input('TopicID', sql.Int, movieTopic.TopicID)
            .input('UserID', sql.Int, userID)
            .execute('Movies.spMovieTopics_Update');
        return result.recordset?.[0] ?? null;
    } catch (err) {
        console.error('Error updating movie topic in database:', err);
        throw err;
    }
}

// DB Call: Movies.spMovieTopics_Delete
export async function DeleteMovieTopicFromDB(movieTopicID, userID) {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieTopicID', sql.Int, movieTopicID)
            .input('UserID', sql.Int, userID)
            .execute('Movies.spMovieTopics_Delete');
        return result.recordset?.[0] ?? null;
    } catch (err) {
        console.error('Error deleting movie topic from database:', err);
        throw err;
    }
}

// DB Call: Movies.spLocations_ByID
export async function GetLocationByIDFromDB(locationID = null) {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('LocationID', sql.Int, locationID)
            .execute('Movies.spLocations_ByID');
        return result.recordset ?? [];
    } catch (err) {
        console.error('Error fetching location by ID from database:', err);
        throw err;
    }
}

// DB Call: Movies.spLocations_Add
export async function AddLocationToDB(location, userID) {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('Location', sql.NVarChar, location.Location)
            .input('UserID', sql.Int, userID)
            .execute('Movies.spLocations_Add');
        return result.recordset?.[0] ?? null;
    } catch (err) {
        console.error('Error adding location to database:', err);
        throw err;
    }
}

// DB Call: Movies.spLocations_Delete
export async function DeleteLocationFromDB(locationID, userID) {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('LocationID', sql.Int, locationID)
            .input('UserID', sql.Int, userID)
            .execute('Movies.spLocations_Delete');
        return result.recordset?.[0] ?? null;
    } catch (err) {
        console.error('Error deleting location from database:', err);
        throw err;
    }
}

// DB Call: Movies.spLocations_Update
export async function UpdateLocationInDB(location, userID) {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('LocationID', sql.Int, location.LocationID)
            .input('Location', sql.NVarChar, location.Location)
            .input('UserID', sql.Int, userID)
            .execute('Movies.spLocations_Update');
        return result.recordset?.[0] ?? null;
    } catch (err) {
        console.error('Error updating location in database:', err);
        throw err;
    }
}

// DB Call: Movies.spMoviesLocations_ByMovieID
export async function GetMovieLocationsByMovieID(movieID) {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieID', sql.Int, movieID)
            .execute('Movies.spMoviesLocations_ByMovieID');
        return result.recordset ?? [];
    } catch (err) {
        console.error('Error fetching movie locations by MovieID from database:', err);
        throw err;
    }
}

// DB Call: Movies.spMoviesLocations_Add
export async function AddMovieLocationToDB(movieLocation, userID) {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieID', sql.Int, movieLocation.MovieID)
            .input('LocationID', sql.Int, movieLocation.LocationID)
            .input('UserID', sql.Int, userID)
            .execute('Movies.spMoviesLocations_Add');
        return result.recordset?.[0] ?? null;
    } catch (err) {
        console.error('Error adding movie location to database:', err);
        throw err;
    }
}

// DB Call: Movies.spMoviesLocations_Update
export async function UpdateMovieLocationInDB(movieLocation, userID) {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieLocationID', sql.Int, movieLocation.MovieLocationID)
            .input('LocationID', sql.Int, movieLocation.LocationID)
            .input('UserID', sql.Int, userID)
            .execute('Movies.spMoviesLocations_Update');
        return result.recordset?.[0] ?? null;
    } catch (err) {
        console.error('Error updating movie location in database:', err);
        throw err;
    }
}

// DB Call: Movies.spMoviesLocations_Delete
export async function DeleteMovieLocationFromDB(movieLocationID, userID) {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('MovieLocationID', sql.Int, movieLocationID)
            .input('UserID', sql.Int, userID)
            .execute('Movies.spMoviesLocations_Delete');
        return result.recordset?.[0] ?? null;
    } catch (err) {
        console.error('Error deleting movie location from database:', err);
        throw err;
    }
}

// TODO: Viewings
// TODO: Viewers