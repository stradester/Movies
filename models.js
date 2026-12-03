// All of the models for the Capitals project are defined here.

// Movie model
export function MovieModel(MovieID, Title, FileType, RatingID, Rating, IMDbURL, SortName, ReleaseDate, RunningTime, Cast, Topics, Viewings, Locations) {
    this.MovieID = MovieID;
    this.Title = Title;
    this.FileType = FileType;
    this.RatingID = RatingID;
    this.Rating = Rating;
    this.IMDbURL = IMDbURL;
    this.SortName = SortName;
    this.ReleaseDate = ReleaseDate;
    this.RunningTime = RunningTime;
    this.Cast = Cast ?? []; // Array of CastModel objects
    this.Topics = Topics ?? []; // array of TopicModel objects
    this.Viewings = Viewings ?? []; // array of ViewingModel objects
    this.Locations = Locations ?? []; // array of LocationModel objects
}

// Cast Model
// c.CastID, c.MovieID, c.PersonID, c.RoleID, r.[Role], p.Surname, p.GivenNames
export function CastModel(CastID, MovieID, PersonID, RoleID, Surname, GivenNames) {
    this.CastID = CastID;
    this.MovieID = MovieID;
    this.PersonID = PersonID;
    this.RoleID = RoleID;
    this.Surname = Surname;
    this.GivenNames = GivenNames;
    this.FullName = Surname && GivenNames
        ? `${GivenNames} ${Surname}`
        : null;
}

// Person Model
// PersonID, Surname, GivenNames, BirthDate, DeathDate, BirthPlace, IMDbURL
export function PersonModel(PersonID, Surname, GivenNames, BirthDate, DeathDate, BirthPlace, IMDbURL) {
    this.PersonID = PersonID;
    this.Surname = Surname;
    this.GivenNames = GivenNames;
    this.BirthDate = BirthDate;
    this.DeathDate = DeathDate;
    this.BirthPlace = BirthPlace;
    this.IMDbURL = IMDbURL;
}

// Topics
// Movie Topic Model
// mt.MovieTopicID, mt.MovieID, mt.TopicID, t.Topic
export function MovieTopicModel(MovieTopicID, MovieID, TopicID, Topic) {
    this.MovieTopicID = MovieTopicID;
    this.MovieID = MovieID;
    this.TopicID = TopicID;
    this.Topic = Topic;
}

// Topic Model
export function TopicModel(TopicID, Topic) {
    this.TopicID = TopicID;
    this.Topic = Topic;
}

// Viewings
// Viewing Model
// v.ViewingID, v.MovieID, v.ViewDate
export function ViewingModel(ViewingID, MovieID, ViewDate, Viewers) {
    this.ViewingID = ViewingID;
    this.MovieID = MovieID;
    this.ViewDate = ViewDate;
    this.Viewers = Viewers; // array of ViewerModel objects
}

// Viewer Model
// v.ViewerID, v.Viewer
export function ViewerModel(ViewerID, Viewer) {
    this.ViewerID = ViewerID;
    this.Viewer = Viewer;
}

// Location Model
// l.LocationID, l.[Location]
export function LocationModel(LocationID, Location) {
    this.LocationID = LocationID;
    this.Location = Location;
}

// Movies Locations Model
// ml.MovieLocationID, ml.MovieID, ml.LocationID, l.[Location]
export function MovieLocationModel(MovieLocationID, MovieID, LocationID, Location) {
    this.MovieLocationID = MovieLocationID;
    this.MovieID = MovieID;
    this.LocationID = LocationID;
    this.Location = Location;
}

// Role Model
// r.RoleID, r.[Role]
export function RoleModel(RoleID, Role) {
    this.RoleID = RoleID;
    this.Role = Role;
}