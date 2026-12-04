// Check for a valid positive integer
export function IsPositiveInteger(value) {
    if (typeof value === 'string' && value.trim() === '') {
        return false;
    }

    if (typeof value !== 'number' && typeof value !== 'string') {
        return false;
    }

    return Number.isSafeInteger(Number(value)) &&
           Number(value) > 0;
}

// Check for a valid date in YYYY-MM-DD format
export function isValidDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Check for a valid URL
export function isValidURL(value) {
    try {
        const url = new URL(value);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
        return false;
    }
}

// Validate a movie request
export function ValidateMovie(movie = {}, userID) {
    const errors = [];

    // Title
    if (typeof movie.Title !== 'string' ||
        movie.Title.trim().length === 0) {
        errors.push('Title is required.');
    } else if (movie.Title.trim().length > 100) {
        errors.push('Title cannot exceed 100 characters.');
    }

    // FileType (optional)
    if (movie.FileType != null &&
        (typeof movie.FileType !== 'string' ||
         movie.FileType.length > 100)) {
        errors.push('FileType must be 100 characters or less.');
    }

    // RatingID (optional, but must be a positive integer)
    if (movie.RatingID != null &&
        !IsPositiveInteger(movie.RatingID)) {
        errors.push('RatingID must be a positive integer.');
    }

    // IMDbURL (optional)
    if (movie.IMDbURL != null &&
        movie.IMDbURL !== '' &&
        (typeof movie.IMDbURL !== 'string' ||
         !isValidURL(movie.IMDbURL))) {
        errors.push('IMDbURL must be a valid HTTP or HTTPS URL.');
    }

    // SortName
    if (
        typeof movie.SortName !== 'string' ||
        movie.SortName.trim().length === 0 ||
        movie.SortName.trim().length > 100
    ) {
        errors.push('SortName is required and must be between 1 and 100 characters.');
    }

    // ReleaseDate
    if (movie.ReleaseDate != null &&
        !isValidDate(movie.ReleaseDate)) {
        errors.push('ReleaseDate must be a valid date (YYYY-MM-DD).');
    }

    // RunningTime
    if (movie.RunningTime != null &&
        !IsPositiveInteger(movie.RunningTime)) {
        errors.push('RunningTime must be a positive integer.');
    }

    // UserID
    if (!IsPositiveInteger(userID)) {
        errors.push('A valid UserID is required.');
    }

    return errors;
}

// Validate a person request
export function ValidatePerson(person = {}, userID) {
    const errors = [];

    // Surname
    if (typeof person.Surname !== 'string' ||
        person.Surname.trim().length === 0) {
        errors.push('Surname is required.');
    } else if (person.Surname.trim().length > 20) {
        errors.push('Surname cannot exceed 20 characters.');
    }

    // GivenNames
    if (typeof person.GivenNames !== 'string' ||
        person.GivenNames.trim().length === 0) {
        errors.push('GivenNames is required.');
    } else if (person.GivenNames.trim().length > 50) {
        errors.push('GivenNames cannot exceed 50 characters.');
    }

    // BirthDate
    if (person.BirthDate != null &&
        !isValidDate(person.BirthDate)) {
        errors.push('BirthDate must be a valid date (YYYY-MM-DD).');
    }

    // DeathDate (optional, but must be a valid date if provided)
    if (person.DeathDate != null &&
        !isValidDate(person.DeathDate)) {
        errors.push('DeathDate must be a valid date (YYYY-MM-DD).');
    }

    // BirthPlace (optional)
    if (person.BirthPlace != null &&
        (typeof person.BirthPlace !== 'string' ||
         person.BirthPlace.trim().length === 0 ||
         person.BirthPlace.trim().length > 100)) {
        errors.push('BirthPlace must be a valid string between 1 and 100 characters.');
    }

    // IMDbURL (optional)
    if (person.IMDbURL != null &&
        person.IMDbURL !== '' &&
        (typeof person.IMDbURL !== 'string' ||
         !isValidURL(person.IMDbURL))) {
        errors.push('IMDbURL must be a valid HTTP or HTTPS URL.');
    }

    // UserID
    if (!IsPositiveInteger(userID)) {
        errors.push('A valid UserID is required.');
    }

    return errors;
}

// Validate a cast request
export function ValidateCast(cast = {}, userID) {
    const errors = [];

    // MovieID
    if (!IsPositiveInteger(cast.MovieID)) {
        errors.push('MovieID must be a positive integer.');
    }

    // PersonID
    if (!IsPositiveInteger(cast.PersonID)) {
        errors.push('PersonID must be a positive integer.');
    }

    // RoleID
    if (!IsPositiveInteger(cast.RoleID)) {
        errors.push('RoleID must be a positive integer.');
    }

    // UserID
    if (!IsPositiveInteger(userID)) {
        errors.push('A valid UserID is required.');
    }

    return errors;
}

// Validate a topic request
export function ValidateTopic(topic = {}, userID) {
    const errors = [];

    // TopicID
    // Check for null.  If null, skip check
    if (topic.TopicID != null && !IsPositiveInteger(topic.TopicID)) {
        errors.push('TopicID must be a positive integer.');
    }

    // Topic -- no empty string and max length 30 characters
    if (typeof topic.Topic !== 'string' || topic.Topic.trim().length === 0) {
        errors.push('Topic name is required.');
    } else if (topic.Topic.trim().length > 30) {
        errors.push('Topic cannot exceed 30 characters.');
    }

    // UserID
    if (!IsPositiveInteger(userID)) {
        errors.push('A valid UserID is required.');
    }

    return errors;
}

// Validate a movie topic request
export function ValidateMovieTopic(movieTopic = {}) {
    const errors = [];

    // MovieTopicID
    if (movieTopic.MovieTopicID != null && !IsPositiveInteger(movieTopic.MovieTopicID)) {
        errors.push('MovieTopicID must be a positive integer.');
    }

    // MovieID - validate only when provided
    if (movieTopic.MovieID != null && !IsPositiveInteger(movieTopic.MovieID)) {
    errors.push('MovieID must be a positive integer.');
}

    // TopicID
    if (movieTopic.TopicID == null || !IsPositiveInteger(movieTopic.TopicID)) {
        errors.push('TopicID must be a positive integer.');
    }

    return errors;
}

// Validate a location request
export function ValidateLocation(location = {}) {
    const errors = [];

    // LocationID
    if (location.LocationID != null && !IsPositiveInteger(location.LocationID)) {
        errors.push('LocationID must be a positive integer.');
    }

    // Location -- no empty string and max length 30 characters
    if (typeof location.Location !== 'string' || location.Location.trim().length === 0) {
        errors.push('Location name is required.');
    } else if (location.Location.trim().length > 30) {
        errors.push('Location cannot exceed 30 characters.');
    }

    return errors;
}

// TODO: Validation for Movies Locations requests
// Validate a movie location request
export function ValidateMovieLocation(movieLocation = {}) {
    const errors = [];

    // MovieLocationID
    if (movieLocation.MovieLocationID != null && !IsPositiveInteger(movieLocation.MovieLocationID)) {
        errors.push('MovieLocationID must be a positive integer.');
    }

    // MovieID - validate only when provided
    if (movieLocation.MovieID != null && !IsPositiveInteger(movieLocation.MovieID)) {
        errors.push('MovieID must be a positive integer.');
    }

    // LocationID
    if (movieLocation.LocationID == null || !IsPositiveInteger(movieLocation.LocationID)) {
        errors.push('LocationID must be a positive integer.');
    }

    return errors;
}